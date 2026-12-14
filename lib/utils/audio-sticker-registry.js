/**
 * Registry audio sticker.
 *
 * Audio di dalam stiker (stickerMessage.audioMessage, field 210) tidak ikut ter-decode saat pesan
 * DITERIMA, jadi plugin tidak bisa membacanya dari stiker yang di-reply / di-forward.
 * Solusinya: saat bot MEMBUAT audio sticker, simpan metadata audio-nya (mediaKey, directPath, dst)
 * dengan kunci fileSha256 stiker. fileSha256 tidak berubah walau stiker di-forward,
 * jadi audio-nya bisa diunduh lagi dari server WhatsApp. Disimpan juga ke disk agar tahan restart.
 */
import fs from 'node:fs'
import path from 'node:path'

const FILE = path.join(process.cwd(), 'database', 'media', 'audiosticker-registry.json')
const MAX = 800
const BIN = ['mediaKey', 'fileSha256', 'fileEncSha256', 'waveform']

const toB64 = (v) => (v == null ? null : typeof v === 'string' ? v : Buffer.from(v).toString('base64'))
const num = (v) => (v == null ? v : Number(typeof v === 'object' && typeof v.toNumber === 'function' ? v.toNumber() : v))

export const stickerKey = (stickerMsg) => toB64(stickerMsg?.fileSha256) || ''

let store = null
let timer = null
const idIndex = new Map() // messageId -> key (memori saja)

function load() {
    if (store) return store
    store = new Map()
    try {
        const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'))
        for (const [k, v] of Object.entries(raw)) store.set(k, v)
    } catch { }
    return store
}

function scheduleSave() {
    if (timer) return
    timer = setTimeout(() => {
        timer = null
        try {
            fs.mkdirSync(path.dirname(FILE), { recursive: true })
            const tmp = `${FILE}.tmp`
            fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(store)))
            fs.renameSync(tmp, FILE)
        } catch (e) { console.error('[ AUDIO-STICKER ] gagal simpan registry:', e.message) }
    }, 2000)
    timer.unref?.()
}

export function rememberAudioSticker(stickerMsg, audioMsg, msgId) {
    try {
        const key = stickerKey(stickerMsg)
        if (!key || !audioMsg) return
        const s = load()
        const rec = {
            seconds: num(audioMsg.seconds) || 5,
            mimetype: audioMsg.mimetype || 'audio/ogg; codecs=opus',
            ptt: true,
            url: audioMsg.url || undefined,
            directPath: audioMsg.directPath || undefined,
            fileLength: num(audioMsg.fileLength),
            mediaKeyTimestamp: num(audioMsg.mediaKeyTimestamp),
            t: Date.now()
        }
        for (const f of BIN) rec[f] = toB64(audioMsg[f])
        s.delete(key)
        s.set(key, rec)
        if (msgId) {
            idIndex.delete(msgId)
            idIndex.set(msgId, key)
            while (idIndex.size > 1000) idIndex.delete(idIndex.keys().next().value)
        }
        while (s.size > MAX) s.delete(s.keys().next().value)
        scheduleSave()
    } catch (e) { console.error('[ AUDIO-STICKER ] gagal catat audio:', e.message) }
}

export function lookupAudioSticker(stickerMsg) {
    const key = typeof stickerMsg === 'string' ? stickerMsg : stickerKey(stickerMsg)
    if (!key) return null
    const rec = load().get(key)
    if (!rec) return null
    const out = { ...rec }
    for (const f of BIN) out[f] = rec[f] ? Buffer.from(rec[f], 'base64') : undefined
    return out
}

export function lookupAudioStickerById(msgId) {
    const key = msgId && idIndex.get(msgId)
    return key ? lookupAudioSticker(key) : null
}

// Padanan sock.store.loadMessage milik Elysia: pesan ASLI yang masuk (audio sudah ter-decode oleh
// audio-sticker-proto.js) dicatat, supaya saat stikernya di-reply / di-forward audionya tetap ketemu
// walau salinan stiker di dalam reply tidak membawa audio.
const NEST = (c) => c.audioStickerMessage?.message || c.ephemeralMessage?.message || c.viewOnceMessage?.message ||
    c.viewOnceMessageV2?.message || c.viewOnceMessageV2Extension?.message || c.documentWithCaptionMessage?.message || c.editedMessage?.message

export function captureAudioStickerFromMessage(message, msgId) {
    try {
        let cur = message
        for (let i = 0; i < 8 && cur; i++) {
            const stk = cur.stickerMessage || cur.audioStickerMessage?.message?.stickerMessage
            const au = stk?.audioMessage || cur.audioStickerMessage?.message?.stickerMessage?.audioMessage
            if (stk && au) {
                rememberAudioSticker(stk, au, msgId)
                console.log('[ AUDIO-STICKER ] audio sticker masuk tercatat:', msgId || '-')
                return true
            }
            cur = NEST(cur)
        }
    } catch { }
    return false
}
