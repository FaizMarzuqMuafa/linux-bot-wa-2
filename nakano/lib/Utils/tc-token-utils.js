"use strict";
// lib/Utils/tc-token-utils.js
// Sistem TC token (trusted contact / privacy token) — port dari WhiskeySockets 7.0.0-rc14.
// buildTcTokenFromJid tetap kompatibel dengan pemanggilan lama nakano ({ authState, jid, baseContent }).
Object.defineProperty(exports, "__esModule", { value: true });
exports.storeTcTokensFromIqResult = exports.buildTcTokenFromJid = exports.resolveIssuanceJid = exports.resolveTcTokenJid = exports.shouldSendNewTcToken = exports.isTcTokenExpired = exports.buildMergedTcTokenIndexWrite = exports.readTcTokenIndex = exports.TC_TOKEN_INDEX_KEY = void 0;
const WABinary_1 = require("../WABinary");
// Pola nomor bot yang sama dengan isJidBot, dicek ke bagian user supaya tidak
// terpengaruh normalisasi @c.us <-> @s.whatsapp.net.
const BOT_PHONE_REGEX = /^1313555\d{4}$|^131655500\d{2}$/;
/**
 * Setara Wid.isRegularUser() di WA Web (user, bukan PSA, bukan Bot).
 * Dipakai untuk menahan penyimpanan tctoken dari notifikasi yang janggal.
 */
