/**
 * spr2 — Send Private Relay (port dari sPR.js by RennZSync, Renz Tech)
 * CommonJS + nakano compatible
 * 
 * Command:
 *   .spr2 <text>                    → kirim private relay ke semua member grup
 *   .spr2 <text> --to @user         → kirim private relay ke target tertentu
 *   .spr2 tag <text>                → personalized tag (nama + PP per member)
 *   .spr2 personal <text> --to @u   → personalized message (custom per-target)
 * 
 * Flag:
 *   --to @user     → target JID (bisa multiple, pisah spasi)
 *   --others <txt> → pesan buat yang bukan target
 *   --silent       → jangan reply status
 */

const crypto = require('crypto');
const axios = require('axios');

const pluginConfig = {
    name: 'spr2',
    alias: ['spr2', 'sprivate2', 'privatetag2'],
    category: 'owner',
    description: 'Send Private Relay — kirim pesan private ke member grup',
    usage: '.spr2 <text>  (di grup)',
    example: '.spr2 Halo semua~',
    isOwner: true,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true
};

// ====== ITSUKIai imports ======
let nakano;
try {
    nakano = require('nakano');
} catch {
    nakano = require('@itsliaaa/baileys');
}

const {
    encodeWAMessage,
    generateMessageIDV2,
    encodeSignedDeviceIdentity,
    prepareWAMessageMedia,
    jidDecode,
    jidNormalizedUser
} = nakano;

// ====== CACHE ======
const avatarCache = new Map();
const uploadCache = new Map();

// ====== UTILS ======
const norm = (jid = '') => jid.split(':')[0].split('@')[0];

const safeNorm = (jid) => {
    if (!jid) return null;
    try { return jidNormalizedUser(jid); } catch { return jid; }
};

const getMsgId = (conn) => {
    try { return generateMessageIDV2(conn.user?.id); } catch {
        return crypto.randomBytes(16).toString('hex').toUpperCase();
    }
};

function extractPhoneNumber(token) {
    if (!token) return null;
    const cleaned = String(token).replace(/[\u2066\u2067\u2068\u2069\u200b-\u200f\u202a-\u202e]/g, '');
    const num = cleaned.replace(/[^0-9]/g, '');
    if (!num) return null;
    if (num.length < 8 || num.length > 15) return null;
    return num;
}

function buildTargetsFromMentions(m) {
    const set = new Set();
    const mentions = m?.mentionedJid || m?.mentions || [];
    for (const jid of mentions) {
        if (!jid) continue;
        set.add(jid.includes('@') ? jid : `${jid}@s.whatsapp.net`);
    }
    return set;
}

