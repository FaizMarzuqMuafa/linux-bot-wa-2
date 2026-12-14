
'use strict'

function timestampToSeconds(value) {
    let raw = value
    try {
        if (raw && typeof raw.toNumber === 'function') {
            raw = raw.toNumber()
        } else if (raw && typeof raw === 'object' && Number.isFinite(Number(raw.low))) {
            const low = Number(raw.low) >>> 0
            const high = Number(raw.high || 0)
            raw = high * 0x100000000 + low
        }
    } catch {
        return 0
    }

    const number = Number(raw)
    if (!Number.isFinite(number) || number <= 0) return 0

    return Math.floor(number > 1e12 ? number / 1000 : number)
}

function getMessageTimestampSeconds(message) {
    const candidates = [
        message?.messageTimestamp,
        message?.message?.messageContextInfo?.messageTimestamp,
        message?.key?.timestamp
    ]
    for (const candidate of candidates) {
        const seconds = timestampToSeconds(candidate)
        if (seconds > 0) return seconds
    }
    return 0
}

function isDirectChatJid(value) {
    const remoteJid = String(value || '').trim().toLowerCase()
    if (!remoteJid || remoteJid === 'status@broadcast') return false
    if (remoteJid.endsWith('@g.us') || remoteJid.endsWith('@broadcast') || remoteJid.endsWith('@newsletter')) return false
    return /^[^@\s]+@[^@\s]+$/.test(remoteJid)
}

function isCommandCandidate(body, chat, configuredPrefix = '.') {
    const text = String(body || '').trim()
    const remoteJid = String(chat || '')
    if (!text || !remoteJid) return false

    const isGroup = remoteJid.toLowerCase().endsWith('@g.us')
    const isPrivate = isDirectChatJid(remoteJid)
    const prefix = String(configuredPrefix || '.')

    if (isGroup && prefix && text.startsWith(prefix)) return true
    if (/^[.\/!#]/.test(text)) return true
    return isPrivate && /^(?:start|menu|help)$/i.test(text)
}

// Pesan media (dokumen, foto, audio, video) tidak punya teks, jadi tidak pernah lolos sebagai
// "command". Tanpa pengecualian ini, file XML/foto/lagu yang dikirim user saat fitur seperti
// cekqr sedang menunggu kiriman akan dibuang diam-diam kalau tiba bertipe append.
const MEDIA_KEYS = ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'ptvMessage']
const WRAPPER_KEYS = [
    'ephemeralMessage', 'viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension',
    'documentWithCaptionMessage', 'deviceSentMessage', 'editedMessage'
]

function carriesMedia(message) {
    let content = message?.message
    for (let depth = 0; content && typeof content === 'object' && depth < 6; depth += 1) {
        if (MEDIA_KEYS.some(key => content[key])) return true
        const wrapper = WRAPPER_KEYS.find(key => content[key]?.message)
        if (!wrapper) return false
        content = content[wrapper].message
    }
    return false
}

function shouldProcessLiveAppendMessage(message, socketOpenedAtSeconds, body, configuredPrefix = '.', sentByBot = false) {
    const openedAt = Number(socketOpenedAtSeconds)
    if (!Number.isFinite(openedAt) || openedAt <= 0) return false

    const timestamp = getMessageTimestampSeconds(message)
    if (!timestamp) return false

    const now = Math.floor(Date.now() / 1000)
    if (timestamp < openedAt) return false
    if (timestamp > now + 15) return false
    if (now - timestamp > 120) return false

    const chat = String(message?.key?.remoteJid || '')
    if (isCommandCandidate(body, chat, configuredPrefix)) return true
    return !sentByBot && carriesMedia(message)
}

function shouldAllowAppendFallback(previous, upsertType, currentIsCommand) {
    if (String(upsertType || 'notify') !== 'append' || !currentIsCommand || !previous) return false
    const previousType = typeof previous === 'object' ? String(previous.upsertType || '') : ''
    const previousWasCommand = typeof previous === 'object' && previous.isCommand === true
    return previousType !== 'append' && !previousWasCommand
}

export default {
    timestampToSeconds,
    getMessageTimestampSeconds,
    isDirectChatJid,
    isCommandCandidate,
    carriesMedia,
    shouldProcessLiveAppendMessage,
    shouldAllowAppendFallback
}
