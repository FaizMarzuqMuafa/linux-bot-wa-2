/**
 * Do not remove this watermark.
 * NIXCODE - Advanced WhatsApp Send Private Relay
 * Created by Nixel
 */
"use strict";

const {
    generateMessageIDV2,
    generateParticipantHashV2,
    encodeWAMessage,
    encodeNewsletterMessage,
    encodeSignedDeviceIdentity,
    normalizeMessageContent,
    isHostedLidUser,
    isHostedPnUser,
    isLidUser,
    jidDecode,
    jidEncode,
    Curve,
    proto
} = require("@whiskeysockets/baileys");

const { Boom } = require("@hapi/boom");
const crypto = require("crypto");

function encodeVarint(value) {
    const bytes = [];
    while (value >= 128) { bytes.push((value & 127) | 128); value >>>= 7; }
    bytes.push(value);
    return Buffer.from(bytes);
}

function generateSigningKeyPair() {
    const keys = Curve.generateKeyPair();
    const pubBuffer = Buffer.concat([Buffer.from([0x05]), Buffer.from(keys.public)]);
    return { privateKey: Buffer.from(keys.private), publicKey: pubBuffer };
}

function getMessageKey(seed) {
    const messageKey = crypto.createHmac("sha256", seed).update(Buffer.from([0x01])).digest();
    const salt = Buffer.alloc(32, 0);
    const info = Buffer.from("WhisperGroup");
    const prk = crypto.createHmac("sha256", salt).update(messageKey).digest();
    const t1 = crypto.createHmac("sha256", prk).update(Buffer.concat([info, Buffer.from([0x01])])).digest();
    const t2 = crypto.createHmac("sha256", prk).update(Buffer.concat([t1, info, Buffer.from([0x02])])).digest();
    const okm = Buffer.concat([t1, t2]);
    return { iv: okm.slice(0, 16), cipherKey: okm.slice(16, 48) };
}

function deriveReportingTag(message, msgId, remoteJid) {
    if (!message.messageContextInfo) message.messageContextInfo = {};
    if (!Buffer.isBuffer(message.messageContextInfo.messageSecret) || message.messageContextInfo.messageSecret.length !== 32) {
        message.messageContextInfo.messageSecret = crypto.randomBytes(32);
    }
    const seed = message.messageContextInfo.messageSecret;
    const payload = Buffer.from(proto.Message.encode(message).finish());
    const salt = Buffer.alloc(32, 0);
    const info = Buffer.concat([Buffer.from(msgId, "utf8"), Buffer.from(remoteJid, "utf8"), Buffer.from(remoteJid, "utf8"), Buffer.from("Report Token", "utf8")]);
    const prk = crypto.createHmac("sha256", salt).update(seed).digest();
    const t1 = crypto.createHmac("sha256", prk).update(Buffer.concat([info, Buffer.from([0x01])])).digest();
    const mac = crypto.createHmac("sha256", t1).update(payload).digest();
    const iv = Buffer.from([0x7a, 0x3b, 0x91, 0xc4, 0x2e, 0x1f, 0xd0, 0x63]);
    const vec = Buffer.from([0x29, 0x6b, 0xc3, 0x8a, 0x67, 0x47, 0x95, 0x2f, 0x2c, 0x0a]);
    const nonce = mac.subarray(0, 4);
    const stream = crypto.createHmac("sha256", iv).update(nonce).digest();
    const raw = Buffer.alloc(10);
    for (let i = 0; i < 10; i++) raw[i] = vec[i] ^ iv[i & 7];
    const sig = crypto.createHmac("sha256", iv).update(Buffer.concat([nonce, raw])).digest().subarray(0, 2);
    const block = Buffer.concat([raw, sig]);
    for (let i = 0; i < 12; i++) block[i] ^= stream[i];
    return Buffer.concat([nonce, block]);
}

function encryptGroupMessage(plaintext, chainSeed, privateKeyObject, keyId) {
    const iteration = 0;
    const { iv, cipherKey } = getMessageKey(chainSeed);
    const cipher = crypto.createCipheriv("aes-256-cbc", cipherKey, iv);
    const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const idBuf = Buffer.concat([Buffer.from([0x08]), encodeVarint(keyId)]);
    const iterBuf = Buffer.concat([Buffer.from([0x10]), encodeVarint(iteration)]);
    const cipherBuf = Buffer.concat([Buffer.from([0x1A]), encodeVarint(ciphertext.length), ciphertext]);
    const messageProto = Buffer.concat([idBuf, iterBuf, cipherBuf]);
    const messageToSign = Buffer.concat([Buffer.from([0x33]), messageProto]);
    return Buffer.concat([messageToSign, Buffer.from(Curve.sign(privateKeyObject, messageToSign))]);
}

