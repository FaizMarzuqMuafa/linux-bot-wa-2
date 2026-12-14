import * as settingsModule from "../settings.js";
import * as baileysModule from '@whiskeysockets/baileys';

import { resolveBaileys } from './baileysLoader.js';
'use strict'

settingsModule.default
const { areJidsSameUser, downloadContentFromMessage } = resolveBaileys(baileysModule)

const CACHE_TTL = 24 * 60 * 60 * 1000
const cache = new Map()

function normalizeJid(jid) {
    if (!jid) return ''
    return String(jid).trim()
}

function sameUser(a, b) {
    if (!a || !b) return false
    const aa = normalizeJid(a)
    const bb = normalizeJid(b)
    if (aa === bb) return true

    const toNumber = value => {
        const raw = String(value)
        if (raw.includes('@') && !raw.endsWith('@s.whatsapp.net')) return null
        return raw.split('@')[0].split(':')[0].replace(/\D/g, '') || null
    }

    const an = toNumber(aa)
    const bn = toNumber(bb)
    if (an && bn && an === bn) return true

    try {
        return areJidsSameUser(aa, bb)
    } catch {
        return false
    }
}

function getPrivateAllowlist() {
    const configured = Array.isArray(global.antiDeletePrivateUsers)
        ? global.antiDeletePrivateUsers
        : []

    return configured
        .map(v => normalizeJid(v))
        .filter(Boolean)
}

function isPrivateAllowed(jid) {
    const normalized = normalizeJid(jid)
    if (!normalized || normalized.endsWith('@g.us') || normalized === 'status@broadcast') return false
    return getPrivateAllowlist().some(user => sameUser(user, normalized))
}

function getScope(jid) {
    const normalized = normalizeJid(jid)
    if (!normalized) return 'invalid'
    if (normalized === 'status@broadcast') return 'status'
    if (normalized.endsWith('@g.us')) return 'group'
    return 'private'
}

function isEnabledForChat(jid) {
    const normalized = normalizeJid(jid)
    const scope = getScope(normalized)
    if (scope === 'group') {
        return global.db?.groups?.[normalized]?.antidelete === true
    }
    if (scope === 'private') {
        if (!isPrivateAllowed(normalized)) return false
        return global.db?.privateAntiDelete?.[normalized] === true
    }
    return false
}

function clearChat(chat) {
    if (!chat) return
    for (const [id, saved] of cache.entries()) {
        if (sameUser(saved?.key?.remoteJid, chat)) {
            cache.delete(id)
        }
    }
}


// ---- Filter & anti-duplikat -------------------------------------------------
const HANDLED_TTL = 10 * 60 * 1000
const handled = new Map()

function claimDeletion(chat, id) {
    const key = `${chat}|${id}`
    const now = Date.now()
    if (handled.size > 500) {
        for (const [k, at] of handled) if (now - at > HANDLED_TTL) handled.delete(k)
    }
    if (handled.has(key)) return false
    handled.set(key, now)
    return true
}

const URL_PATTERN = /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|id|co|me|io|xyz|site|online|top|vip|club|live|bet|win|cc|tv|ly|gl|link|click|shop|store|app|info|biz|asia)\b(?:\/\S*)?/i
const ALWAYS_BLOCKED_LINK = /(?:chat\.whatsapp\.com|whatsapp\.com\/channel|wa\.me|t\.me|telegram\.me|discord\.gg|discord\.com\/invite|bit\.ly|tinyurl\.com|s\.id|cutt\.ly|linktr\.ee|lynk\.id|shope\.ee|shp\.ee|tokopedia\.link|lin\.ee)/i
const PROMO_WORDS = /(?:slot|gacor|maxwin|judi|jud[il]|togel|casino|poker|bet(?:ting)?|toto|sbobet|deposit|depo\b|withdraw|wd\b|bonus|promo|diskon|jual|open\s*(?:order|po|bo)|order\s*sekarang|pinjol|pinjaman|investasi|cuan|join\s*(?:grup|group|channel|sekarang)|daftar\s*sekarang|link\s*daftar|rekber|jasa|followers|subscriber|jackpot)/i
const ADULT_WORDS = /(?:porn|porno|bokep|xxx|18\s*\+|\bsex\b|seks|ngentot|ngewe|colmek|coli\b|memek|kontol|telanjang|bugil|jav\b|hentai|nsfw|onlyfans|vcs|open\s*bo|bo\s*open|sange|desah|lonte|pelacur|escort|nude)/i