function isRegularUser(jid) {
    var _a;
    if (!jid)
        return false;
    const user = (_a = jid.split('@')[0]) !== null && _a !== void 0 ? _a : '';
    if (user === '0')
        return false; // PSA
    if (BOT_PHONE_REGEX.test(user))
        return false; // Bot (pola nomor)
    if ((0, WABinary_1.isJidMetaAI)(jid))
        return false; // MetaAI
    return !!((0, WABinary_1.isPnUser)(jid) || (0, WABinary_1.isLidUser)(jid) || (0, WABinary_1.isHostedPnUser)(jid) || (0, WABinary_1.isHostedLidUser)(jid) || jid.endsWith('@c.us'));
}
const TC_TOKEN_BUCKET_DURATION = 604800; // 7 hari
const TC_TOKEN_NUM_BUCKETS = 4; // jendela ~28 hari
/** Key sentinel di store `tctoken` yang menyimpan array JID untuk pruning antar sesi. */
exports.TC_TOKEN_INDEX_KEY = '__index';
/** Baca index JID tctoken yang tersimpan (tidak pernah memuat key sentinel itu sendiri). */
async function readTcTokenIndex(keys) {
    var _a;
    const data = await keys.get('tctoken', [exports.TC_TOKEN_INDEX_KEY]);
    const entry = data[exports.TC_TOKEN_INDEX_KEY];
    if (!((_a = entry === null || entry === void 0 ? void 0 : entry.token) === null || _a === void 0 ? void 0 : _a.length))
        return [];
    try {
        const parsed = JSON.parse(Buffer.from(entry.token).toString());
        if (!Array.isArray(parsed))
            return [];
        return parsed.filter((j) => typeof j === 'string' && j.length > 0 && j !== exports.TC_TOKEN_INDEX_KEY);
    }
    catch (_b) {
        return [];
    }
}
exports.readTcTokenIndex = readTcTokenIndex;
/** Bangun fragmen SignalDataSet yang menulis index gabungan (tersimpan + baru). */
async function buildMergedTcTokenIndexWrite(keys, addedJids) {
    const persisted = await readTcTokenIndex(keys);
    const merged = new Set(persisted);
    for (const jid of addedJids) {
        if (jid && jid !== exports.TC_TOKEN_INDEX_KEY)
            merged.add(jid);
    }
    return {
        [exports.TC_TOKEN_INDEX_KEY]: { token: Buffer.from(JSON.stringify([...merged])) }
    };
}
exports.buildMergedTcTokenIndexWrite = buildMergedTcTokenIndexWrite;
// WA Web punya AB prop terpisah untuk sender/receiver tapi nilainya sama saat ini
function isTcTokenExpired(timestamp) {
    if (timestamp === null || timestamp === undefined)
        return true;
    const ts = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp;
    if (isNaN(ts))
        return true;
    const now = Math.floor(Date.now() / 1000);
    const currentBucket = Math.floor(now / TC_TOKEN_BUCKET_DURATION);
    const cutoffBucket = currentBucket - (TC_TOKEN_NUM_BUCKETS - 1);
    const cutoffTimestamp = cutoffBucket * TC_TOKEN_BUCKET_DURATION;
    return ts < cutoffTimestamp;
}
exports.isTcTokenExpired = isTcTokenExpired;
function shouldSendNewTcToken(senderTimestamp) {
    if (senderTimestamp === undefined)
        return true;
    const now = Math.floor(Date.now() / 1000);
    const currentBucket = Math.floor(now / TC_TOKEN_BUCKET_DURATION);
    const senderBucket = Math.floor(senderTimestamp / TC_TOKEN_BUCKET_DURATION);
    return currentBucket > senderBucket;
}
exports.shouldSendNewTcToken = shouldSendNewTcToken;
/** Resolve JID ke LID untuk penyimpanan tctoken (WA Web menyimpan di LID). getLIDForPN opsional. */
async function resolveTcTokenJid(jid, getLIDForPN) {
    if ((0, WABinary_1.isLidUser)(jid))
        return jid;
    if (typeof getLIDForPN !== 'function')
        return jid;
    const lid = await getLIDForPN(jid);
    return lid !== null && lid !== void 0 ? lid : jid;
}
exports.resolveTcTokenJid = resolveTcTokenJid;
/** Resolve JID tujuan penerbitan privacy token berdasarkan AB prop 14303 */
async function resolveIssuanceJid(jid, issueToLid, getLIDForPN, getPNForLID) {
    if (issueToLid) {
        if ((0, WABinary_1.isLidUser)(jid))
            return jid;
        const lid = await getLIDForPN(jid);
        return lid !== null && lid !== void 0 ? lid : jid;
    }
    if (!(0, WABinary_1.isLidUser)(jid))
        return jid;
    if (getPNForLID) {
        const pn = await getPNForLID(jid);
        return pn !== null && pn !== void 0 ? pn : jid;
    }
    return jid;
}
exports.resolveIssuanceJid = resolveIssuanceJid;
async function buildTcTokenFromJid({ authState, jid, baseContent = [], getLIDForPN }) {
    try {
        const storageJid = await resolveTcTokenJid(jid, getLIDForPN);
        let tcTokenData = await authState.keys.get('tctoken', [storageJid]);
        let entry = tcTokenData === null || tcTokenData === void 0 ? void 0 : tcTokenData[storageJid];
        // fallback: token lama nakano disimpan langsung di bawah JID asal
        if (!(entry === null || entry === void 0 ? void 0 : entry.token) && storageJid !== jid) {
            tcTokenData = await authState.keys.get('tctoken', [jid]);
            entry = tcTokenData === null || tcTokenData === void 0 ? void 0 : tcTokenData[jid];
        }
        const tcTokenBuffer = entry === null || entry === void 0 ? void 0 : entry.token;
        const timestamp = entry === null || entry === void 0 ? void 0 : entry.timestamp;
        // Token lama tanpa timestamp: kirim apa adanya seperti perilaku nakano sebelumnya
        if ((tcTokenBuffer === null || tcTokenBuffer === void 0 ? void 0 : tcTokenBuffer.length) && (timestamp === undefined || timestamp === null)) {
            baseContent.push({ tag: 'tctoken', attrs: {}, content: tcTokenBuffer });
            return baseContent;
        }
        if (!(tcTokenBuffer === null || tcTokenBuffer === void 0 ? void 0 : tcTokenBuffer.length) || isTcTokenExpired(timestamp)) {
            if (tcTokenBuffer === null || tcTokenBuffer === void 0 ? void 0 : tcTokenBuffer.length) {
                // Pertahankan senderTimestamp supaya dedupe shouldSendNewTcToken tetap jalan
                // setelah token peer yang tak terpakai dibuang.
                const cleared = (entry === null || entry === void 0 ? void 0 : entry.senderTimestamp) !== undefined
                    ? { token: Buffer.alloc(0), senderTimestamp: entry.senderTimestamp }
                    : null;
                await authState.keys.set({ tctoken: { [storageJid]: cleared } });
            }
            return baseContent.length > 0 ? baseContent : undefined;
        }
        baseContent.push({
            tag: 'tctoken',
            attrs: { t: String(timestamp) },
            content: tcTokenBuffer
        });
        return baseContent;
    }
    catch (error) {
        return baseContent.length > 0 ? baseContent : undefined;
    }
}
exports.buildTcTokenFromJid = buildTcTokenFromJid;
async function storeTcTokensFromIqResult({ result, fallbackJid, keys, getLIDForPN, onNewJidStored }) {
    const tokensNode = (0, WABinary_1.getBinaryNodeChild)(result, 'tokens');
    if (!tokensNode)
        return;
    const tokenNodes = (0, WABinary_1.getBinaryNodeChildren)(tokensNode, 'token');
    for (const tokenNode of tokenNodes) {
        if (tokenNode.attrs.type !== 'trusted_contact' || !(tokenNode.content instanceof Uint8Array)) {
            continue;
        }
        // Di notifikasi, tokenNode.attrs.jid adalah JID device kita sendiri, bukan pengirim
        const rawJid = (0, WABinary_1.jidNormalizedUser)(fallbackJid || tokenNode.attrs.jid);
        if (!isRegularUser(rawJid))
            continue;
        const storageJid = await resolveTcTokenJid(rawJid, getLIDForPN);
        const existingTcData = await keys.get('tctoken', [storageJid]);
        const existingEntry = existingTcData[storageJid];
        const existingTs = (existingEntry === null || existingEntry === void 0 ? void 0 : existingEntry.timestamp) ? Number(existingEntry.timestamp) : 0;
        const incomingTs = tokenNode.attrs.t ? Number(tokenNode.attrs.t) : 0;
        // token tanpa timestamp langsung dianggap kedaluwarsa
        if (!incomingTs)
            continue;
        if (existingTs > 0 && existingTs > incomingTs)
            continue;
        await keys.set({
            tctoken: {
                [storageJid]: {
                    ...existingEntry,
                    token: Buffer.from(tokenNode.content),
                    timestamp: tokenNode.attrs.t
                }
            }
        });
        onNewJidStored === null || onNewJidStored === void 0 ? void 0 : onNewJidStored(storageJid);
    }
}
exports.storeTcTokensFromIqResult = storeTcTokensFromIqResult;