async function fetchBuffer(url) {
    if (!url) return null;
    if (avatarCache.has(url)) return avatarCache.get(url);
    try {
        const res = await axios.get(url, {
            responseType: 'arraybuffer',
            timeout: 8000,
            headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        const buf = Buffer.from(res.data);
        if (buf?.length) {
            avatarCache.set(url, buf);
            if (avatarCache.size > 200) avatarCache.delete(avatarCache.keys().next().value);
            return buf;
        }
    } catch (_) {}
    return null;
}

async function uploadBuffer(conn, buffer) {
    if (!buffer?.length) return null;
    const hash = crypto.createHash('md5').update(buffer).digest('hex');
    if (uploadCache.has(hash)) return uploadCache.get(hash);
    try {
        const media = await prepareWAMessageMedia({ image: buffer }, { upload: conn.waUploadToServer });
        if (media?.imageMessage) {
            uploadCache.set(hash, media.imageMessage);
            return media.imageMessage;
        }
    } catch (_) {}
    return null;
}

async function resolvePhone(conn, jid) {
    const userPart = jidDecode(jid)?.user || jid.split('@')[0];
    if (jid.endsWith('@s.whatsapp.net')) return userPart;
    try {
        if (conn.signalRepository?.lidMapping?.getPNForLID) {
            const pn = await conn.signalRepository.lidMapping.getPNForLID(jid);
            if (pn) return jidDecode(pn)?.user || pn.split('@')[0];
        }
    } catch (_) {}
    return userPart;
}

async function resolveDisplayName(conn, jid, participant) {
    const normJid = safeNorm(jid);
    const contact = conn.store?.contacts?.[normJid] || conn.store?.contacts?.[jid] || {};
    const name = contact.notify || contact.name || contact.verifiedName
        || participant?.notify || participant?.name;
    if (name) return name;
    const phone = await resolvePhone(conn, jid);
    return phone || jid.split('@')[0];
}

async function resolveTargets(conn, participants, targetJids) {
    const normalized = [];
    for (const t of targetJids) {
        if (!t) continue;
        normalized.push(norm(t));
        try {
            const lid = await conn.signalRepository?.lidMapping?.getLIDForPN(t);
            if (lid) normalized.push(norm(lid));
        } catch (_) {}
        try {
            const pn = await conn.signalRepository?.lidMapping?.getPNForLID(t);
            if (pn) normalized.push(norm(pn));
        } catch (_) {}
    }

    return participants.filter(p =>
        normalized.some(n => n === norm(p.id) || n === norm(p.phoneNumber || ''))
    );
}

// ====== CORE FUNCTIONS ======
function generateSigningKeyPair() {
    const keyPair = crypto.generateKeyPairSync('ed25519', {
        publicKeyEncoding: { type: 'spki', format: 'der' },
        privateKeyEncoding: { type: 'pkcs8', format: 'der' }
    });
    return { public: keyPair.publicKey, private: keyPair.privateKey };
}

function getMessageKey(seed = crypto.randomBytes(32)) {
    return crypto.createHash('sha256').update(seed).digest();
}

function createSKDM(options = {}) {
    const { id = crypto.randomBytes(4).readUInt32BE(0), iteration = 0, seed, signingKey } = options;
    return {
        id, iteration,
        seed: seed || getMessageKey(),
        signingKey: signingKey || generateSigningKeyPair().public
    };
}

async function encryptGroupMessage({ group, data, meId }, conn) {
    if (conn?.signalRepository?.encryptGroupMessage) {
        return await conn.signalRepository.encryptGroupMessage({ group, data, meId });
    }
    return { ciphertext: encodeWAMessage({ protocolMessage: { type: 0 } }) };
}

async function sendPrivateMessage(conn, jid, message, targetJids = [], opts = {}) {
    const { additionalNodes = [] } = opts;
    const meta = await conn.groupMetadata(jid);
    const targets = await resolveTargets(conn, meta.participants, targetJids);
    if (!targets.length) throw new Error('Tidak ada target valid');

    const targetIds = targets.map(p => p.id);
    try { await conn.assertSessions(targetIds, false); } catch (_) {}

    const skmsgBytes = encodeWAMessage({ protocolMessage: { type: 0 } });
    const msgBytes = encodeWAMessage(message);
    const meId = conn.authState?.creds?.me?.lid || conn.user?.id;
    const isLid = meta.addressingMode === 'lid';

    let groupCiphertext = null;
    try {
        const enc = await encryptGroupMessage({ group: jid, data: skmsgBytes, meId }, conn);
        groupCiphertext = enc.ciphertext;
    } catch (_) {}

    let shouldIncludeDeviceIdentity = false;
    const participantNodes = (await Promise.all(targets.map(async p => {
        try {
            const { type, ciphertext } = await conn.signalRepository.encryptMessage({ jid: p.id, data: msgBytes });
            if (type === 'pkmsg') shouldIncludeDeviceIdentity = true;
            return {
                tag: 'to',
                attrs: { jid: p.id },
                content: [{ tag: 'enc', attrs: { v: '2', type }, content: ciphertext }]
            };
        } catch (_) { return null; }
    }))).filter(Boolean);

    const msgId = getMsgId(conn);
    const stanzaContent = [];

    if (groupCiphertext) stanzaContent.push({ tag: 'enc', attrs: { v: '2', type: 'skmsg' }, content: groupCiphertext });
    if (participantNodes.length) stanzaContent.push({ tag: 'participants', attrs: {}, content: participantNodes });
    if (shouldIncludeDeviceIdentity && conn.authState?.creds?.account) {
        stanzaContent.push({
            tag: 'device-identity',
            attrs: {},
            content: encodeSignedDeviceIdentity(conn.authState.creds.account, true)
        });
    }
    stanzaContent.push(...additionalNodes);

    await conn.query({
        tag: 'message',
        attrs: { id: msgId, to: jid, type: 'text', ...(isLid ? { addressing_mode: 'lid' } : {}) },
        content: stanzaContent
    });

    return msgId;
}

async function sendGroupPersonalizedTag(conn, groupJid, customText = '') {
    const meta = await conn.groupMetadata(groupJid);
    const participants = meta.participants || [];
    if (!participants.length) throw new Error('Tidak ada peserta');

    const meId = conn.authState?.creds?.me?.lid || conn.user?.id;
    const isLid = meta.addressingMode === 'lid';

    const participantJids = participants.map(p => p.id);
    let rawDevices = [];
    try {
        if (conn.getUSyncDevices) rawDevices = await conn.getUSyncDevices(participantJids, true, false) || [];
    } catch (_) {}
    if (!rawDevices.length) rawDevices = participantJids.map(jid => ({ jid, user: jidDecode(jid)?.user }));
    const validDevices = rawDevices.filter(d => d?.jid && !d.jid.includes(':99') && !d.jid.endsWith('@hosted.lid'));

    const defaultAvatarBuf = await fetchBuffer('https://raw.githubusercontent.com/himanackerman/Image/main/anu/1790481463212-dc8b2a29.jpg');
    const defaultImageMsg = await uploadBuffer(conn, defaultAvatarBuf);
    const fallbackImg = defaultImageMsg || { url: 'https://mmg.whatsapp.net', mimetype: 'image/jpeg', fileSha256: Buffer.alloc(32), fileLength: 1000, mediaKey: Buffer.alloc(32) };

    const ppMap = new Map();
    const nameMap = new Map();

    await Promise.all(participants.map(async p => {
        try {
            let ppUrl = await conn.profilePictureUrl(p.id, 'image').catch(() => null);
            if (!ppUrl && p.id.endsWith('@lid')) {
                const phone = await resolvePhone(conn, p.id);
                if (phone) ppUrl = await conn.profilePictureUrl(phone + '@s.whatsapp.net', 'image').catch(() => null);
            }
            if (ppUrl) {
                const buf = await fetchBuffer(ppUrl);
                if (buf?.length) {
                    const imgMsg = await uploadBuffer(conn, buf);
                    if (imgMsg) {
                        ppMap.set(safeNorm(p.id), imgMsg);
                        const up = jidDecode(p.id)?.user;
                        if (up) ppMap.set(up, imgMsg);
                    }
                }
            }
        } catch (_) {}

        try {
            const displayName = await resolveDisplayName(conn, p.id, p);
            nameMap.set(safeNorm(p.id), displayName);
            const up = jidDecode(p.id)?.user;
            if (up) nameMap.set(up, displayName);
        } catch (_) {}
    }));

    const defaultMsg = { imageMessage: { ...fallbackImg, caption: customText || '👥 Halo semuanya!', contextInfo: {} } };
    const skmsgBytes = encodeWAMessage(defaultMsg);
    let groupCiphertext = null;
    try {
        const enc = await encryptGroupMessage({ group: groupJid, data: skmsgBytes, meId }, conn);
        groupCiphertext = enc.ciphertext;
    } catch (_) {}

    let shouldIncludeDeviceIdentity = false;
    const participantNodes = (await Promise.all(validDevices.map(async device => {
        const targetJid = device.jid;
        const normJid = safeNorm(targetJid);
        const userPart = jidDecode(targetJid)?.user;
        const imgMsg = ppMap.get(normJid) || ppMap.get(userPart) || fallbackImg;
        const displayName = nameMap.get(normJid) || nameMap.get(userPart) || userPart;

        const nameTag = `*${displayName}*`;
        const caption = customText
            ? (customText.includes('{name}') ? customText.replace(/\{name\}/g, nameTag) : `${nameTag} ${customText}`)
            : `Halo ${nameTag} 👋`;

        const mentionedJid = [targetJid];
        if (targetJid.endsWith('@lid')) {
            const phone = await resolvePhone(conn, targetJid);
            const mappedPn = phone + '@s.whatsapp.net';
            if (!mentionedJid.includes(mappedPn)) mentionedJid.push(mappedPn);
        }

        const personalMsg = { imageMessage: { ...imgMsg, caption, contextInfo: { mentionedJid } } };
        try {
            const bytes = encodeWAMessage(personalMsg);
            const { type, ciphertext } = await conn.signalRepository.encryptMessage({ jid: targetJid, data: bytes });
            if (type === 'pkmsg') shouldIncludeDeviceIdentity = true;
            return { tag: 'to', attrs: { jid: targetJid }, content: [{ tag: 'enc', attrs: { v: '2', type }, content: ciphertext }] };
        } catch (_) { return null; }
    }))).filter(Boolean);

    const msgId = getMsgId(conn);
    const stanzaContent = [];
    if (groupCiphertext) stanzaContent.push({ tag: 'enc', attrs: { v: '2', type: 'skmsg' }, content: groupCiphertext });
    if (participantNodes.length) stanzaContent.push({ tag: 'participants', attrs: {}, content: participantNodes });
    if (shouldIncludeDeviceIdentity && conn.authState?.creds?.account) {
        stanzaContent.push({ tag: 'device-identity', attrs: {}, content: encodeSignedDeviceIdentity(conn.authState.creds.account, true) });
    }

    await conn.query({
        tag: 'message',
        attrs: { id: msgId, to: groupJid, type: 'text', ...(isLid ? { addressing_mode: 'lid' } : {}) },
        content: stanzaContent
    });

    return msgId;
}

async function sendGroupPersonalizedMessage(conn, groupJid, { targetJids = [], msgForTarget = '', msgForOthers = null } = {}) {
    const meta = await conn.groupMetadata(groupJid);
    const participants = meta.participants || [];
    const meId = conn.authState?.creds?.me?.lid || conn.user?.id;
    const isLid = meta.addressingMode === 'lid';

    const targets = await resolveTargets(conn, participants, targetJids);
    if (!targets.length) throw new Error('Tidak ada target valid');

    const targetIds = targets.map(p => p.id);
    try { await conn.assertSessions(targetIds, false); } catch (_) {}

    let groupCiphertext = null;
    if (msgForOthers) {
        try {
            const othersBytes = encodeWAMessage({ extendedTextMessage: { text: msgForOthers } });
            const enc = await encryptGroupMessage({ group: groupJid, data: othersBytes, meId }, conn);
            groupCiphertext = enc.ciphertext;
        } catch (_) {}
    } else {
        try {
            const dummyBytes = encodeWAMessage({ protocolMessage: { type: 0 } });
            const enc = await encryptGroupMessage({ group: groupJid, data: dummyBytes, meId }, conn);
            groupCiphertext = enc.ciphertext;
        } catch (_) {}
    }

    let shouldIncludeDeviceIdentity = false;
    const participantNodes = [];
    for (const p of targets) {
        try {
            const bytes = encodeWAMessage({ extendedTextMessage: { text: msgForTarget } });
            const { type, ciphertext } = await conn.signalRepository.encryptMessage({ jid: p.id, data: bytes });
            if (type === 'pkmsg') shouldIncludeDeviceIdentity = true;
            participantNodes.push({
                tag: 'to',
                attrs: { jid: p.id },
                content: [{ tag: 'enc', attrs: { v: '2', type }, content: ciphertext }]
            });
        } catch (_) {}
    }

    const msgId = getMsgId(conn);
    const stanzaContent = [];
    if (groupCiphertext) stanzaContent.push({ tag: 'enc', attrs: { v: '2', type: 'skmsg' }, content: groupCiphertext });
    if (participantNodes.length) stanzaContent.push({ tag: 'participants', attrs: {}, content: participantNodes });
    if (shouldIncludeDeviceIdentity && conn.authState?.creds?.account) {
        stanzaContent.push({ tag: 'device-identity', attrs: {}, content: encodeSignedDeviceIdentity(conn.authState.creds.account, true) });
    }

    await conn.query({
        tag: 'message',
        attrs: { id: msgId, to: groupJid, type: 'text', ...(isLid ? { addressing_mode: 'lid' } : {}) },
        content: stanzaContent
    });

    return msgId;
}

// ====== MAIN HANDLER ======
async function handler(m, { sock, config: botConfig, db, text = '', command }) {
    if (!m.isGroup) {
        return m.reply('⚠️ Command ini cuma bisa dipakai di grup.');
    }

    // Cek API support
    const missing = [];
    if (typeof encodeWAMessage !== 'function') missing.push('encodeWAMessage');
    if (typeof generateMessageIDV2 !== 'function') missing.push('generateMessageIDV2');
    if (typeof encodeSignedDeviceIdentity !== 'function') missing.push('encodeSignedDeviceIdentity');
    if (typeof prepareWAMessageMedia !== 'function') missing.push('prepareWAMessageMedia');
    if (typeof jidDecode !== 'function') missing.push('jidDecode');
    if (typeof jidNormalizedUser !== 'function') missing.push('jidNormalizedUser');
    if (typeof sock.query !== 'function') missing.push('sock.query');
    if (typeof sock.signalRepository?.encryptMessage !== 'function') missing.push('sock.signalRepository.encryptMessage');
    if (typeof sock.groupMetadata !== 'function') missing.push('sock.groupMetadata');

    if (missing.length) {
        return m.reply(
            `❌ *API tidak tersedia di nakano lu:*\n\n` +
            missing.map(v => `• \`${v}\``).join('\n') +
            `\n\nPlugin ini butuh API low-level Baileys yang mungkin gak di-expose nakano.`
        );
    }

    // ===== Ambil raw text =====
    // Framework kadang kasih `text` undefined kalau ada mention.
    // Prioritas: fullArgs > text param > m.body > m.text
    // Buang command + prefix di depan.
    let rawText = '';

    const trySources = [
        m?.fullArgs,
        text,
        m?.text,
        m?.body
    ];

    for (const src of trySources) {
        if (typeof src === 'string' && src.trim().length > 0) {
            rawText = src.trim();
            break;
        }
    }

    // Bersihin prefix + nama command kalau ada di depan
    const prefix = botConfig?.command?.prefix || '.';
    const cmdNames = ['spr2', 'sprivate2', 'privatetag2'];
    // Buang prefix
    while (rawText.startsWith(prefix)) rawText = rawText.slice(prefix.length).trim();
    // Buang nama command pertama
    const firstTok = rawText.split(/\s+/)[0]?.toLowerCase();
    if (cmdNames.includes(firstTok)) {
        rawText = rawText.slice(firstTok.length).trim();
    }

    const tokens = rawText.split(/\s+/).filter(Boolean);

    // ===== Deteksi sub-command =====
    let subCommand = 'private';
    let bodyTokens = tokens.slice();
    if (tokens[0]?.toLowerCase() === 'tag') {
        subCommand = 'tag';
        bodyTokens = tokens.slice(1);
    } else if (tokens[0]?.toLowerCase() === 'personal') {
        subCommand = 'personal';
        bodyTokens = tokens.slice(1);
    }

    // ===== Bangun target JIDs =====
    const targetSet = buildTargetsFromMentions(m);

    let silent = false;
    let othersText = null;
    const cleanTokens = [];

    for (let i = 0; i < bodyTokens.length; i++) {
        const tok = bodyTokens[i];

        if (tok === '--silent' || tok === '-s') {
            silent = true;
            continue;
        }

        if (tok === '--others') {
            let j = i + 1;
            const rest = [];
            while (j < bodyTokens.length && !bodyTokens[j].startsWith('--')) {
                rest.push(bodyTokens[j]);
                j++;
            }
            othersText = rest.join(' ');
            i = j - 1;
            continue;
        }

        if (tok === '--to') {
            let j = i + 1;
            while (j < bodyTokens.length && !bodyTokens[j].startsWith('--')) {
                const num = extractPhoneNumber(bodyTokens[j]);
                if (num) {
                    targetSet.add(num + '@s.whatsapp.net');
                    j++;
                    continue;
                }
                break;
            }
            i = j - 1;
            continue;
        }

        // Token yang isinya mention → coba jadi target, jangan masuk text
        if (tok.startsWith('@')) {
            const num = extractPhoneNumber(tok);
            if (num && targetSet.size === 0) {
                targetSet.add(num + '@s.whatsapp.net');
            }
            continue;
        }

        cleanTokens.push(tok);
    }

    const finalText = cleanTokens.join(' ').trim();
    const toJids = [...targetSet];

    console.log('[spr2] rawText:', JSON.stringify(rawText));
    console.log('[spr2] tokens:', tokens);
    console.log('[spr2] finalText:', JSON.stringify(finalText));
    console.log('[spr2] toJids:', toJids);

    if (!finalText) {
        return m.reply(
            `📌 *spr2* — Send Private Relay\n\n` +
            `*Sub-command:*\n` +
            `• \`.spr2 <text>\` — kirim private ke semua member\n` +
            `• \`.spr2 <text> --to @user\` — kirim private ke target\n` +
            `• \`.spr2 tag <text>\` — personalized tag (nama + PP)\n` +
            `• \`.spr2 personal <text> --to @user --others <txt>\`\n\n` +
            `*Flag:*\n` +
            `• \`--to @user\` — target (bisa multiple)\n` +
            `• \`--others <txt>\` — pesan buat yang bukan target\n` +
            `• \`--silent\` — jangan reply status\n\n` +
            `*Placeholder:*\n` +
            `• \`{name}\` — diganti nama user (khusus \`tag\`)`
        );
    }

    // ===== Eksekusi =====
    const startTime = Date.now();
    if (!silent) { try { await m.react('⏳'); } catch {} }

    try {
        let msgId;

        if (subCommand === 'tag') {
            msgId = await sendGroupPersonalizedTag(sock, m.chat, finalText);
        } else if (subCommand === 'personal') {
            if (!toJids.length) {
                if (!silent) { try { await m.react('❌'); } catch {} }
                return m.reply('❌ `personal` butuh `--to @user` atau mention.');
            }
            msgId = await sendGroupPersonalizedMessage(sock, m.chat, {
                targetJids: toJids,
                msgForTarget: finalText,
                msgForOthers: othersText
            });
        } else {
            let finalTargets = toJids;
            if (!finalTargets.length) {
                const meta = await sock.groupMetadata(m.chat);
                finalTargets = meta.participants.map(p => p.id);
            }

            const messageObj = { extendedTextMessage: { text: finalText } };
            msgId = await sendPrivateMessage(sock, m.chat, messageObj, finalTargets);
            toJids.length = 0;
            toJids.push(...finalTargets);
        }

        const elapsed = Date.now() - startTime;
        if (!silent) { try { await m.react('✅'); } catch {} }

        if (!silent) {
            await m.reply(
                `✅ *Private Relay Terkirim*\n\n` +
                `• Mode: \`${subCommand}\`\n` +
                `• Target: \`${toJids.length}\`\n` +
                `• Msg ID: \`${String(msgId).slice(0, 16)}...\`\n` +
                `• Waktu: \`${elapsed}ms\``
            );
        }
    } catch (err) {
        if (!silent) { try { await m.react('❌'); } catch {} }
        console.error('[spr2] Error:', err);
        return m.reply(
            `❌ *Error saat kirim private relay*\n\n` +
            `\`\`\`\n${err.message}\n\`\`\``
        );
    }
}

module.exports = {
    config: pluginConfig,
    handler,
    sendPrivateMessage,
    sendGroupPersonalizedTag,
    sendGroupPersonalizedMessage
};