function collectText(message) {
    if (!message) return ''
    const parts = []
    const inner = message.ephemeralMessage?.message || message.viewOnceMessage?.message || message
    parts.push(inner.conversation, inner.extendedTextMessage?.text, inner.extendedTextMessage?.matchedText)
    for (const key of ['imageMessage', 'videoMessage', 'documentMessage']) {
        parts.push(inner[key]?.caption, inner[key]?.fileName)
    }
    parts.push(inner.contactMessage?.vcard)
    return parts.filter(Boolean).join(' \n ')
}

export function isPromoOrAdult(message) {
    const text = collectText(message)
    if (!text) return false
    const hasLink = URL_PATTERN.test(text)
    if (hasLink && ALWAYS_BLOCKED_LINK.test(text)) return true
    if (hasLink && (PROMO_WORDS.test(text) || ADULT_WORDS.test(text))) return true
    if (ADULT_WORDS.test(text) && /\b(?:link|grup|group|channel|join|vcs|bo)\b/i.test(text)) return true
    return false
}

function keyUsers(key) {
    return [key?.participant, key?.participantAlt, key?.participantPn, key?.participantLid]
        .filter(Boolean)
        .map(normalizeJid)
}

async function deletedByAuthor(conn, chat, deleteMsg, saved) {
    // Pesan yang dihapus admin (bukan pengirimnya) tidak ditampilkan.
    if (deleteMsg?.key?.fromMe) return Boolean(saved.key?.fromMe)
    const authors = keyUsers(saved.key)
    const deleters = keyUsers(deleteMsg?.key)
    if (!authors.length || !deleters.length) return true
    if (authors.some(a => deleters.some(d => sameUser(a, d)))) return true
    try {
        const metadata = await conn.groupMetadata(chat)
        const find = ids => (metadata.participants || []).find(p =>
            [p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).some(x => ids.some(id => sameUser(x, id))))
        const authorP = find(authors)
        const deleterP = find(deleters)
        if (authorP && deleterP) return authorP.id === deleterP.id
    } catch {}
    return false
}

async function saveAntiDeleteMessage(conn, msg) {
    try {
        if (!msg?.key?.id || !msg?.message) return false

        const chat = msg.key.remoteJid
        if (!isEnabledForChat(chat)) return false

        cache.set(msg.key.id, {
            key: {
                ...msg.key,
                participant: msg.key.participant
            },
            message: msg.message,
            pushName: msg.pushName || 'Unknown',
            timestamp: Date.now()
        })

        const timer = setTimeout(() => cache.delete(msg.key.id), CACHE_TTL)
        if (typeof timer.unref === 'function') timer.unref()
        return true
    } catch (err) {
        console.error('[ANTI-DELETE SAVE]', err)
        return false
    }
}

async function readMedia(message, type) {
    const media = await downloadContentFromMessage(message, type)
    const chunks = []
    for await (const chunk of media) chunks.push(chunk)
    return Buffer.concat(chunks)
}

