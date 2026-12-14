const pluginConfig = {
    name: 'openvo',
    alias: ['rvo', 'vv', 'vo', 'readviewonce'],
    category: 'group',
    description: 'Membuka pesan 1x lihat yang di-reply',
    usage: '.openvo (reply pesan 1x lihat)',
    example: '.openvo',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const crypto = require('node:crypto')
const EventEmitter = require('node:events')

let baileys = null
const PROTO_TARGETS = []

// 1. SISIR SEMUA MODUL BAILEYS YANG ADA DI MEMORI
function collectProtos() {
    for (const pkg of ['nakano', '@itsliaaa/baileys', '@whiskeysockets/baileys', 'baileys']) {
        try {
            const mod = require(pkg)
            if (mod?.proto?.Message?.decode && !PROTO_TARGETS.includes(mod.proto)) PROTO_TARGETS.push(mod.proto)
            if (!baileys && mod?.downloadContentFromMessage) baileys = mod
        } catch {}
    }
    for (const k of Object.keys(require.cache)) {
        try {
            const mod = require.cache[k].exports
            if (!mod) continue
            if (mod.proto?.Message?.decode && !PROTO_TARGETS.includes(mod.proto)) PROTO_TARGETS.push(mod.proto)
            if (mod.default?.proto?.Message?.decode && !PROTO_TARGETS.includes(mod.default.proto)) PROTO_TARGETS.push(mod.default.proto)
            if (!baileys && mod.downloadContentFromMessage) baileys = mod
            if (!baileys && mod.default?.downloadContentFromMessage) baileys = mod.default
        } catch {}
    }
}
collectProtos()

const proto = PROTO_TARGETS[0] || baileys?.proto
const downloadContentFromMessage = baileys?.downloadContentFromMessage
const normalizeMessageContent = baileys?.normalizeMessageContent
const extractMessageContent = baileys?.extractMessageContent
const downloadMediaMessage = baileys?.downloadMediaMessage

// 2. STORES
const LIMIT = 3000
const RECENT_LIMIT = 400
const VO_KEYS = new Set(['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension'])
const WRAP_KEYS = new Set(['ephemeralMessage', 'documentWithCaptionMessage', 'deviceSentMessage', 'editedMessage', 'associatedChildMessage'])
const MEDIA_MAP = { imageMessage: 'image', videoMessage: 'video', ptvMessage: 'video', audioMessage: 'audio', stickerMessage: 'sticker', documentMessage: 'document' }

if (!globalThis.__rvoStore) globalThis.__rvoStore = new Map()
if (!globalThis.__rvoHashStore) globalThis.__rvoHashStore = new Map()
if (!globalThis.__rvoThumbStore) globalThis.__rvoThumbStore = new Map()
if (!globalThis.__rvoRecent) globalThis.__rvoRecent = []
if (!globalThis.__rvoBound) globalThis.__rvoBound = new WeakSet()

const store = globalThis.__rvoStore
const hashStore = globalThis.__rvoHashStore
const thumbStore = globalThis.__rvoThumbStore
const recentList = globalThis.__rvoRecent
const bound = globalThis.__rvoBound

function toBuf(val) {
    if (!val) return undefined
    if (Buffer.isBuffer(val)) return val
    if (val instanceof Uint8Array) return Buffer.from(val)
    if (typeof val === 'string') { try { return Buffer.from(val, 'base64') } catch { return undefined } }
    if (val?.type === 'Buffer' && Array.isArray(val.data)) return Buffer.from(val.data)
    if (typeof val === 'object') {
        const ks = Object.keys(val)
        if (ks.length && ks.every(k => /^\d+$/.test(k))) return Buffer.from(ks.sort((a, b) => +a - +b).map(k => +val[k]))
    }
    return undefined
}

function hashBuf(buf) {
    const b = toBuf(buf)
    if (!b?.length) return ''
    return crypto.createHash('sha1').update(b).digest('hex')
}

function cloneProto(val, d = 0) {
    if (!val || typeof val !== 'object' || d > 12) return val
    if (Buffer.isBuffer(val)) return Buffer.from(val)
    if (val instanceof Uint8Array) return Buffer.from(val)
    if (Array.isArray(val)) return val.map(v => cloneProto(v, d + 1))
    const out = {}
    for (const k of Object.keys(val)) {
        if (k.startsWith('$') || k === '__rvoRaw') continue
        out[k] = cloneProto(val[k], d + 1)
    }
    return out
}

function norm(raw) {
    if (!raw || typeof raw !== 'object') return raw
    if (typeof normalizeMessageContent === 'function') return normalizeMessageContent(raw) || raw
    return raw
}

function unwrap(rawMessage) {
    const base = rawMessage?.__rvoRaw || rawMessage
    let cur = norm(base)
    let isVO = false
    const wrappers = []
    for (let d = 0; cur && typeof cur === 'object' && d < 10; d++) {
        const vk = Object.keys(cur).find(k => VO_KEYS.has(k))
        if (vk && cur[vk]?.message) { isVO = true; wrappers.push(vk); cur = norm(cur[vk].message); continue }
        const wk = Object.keys(cur).find(k => WRAP_KEYS.has(k))
        if (wk && cur[wk]?.message) { cur = norm(cur[wk].message); continue }
        break
    }
    const ext = typeof extractMessageContent === 'function' ? (extractMessageContent(cur) || cur) : cur
    if (!ext || typeof ext !== 'object') return { content: null, type: null, body: null, isVO, wrappers, hasKeys: false }
    if (typeof ext.conversation === 'string') return { content: ext, type: 'conversation', body: ext.conversation, isVO, wrappers, hasKeys: false }
    const type = Object.keys(ext).find(k => k.endsWith('Message') && k !== 'senderKeyDistributionMessage' && k !== 'messageContextInfo') || null
    const body = type ? ext[type] : null
    if (body && typeof body === 'object' && body.viewOnce === true) isVO = true
    const hasKeys = Boolean(body && typeof body === 'object' && body.mediaKey && (body.directPath || body.url))
    return { content: ext, type, body, isVO, wrappers, hasKeys }
}

function saveRaw(id, key, message, ts = 0) {
    if (!message || typeof message !== 'object') return
    const src = message.__rvoRaw || message
    const probe = unwrap(src)
    if (!probe.isVO && !probe.hasKeys) return

    const cloned = cloneProto(src)
    const parsed = unwrap(cloned)
    const existing = id ? store.get(id) : null
    if (existing) {
        const ep = unwrap(existing.message)
        if (ep.hasKeys && !parsed.hasKeys) return
    }
    const record = {
        id: id || key?.id || null,
        key: key ? cloneProto(key) : (id ? { id } : null),
        message: cloned,
        type: parsed.type,
        isVO: parsed.isVO,
        hasKeys: parsed.hasKeys,
        ts: Number(ts || Math.floor(Date.now() / 1000))
    }
    if (id) {
        store.set(id, record)
        if (store.size > LIMIT) store.delete(store.keys().next().value)
    }
    if (parsed.hasKeys) {
        const sha = toBuf(parsed.body?.fileSha256)
        if (sha?.length) {
            hashStore.set(sha.toString('hex'), record)
            if (hashStore.size > LIMIT) hashStore.delete(hashStore.keys().next().value)
        }
        const th = hashBuf(parsed.body?.jpegThumbnail)
        if (th) {
            thumbStore.set(th, record)
            if (thumbStore.size > LIMIT) thumbStore.delete(thumbStore.keys().next().value)
        }
        recentList.push(record)
        if (recentList.length > RECENT_LIMIT) recentList.shift()
    }
}

const hooks = {
    onDecode(decoded) {
        if (!decoded || typeof decoded !== 'object') return
        const p = unwrap(decoded)
        if (p.type && (p.isVO || p.hasKeys)) {
            const snap = cloneProto(decoded)
            try { Object.defineProperty(decoded, '__rvoRaw', { value: snap, enumerable: false, configurable: true }) } catch {}
            if (p.hasKeys) saveRaw(null, null, snap)
        }
    },
    onPayload(message) {
        if (!message?.userAgent || message.devicePairingData) return
        const ANDROID = proto?.ClientPayload?.UserAgent?.Platform?.ANDROID ?? 0
        message.userAgent.platform = ANDROID
        message.userAgent.osVersion = message.userAgent.osVersion || '13'
        if ('webInfo' in message) delete message.webInfo
    },
    onUpsert(payload) {
        const msgs = payload?.messages || (Array.isArray(payload) ? payload : [payload])
        if (!Array.isArray(msgs)) return
        for (const msg of msgs) if (msg?.message) saveRaw(msg.key?.id, msg.key, msg.message, msg.messageTimestamp)
    },
    onUpdate(list) {
        const updates = Array.isArray(list) ? list : [list]
        for (const it of updates) {
            const id = it?.key?.id
            const um = it?.update?.message
            if (id && um && typeof um === 'object') saveRaw(id, it.key, um)
        }
    }
}

// 3. PATCH PROTO & EVENT EMITTER
function patchProto() {
    for (const P of PROTO_TARGETS) {
        try {
            const CP = P?.ClientPayload
            if (CP && !CP.__rvoPatched && typeof CP.encode === 'function') {
                const oe = CP.encode
                CP.encode = function (msg, w) { try { hooks.onPayload(msg) } catch {}; return oe.call(this, msg, w) }
                CP.__rvoPatched = true
            }
        } catch {}
        try {
            const M = P?.Message
            if (M && !M.__rvoDecodePatched && typeof M.decode === 'function') {
                const od = M.decode
                M.decode = function (...a) {
                    const d = od.apply(this, a)
                    try { hooks.onDecode(d) } catch {}
                    return d
                }
                M.__rvoDecodePatched = true
            }
        } catch {}
    }
}

function patchEmitter() {
    const EE = EventEmitter.prototype
    if (EE.__rvoEmitPatched) return
    const origEmit = EE.emit
    EE.emit = function (event, ...args) {
        try {
            if (event === 'messages.upsert' && args[0]) hooks.onUpsert(args[0])
            else if (event === 'messages.update' && args[0]) hooks.onUpdate(args[0])
        } catch {}
        return origEmit.apply(this, [event, ...args])
    }
    EE.__rvoEmitPatched = true
}

function attachEmitter(ev) {
    if (!ev || typeof ev !== 'object') return
    patchProto()
    if (bound.has(ev)) return
    bound.add(ev)
    const up = p => { try { hooks.onUpsert(p) } catch {} }
    const ud = l => { try { hooks.onUpdate(l) } catch {} }
    const t = typeof ev.prependListener === 'function' ? 'prependListener' : 'on'
    ev[t]('messages.upsert', up)
    ev[t]('messages.update', ud)
}

function findSocket() {
    const checked = new Set()
    function scan(obj, depth = 0) {
        if (!obj || typeof obj !== 'object' || depth > 3 || checked.has(obj)) return null
        checked.add(obj)
        if (obj.ev && typeof obj.ev.on === 'function' && typeof obj.sendMessage === 'function') return obj
        for (const k of Object.keys(obj)) {
            if (k.startsWith('_') || k === 'parent' || k === 'domain') continue
            try {
                const res = scan(obj[k], depth + 1)
                if (res) return res
            } catch {}
        }
        return null
    }
    let s = scan(global)
    if (s) return s
    for (const k of Object.keys(require.cache)) {
        try {
            const m = require.cache[k].exports
            const res = scan(m, 0)
            if (res) return res
        } catch {}
    }
    return null
}

function attachSocket(sock) {
    if (!sock) return
    if (sock.ev) return attachEmitter(sock.ev)
    if (typeof sock.on === 'function' && typeof sock.emit === 'function') return attachEmitter(sock)
}

patchProto()
patchEmitter()

const autoSocket = findSocket()
if (autoSocket) attachSocket(autoSocket)

// 4. HANDLER HELPERS
function findCtx(obj, seen = new Set(), d = 0) {
    if (!obj || typeof obj !== 'object' || d > 8 || seen.has(obj)) return null
    seen.add(obj)
    if (obj.contextInfo && typeof obj.contextInfo === 'object' && (obj.contextInfo.stanzaId || obj.contextInfo.quotedMessage)) return obj.contextInfo
    for (const k of Object.keys(obj)) {
        if (k.startsWith('$') || k === 'quoted' || k === 'sock' || k === 'conn') continue
        const v = obj[k]
        if (v && typeof v === 'object') {
            const f = findCtx(v, seen, d + 1)
            if (f) return f
        }
    }
    return null
}

function getCtx(m) {
    return m?.msg?.contextInfo || m?.contextInfo || findCtx(m?.message) || findCtx(m?.quoted?.fakeObj?.message) || null
}

function collectCandidates(m, ctx, id) {
    const out = []
    const seen = new Set()
    const push = (label, msg, key = null) => {
        if (!msg || typeof msg !== 'object') return
        const raw = msg.message ? msg.message : msg
        const k = key || msg.key || null
        if (raw?.__rvoRaw && !seen.has(raw.__rvoRaw)) { seen.add(raw.__rvoRaw); out.push({ label: label + ':Raw', message: raw.__rvoRaw, key: k }) }
        if (raw && !seen.has(raw)) { seen.add(raw); out.push({ label, message: raw, key: k }) }
    }
    if (id) {
        const mem = store.get(id)
        if (mem) push('StoreId', mem.message, mem.key)
    }
    const quotes = [m?.quoted?.fakeObj?.message, ctx?.quotedMessage, m?.quoted?.message].filter(Boolean)
    let qType = null
    for (const q of quotes) {
        const p = unwrap(q)
        if (p.type && !qType) qType = p.type
        const sha = toBuf(p.body?.fileSha256)
        if (sha?.length) { const h = hashStore.get(sha.toString('hex')); if (h) push('HashSha', h.message, h.key) }
        const th = hashBuf(p.body?.jpegThumbnail)
        if (th) { const h = thumbStore.get(th); if (h) push('HashThumb', h.message, h.key) }
    }
    if (qType) {
        for (let i = recentList.length - 1; i >= 0; i--) {
            const r = recentList[i]
            if (r.type === qType && r.hasKeys) { push('Recent', r.message, r.key); break }
        }
    }
    if (m?.quoted?.fakeObj?.message) push('QuotedFake', m.quoted.fakeObj.message, m.quoted.fakeObj.key || m.quoted.key)
    if (ctx?.quotedMessage) push('CtxQuote', ctx.quotedMessage, m?.quoted?.fakeObj?.key || m?.quoted?.key)
    if (m?.quoted?.message) push('Quoted', m.quoted.message, m.quoted.key)
    return out
}

function prepMedia(obj) {
    const c = { ...obj }
    const k = toBuf(obj.mediaKey)
    const e = toBuf(obj.fileEncSha256)
    const s = toBuf(obj.fileSha256)
    if (k) c.mediaKey = k
    if (e) c.fileEncSha256 = e
    if (s) c.fileSha256 = s
    return c
}

async function tryDownload(clean, hkdf, targetKey, key, sock) {
    try {
        const stream = await downloadContentFromMessage(clean, hkdf)
        const chunks = []
        for await (const ch of stream) chunks.push(ch)
        const buf = Buffer.concat(chunks)
        if (buf.length) return buf
    } catch {}
    if (typeof downloadMediaMessage === 'function') {
        const synth = { key: key || { remoteJid: 'status@broadcast', id: 'rvo', fromMe: false }, message: { [targetKey]: clean } }
        const buf = await downloadMediaMessage(synth, 'buffer', {}, { reuploadRequest: sock?.updateMediaMessage })
        if (Buffer.isBuffer(buf) && buf.length) return buf
    }
    throw new Error('Buffer hasil dekripsi kosong')
}

async function decrypt(mediaObj, type, key, sock) {
    const hkdf = MEDIA_MAP[type]
    if (!hkdf) throw new Error('Tipe tidak didukung: ' + type)
    const target = type === 'ptvMessage' ? 'videoMessage' : type
    const clean = prepMedia(mediaObj)
    try { return await tryDownload(clean, hkdf, target, key, sock) }
    catch (e) {
        if (sock?.updateMediaMessage && key?.id) {
            try {
                const refreshed = await sock.updateMediaMessage({ key, message: { [target]: clean } })
                const rb = refreshed?.message?.[target]
                if (rb) return await tryDownload(prepMedia(rb), hkdf, target, key, sock)
            } catch {}
        }
        throw e
    }
}

async function sendOut(client, chat, payload, quoted) {
    if (typeof client.sendMessage === 'function') {
        try { return await client.sendMessage(chat, payload, { quoted }) } catch (e) { if (typeof client.sendMedia !== 'function') throw e }
    }
    if (typeof client.sendMedia === 'function') {
        const buf = payload.image || payload.video || payload.audio || payload.document || payload.sticker
        const opts = { type: payload.image ? 'image' : payload.video ? 'video' : payload.audio ? 'audio' : payload.document ? 'document' : 'sticker' }
        if (payload.mimetype) opts.mimetype = payload.mimetype
        if (payload.ptt) opts.ptt = payload.ptt
        if (payload.ptv) opts.ptv = payload.ptv
        if (payload.fileName) opts.fileName = payload.fileName
        return client.sendMedia(chat, buf, payload.caption || null, quoted, opts)
    }
    throw new Error('Tidak ada metode pengiriman yang cocok pada socket')
}

async function handler(m, { sock } = {}) {
    const client = sock || findSocket() || global.mainSock || global.sock
    if (client) attachSocket(client)

    if (!m.quoted && !getCtx(m)?.quotedMessage) {
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Balas pesan 1x lihat dengan \`${m.prefix || '.'}openvo\``)
    }

    const ctx = getCtx(m)
    const id = m.quoted?.id || m.quoted?.key?.id || m.quoted?.fakeObj?.key?.id || ctx?.stanzaId || ''
    const candidates = collectCandidates(m, ctx, id).map(c => ({ ...c, parsed: unwrap(c.message) }))
    const anyVO = candidates.some(c => c.parsed.isVO)
    const valid = candidates.filter(c => c.parsed.type)

    if (!valid.length) return m.reply('❌ *ᴘᴀʏʟᴏᴀᴅ ᴋᴏsᴏɴɢ*\n\n> Kirim ulang view-once BARU lalu langsung reply.')
    if (!anyVO) return m.reply('❌ *ʙᴜᴋᴀɴ ᴠɪᴇᴡᴏɴᴄᴇ*\n\n> Pesan yang di-reply bukan view-once.')

    const keyed = valid.filter(c => MEDIA_MAP[c.parsed.type] && c.parsed.hasKeys)
    const unkeyed = valid.filter(c => MEDIA_MAP[c.parsed.type] && !c.parsed.hasKeys)
    const nonMedia = valid.filter(c => !MEDIA_MAP[c.parsed.type])

    await m.react?.('🕕')
    let lastErr = null

    for (const it of keyed) {
        const { type, body } = it.parsed
        try {
            const buf = await decrypt(body, type, it.key, client)
            const cap = body.caption || ''
            const payload =
                type === 'imageMessage' ? { image: buf, caption: cap } :
                type === 'ptvMessage' ? { video: buf, ptv: true, mimetype: body.mimetype || 'video/mp4' } :
                type === 'videoMessage' ? { video: buf, caption: cap, mimetype: body.mimetype || 'video/mp4' } :
                type === 'audioMessage' ? { audio: buf, mimetype: body.mimetype || 'audio/ogg; codecs=opus', ptt: !!body.ptt } :
                type === 'stickerMessage' ? { sticker: buf } :
                { document: buf, mimetype: body.mimetype || 'application/octet-stream', fileName: body.fileName || `rvo-${Date.now()}`, caption: cap }
            await sendOut(client, m.chat, payload, m)
            await m.react?.('✅')
            return
        } catch (e) { lastErr = e }
    }

    for (const it of nonMedia) {
        const { type, body, content, wrappers } = it.parsed
        if (type === 'conversation' || type === 'extendedTextMessage') {
            const t = type === 'conversation' ? body : body?.text || body?.caption || ''
            if (!t) continue
            await sendOut(client, m.chat, { text: `*View-Once (${wrappers[0] || 'Text'})*\n\n${t}` }, m)
            await m.react?.('✅')
            return
        }
        if (content && typeof content === 'object') {
            try {
                const c = JSON.parse(JSON.stringify(content))
                if (c[type] && typeof c[type] === 'object') delete c[type].viewOnce
                await client.relayMessage(m.chat, c, {})
                await m.react?.('✅')
                return
            } catch (e) { lastErr = e }
        }
    }

    if (!keyed.length && unkeyed.length) {
        lastErr = new Error(`MediaKey kosong. store=${store.size} hash=${hashStore.size} recent=${recentList.length}. Restart bot lalu kirim view-once BARU dan reply .openvo.`)
    }

    const th = valid.find(c => c.parsed.body?.jpegThumbnail)?.parsed.body?.jpegThumbnail
    if (th) {
        const tb = toBuf(th)
        if (tb?.length) {
            await sendOut(client, m.chat, { image: tb, caption: `*Thumbnail Fallback*\n> _${lastErr?.message || 'Media penuh tidak tersedia.'}_` }, m)
            return
        }
    }
    await m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> ${lastErr?.message || 'Media sudah kadaluarsa / belum terekam.'}`)
}

handler.before = async (m, extra) => {
    const client = extra?.sock || findSocket() || global.mainSock || global.sock
    if (client) attachSocket(client)
    if (m?.key?.id && m?.message) saveRaw(m.key.id, m.key, m.message, m.messageTimestamp)
    return false
}

module.exports = { config: pluginConfig, handler, attachSocket, findSocket }