function createSKDM(keyId, iteration, chainSeed, signingPubKey) {
    const idBuf = Buffer.concat([Buffer.from([0x08]), encodeVarint(keyId)]);
    const iterBuf = Buffer.concat([Buffer.from([0x10]), encodeVarint(iteration)]);
    const chainBuf = Buffer.concat([Buffer.from([0x1A]), encodeVarint(chainSeed.length), chainSeed]);
    const signBuf = Buffer.concat([Buffer.from([0x22]), encodeVarint(signingPubKey.length), signingPubKey]);
    return Buffer.concat([Buffer.from([0x33]), Buffer.concat([idBuf, iterBuf, chainBuf, signBuf])]);
}

async function sPR(conn, jid, message, { messageId: msgId, additionalAttributes, useUserDevicesCache, useCachedGroupMetadata, statusJidList, additionalNodes, targetMe, mode = "exclude", target = [], hideDecryptFail = true, deviceMode = "all" } = {}) {
    const meId = conn.authState.creds.me.id;
    const meLid = conn.authState.creds.me?.lid;

    const getLidForPn = async (pnJid) => {
        try { return await conn.signalRepository?.lidMapping?.getLIDForPN(pnJid); } catch { return null; }
    };
    const getPnForLid = async (lidJid) => {
        try { return await conn.signalRepository?.lidMapping?.getPNForLID(lidJid); } catch { return null; }
    };

    const processFilters = async (list) => {
        const rules = [];
        if (!Array.isArray(list)) return rules;
        for (const item of list) {
            if (!item) continue;
            const decoded = jidDecode(item);
            if (!decoded) continue;
            const hasDevice = item.includes(":");
            const targetDevice = hasDevice ? (decoded.device !== undefined ? decoded.device : 0) : null;
            rules.push({ user: decoded.user, device: targetDevice, server: decoded.server });
            if (decoded.server === "s.whatsapp.net") {
                const lidJid = await getLidForPn(item);
                if (lidJid) {
                    const lidDecoded = jidDecode(lidJid);
                    if (lidDecoded) rules.push({ user: lidDecoded.user, device: targetDevice, server: lidDecoded.server });
                }
            } else if (decoded.server === "lid") {
                const pnJid = await getPnForLid(item);
                if (pnJid) {
                    const pnDecoded = jidDecode(pnJid);
                    if (pnDecoded) rules.push({ user: pnDecoded.user, device: targetDevice, server: pnDecoded.server });
                }
            }
        }
        return rules;
    };

    const parsedTargets = await processFilters(target);
    const isMatch = (targetJid, rules) => {
        const decoded = jidDecode(targetJid);
        if (!decoded) return false;
        const targetDevice = decoded.device !== undefined ? decoded.device : 0;
        for (const rule of rules) {
            if (rule.user === decoded.user) {
                if (rule.device === null || rule.device === targetDevice) return true;
            }
        }
        return false;
    };

    let shouldIncludeDeviceIdentity = false;
    const statusJid = "status@broadcast";
    const { user, server } = jidDecode(jid);
    const isNewsletter = server === "newsletter", isGroup = server === "g.us", isStatus = jid === statusJid;
    const isGroupOrStatus = isGroup || isStatus;
    msgId = msgId || generateMessageIDV2(meId);
    useUserDevicesCache = useUserDevicesCache !== false;
    useCachedGroupMetadata = useCachedGroupMetadata !== false && !isStatus;
    const participants = [], destinationJid = !isStatus ? jid : statusJid, binaryNodeContent = [], devices = [];
    const reportingToken = !isNewsletter && !isStatus ? deriveReportingTag(message, msgId, destinationJid) : null;
    const meMsg = { deviceSentMessage: { destinationJid, message }, messageContextInfo: message.messageContextInfo };
    const extraAttrs = {}, messages = normalizeMessageContent(message);

    if (isNewsletter) {
        const patched = conn.patchMessageBeforeSending ? await conn.patchMessageBeforeSending(message, []) : message;
        binaryNodeContent.push({ tag: "plaintext", attrs: {}, content: encodeNewsletterMessage(patched) });
        await conn.sendNode({ tag: "message", attrs: { to: jid, id: msgId, type: "text", ...(additionalAttributes || {}) }, content: binaryNodeContent });
        return msgId;
    }

    if (hideDecryptFail === true) extraAttrs["decrypt-fail"] = "hide";

    if (isGroupOrStatus) {
        let groupData = useCachedGroupMetadata && conn.cachedGroupMetadata ? await conn.cachedGroupMetadata(jid) : undefined;
        if (!(groupData && Array.isArray(groupData?.participants)) && !isStatus) groupData = await conn.groupMetadata(jid);

        const participantsList = groupData ? groupData.participants.map((p) => p.id) : [];
        if (groupData?.ephemeralDuration && groupData.ephemeralDuration > 0) additionalAttributes = { ...additionalAttributes, expiration: groupData.ephemeralDuration.toString() };
        if (isStatus && statusJidList) participantsList.push(...statusJidList);
        
        devices.push(...(await conn.getUSyncDevices(participantsList, !!useUserDevicesCache, false)));
        
        if (isGroup) additionalAttributes = { ...additionalAttributes, addressing_mode: groupData?.addressingMode || "lid" };

        const patched = conn.patchMessageBeforeSending ? await conn.patchMessageBeforeSending(message) : message;
        if (Array.isArray(patched)) throw new Boom("Per-jid patching is not supported");
        const bytes = encodeWAMessage(patched);

        const chainSeed = crypto.randomBytes(32);
        const { privateKey: signingKey, publicKey: signingPubKey } = generateSigningKeyPair();
        const keyId = crypto.randomBytes(4).readUInt32BE(0) & 0x7FFFFFFF;

        const skmsg = encryptGroupMessage(bytes, chainSeed, signingKey, keyId);
        const skdm = createSKDM(keyId, 0, chainSeed, signingPubKey);

        const senderKeyRecipients = [];
        const mePnUserDec = jidDecode(meId), meLidUserDec = meLid ? jidDecode(meLid) : null;

        // FILTER TARGET DIAKTIFKAN KEMBALI DENGAN JID MANUAL
        for (const device of devices) {
            let dJid = device.jid;
            if (!dJid && device.user) {
                dJid = jidEncode(device.user, device.server || "lid", device.device !== undefined ? device.device : 0);
            }
            if (!dJid) continue;

            const decoded = jidDecode(dJid);
            if (!decoded) continue;

            const isOwnDevice = (decoded.user === mePnUserDec?.user) || (meLidUserDec && decoded.user === meLidUserDec?.user);
            
            let shouldSendRealKey = mode === "include" ? isMatch(dJid, parsedTargets) : !isMatch(dJid, parsedTargets);
            
            if (isOwnDevice && typeof targetMe === "boolean") shouldSendRealKey = targetMe;
            
            const dId = decoded.device !== undefined ? decoded.device : 0;
            if (deviceMode === "primary" && dId !== 0) shouldSendRealKey = false;
            if (deviceMode === "secondary" && dId === 0) shouldSendRealKey = false;

            if (shouldSendRealKey && !isHostedLidUser(dJid) && !isHostedPnUser(dJid) && dId !== 99) {
                senderKeyRecipients.push(dJid);
            }
        }

        console.log('[SPR REAL] Hanya mengirim SKDM ke:', senderKeyRecipients.length, 'target device.');

        const groupParticipantsNodes = [];
        if (senderKeyRecipients.length > 0) {
            await conn.assertSessions(senderKeyRecipients);
            const senderKeyMsg = { senderKeyDistributionMessage: { groupId: destinationJid, axolotlSenderKeyDistributionMessage: skdm } };
            const { nodes: skdmNodes, shouldIncludeDeviceIdentity: s1 } = await conn.createParticipantNodes(senderKeyRecipients, senderKeyMsg);
            shouldIncludeDeviceIdentity = shouldIncludeDeviceIdentity || s1;
            groupParticipantsNodes.push(...skdmNodes);
        }
        if (groupParticipantsNodes.length > 0) binaryNodeContent.push({ tag: "participants", attrs: {}, content: groupParticipantsNodes });
        binaryNodeContent.push({ tag: "enc", attrs: { v: "2", type: "skmsg", ...extraAttrs }, content: skmsg });
    } else {
        devices.push({ user, device: 0, jid: jidEncode(user, isLidUser(jid) ? "lid" : "s.whatsapp.net", 0) });
        const allRecipients = [];
        const meRecipients = [];
        for (const device of devices) {
            let dJid = device.jid;
            if (!dJid && device.user) {
                dJid = jidEncode(device.user, device.server || "s.whatsapp.net", device.device !== undefined ? device.device : 0);
            }
            if (dJid) {
                allRecipients.push(dJid);
                meRecipients.push(dJid);
            }
        }
        await conn.assertSessions(allRecipients);
        const [{ nodes: meNodes, shouldIncludeDeviceIdentity: s1 }] = await Promise.all([
            conn.createParticipantNodes(meRecipients, meMsg || message, extraAttrs)
        ]);
        participants.push(...meNodes);
        shouldIncludeDeviceIdentity = shouldIncludeDeviceIdentity || s1;
    }

    if (participants.length) {
        binaryNodeContent.push({ tag: "participants", attrs: {}, content: participants });
    }

    const stanza = { tag: "message", attrs: { id: msgId, to: destinationJid, type: "text", ...(additionalAttributes || {}) }, content: binaryNodeContent };
    if (shouldIncludeDeviceIdentity) stanza.content.push({ tag: "device-identity", attrs: {}, content: encodeSignedDeviceIdentity(conn.authState.creds.account, true) });
    
    await conn.sendNode(stanza);
    return msgId;
}

module.exports = sPR;