async function handleAntiDelete(conn, msg) {
    try {
        const protocol = msg?.message?.protocolMessage
        if (!protocol || protocol.type !== 0) return false

        const deletedKey = protocol.key
        if (!deletedKey?.id) return false

        const chat = deletedKey.remoteJid || msg?.key?.remoteJid
        if (!isEnabledForChat(chat)) {
            cache.delete(deletedKey.id)
            return false
        }

        const saved = cache.get(deletedKey.id)
        if (!saved) return false

        // Ambil dari cache + tandai sekarang juga (sebelum await apa pun) supaya event ganda
        // atau beberapa socket tidak mengirim ulang pesan yang sama.
        cache.delete(deletedKey.id)
        if (!claimDeletion(chat, deletedKey.id)) return false

        if (chat.endsWith('@g.us')) {
            if (!(await deletedByAuthor(conn, chat, msg, saved))) return false
            if (isPromoOrAdult(saved.message)) return false
        }

        const sender = saved.key.participant || saved.key.remoteJid
        const senderNumber = sender
            ? String(sender).split('@')[0].split(':')[0]
            : 'Unknown'
        const mention = sender && sender.includes('@') ? sender : null
        const contextInfo = mention ? { mentionedJid: [mention] } : undefined
        const message = saved.message

        const header = `🗑️ *ANTI DELETE*\n\n👤 Pengirim: @${senderNumber}`

        if (message.conversation || message.extendedTextMessage?.text) {
            const text = message.conversation || message.extendedTextMessage?.text || ''
            await conn.sendMessage(chat, {
                text: `${header}\n\n💬 *Pesan yang dihapus:*\n\n${text}`,
                ...(contextInfo ? { contextInfo } : {})
            })
        } else if (message.imageMessage) {
            const buffer = await readMedia(message.imageMessage, 'image')
            await conn.sendMessage(chat, {
                image: buffer,
                caption: `${header}\n\n🖼️ *Gambar yang dihapus*\n\n${message.imageMessage.caption || ''}`,
                ...(contextInfo ? { contextInfo } : {})
            })
        } else if (message.videoMessage) {
            const buffer = await readMedia(message.videoMessage, 'video')
            await conn.sendMessage(chat, {
                video: buffer,
                caption: `${header}\n\n🎥 *Video yang dihapus*\n\n${message.videoMessage.caption || ''}`,
                ...(contextInfo ? { contextInfo } : {})
            })
        } else if (message.audioMessage) {
            const buffer = await readMedia(message.audioMessage, 'audio')
            await conn.sendMessage(chat, {
                audio: buffer,
                mimetype: message.audioMessage.mimetype || 'audio/mpeg',
                ptt: Boolean(message.audioMessage.ptt)
            })
            await conn.sendMessage(chat, {
                text: `${header}\n\n🎵 *Audio yang dihapus*`,
                ...(contextInfo ? { contextInfo } : {})
            })
        } else if (message.documentMessage) {
            const buffer = await readMedia(message.documentMessage, 'document')
            await conn.sendMessage(chat, {
                document: buffer,
                mimetype: message.documentMessage.mimetype || 'application/octet-stream',
                fileName: message.documentMessage.fileName || 'deleted-file'
            })
            await conn.sendMessage(chat, {
                text: `${header}\n\n📄 *Dokumen yang dihapus*`,
                ...(contextInfo ? { contextInfo } : {})
            })
        } else if (message.stickerMessage) {
            const buffer = await readMedia(message.stickerMessage, 'sticker')
            await conn.sendMessage(chat, { sticker: buffer })
            await conn.sendMessage(chat, {
                text: `${header}\n\n🏷️ *Sticker yang dihapus*`,
                ...(contextInfo ? { contextInfo } : {})
            })
        } else if (message.contactMessage) {
            await conn.sendMessage(chat, {
                text: `${header}\n\n👤 *Kontak yang dihapus*\n\nNama: ${message.contactMessage.displayName || '-'}\nNomor: ${message.contactMessage.vcard || '-'}`,
                ...(contextInfo ? { contextInfo } : {})
            })
        } else {
            await conn.sendMessage(chat, {
                text: `${header}\n\n⚠️ Pesan telah dihapus.\n\nJenis pesan:\n${Object.keys(message)[0] || 'Unknown'}`,
                ...(contextInfo ? { contextInfo } : {})
            })
        }

        cache.delete(deletedKey.id)
        return true
    } catch (err) {
        console.error('[ANTI-DELETE ERROR]', err)
        return false
    }
}

export default {
    saveAntiDeleteMessage,
    handleAntiDelete,
    clearChat,
    isEnabledForChat,
    isPrivateAllowed,
    getPrivateAllowlist
}
