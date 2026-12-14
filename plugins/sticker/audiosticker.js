/**
 * ✧ Name     : Audio Sticker
 * ✧ Category : sticker
 * ✧ Desc     : Stiker (foto / GIF) bersuara, maks 25 detik
 * ✧ Credit   : kode asli Nimzz, diadaptasi ke format nakano
 */

const config = require('../../config')
const { randomBytes } = require('crypto')
const { execFile } = require('child_process')
const { promisify } = require('util')
const fs = require('fs/promises')
const path = require('path')
const os = require('os')

const execFileAsync = promisify(execFile)
const MAX_DURATION = 25
const SESSION_SECONDS = 60

// ── Ambil fungsi dari Baileys fork nakano ──
let baileys
for (const pkg of ['nakano', 'baileys', '@whiskeysockets/baileys']) {
    try { baileys = require(pkg); if (baileys?.prepareWAMessageMedia) break } catch {}
}
const { prepareWAMessageMedia, proto, downloadContentFromMessage } = baileys || {}

if (!globalThis.__audioStickerSessions) globalThis.__audioStickerSessions = new Map()
const sessions = globalThis.__audioStickerSessions

// Cache payload asli audio sticker untuk .upch2
if (!globalThis.__audioStickerPayloads) {
    globalThis.__audioStickerPayloads = new Map()
}

const audioStickerPayloads = globalThis.__audioStickerPayloads
const AUDIO_STICKER_CACHE_TTL = 10 * 60 * 1000
const AUDIO_STICKER_CACHE_MAX = 100

function saveAudioStickerPayload(messageId, data, chat) {
    const now = Date.now()

    // Bersihkan cache kedaluwarsa
    for (const [id, item] of audioStickerPayloads) {
        if (now - item.createdAt > AUDIO_STICKER_CACHE_TTL) {
            audioStickerPayloads.delete(id)
        }
    }

    // Batasi jumlah cache
    while (audioStickerPayloads.size >= AUDIO_STICKER_CACHE_MAX) {
        const oldestId = audioStickerPayloads.keys().next().value
        if (!oldestId) break
        audioStickerPayloads.delete(oldestId)
    }

    // data = { payload, raw } → disebar supaya saved.raw bisa dibaca upch2
    audioStickerPayloads.set(messageId, {
        ...data,
        chat,
        createdAt: now
    })
}

const pluginConfig = {
    name: 'audiosticker',
    alias: ['stikeraudio', 'stickeraudio', 'figurinhasom', 'saudio'],
    category: 'sticker',
    description: 'Buat stiker foto/GIF yang bersuara (maks 25 detik)',
    usage: '.audiosticker [pack|author]',
    example: '.audiosticker Itsuki Nakano|いつき～なかの✨',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

// ── Patch proto: sisipkan audioMessage ke dalam StickerMessage ──
function patchProto(p) {
    const M = p?.Message
    if (!M || M.__audioStickerPatchedV3) return

    if (M.StickerMessage) {
        const prevEncode = M.StickerMessage.encode
        M.StickerMessage.encode = function (message, writer) {
            const audio = message?.audioMessage
            if (audio && Object.prototype.hasOwnProperty.call(message, 'audioMessage')) delete message.audioMessage
            const w = prevEncode.call(this, message, writer)
            if (audio && M.AudioMessage) {
                message.audioMessage = audio
                M.AudioMessage.encode(audio, w.uint32(210).fork()).ldelim()
            }
            return w
        }
        if (typeof M.StickerMessage.fromObject === 'function') {
            const prevFrom = M.StickerMessage.fromObject
            M.StickerMessage.fromObject = function (object) {
                const msg = prevFrom.call(this, object)
                if (object?.audioMessage) {
                    msg.audioMessage = M.AudioMessage?.fromObject
                        ? M.AudioMessage.fromObject(object.audioMessage)
                        : object.audioMessage
                }
                return msg
            }
        }
    }

    const prevMsgEncode = M.encode
    M.encode = function (message, writer) {
        const asm = message?.audioStickerMessage
        if (asm) {
            if (Object.prototype.hasOwnProperty.call(message, 'stickerMessage')) delete message.stickerMessage
            if (Object.prototype.hasOwnProperty.call(message, 'audioStickerMessage')) delete message.audioStickerMessage
        }
        const w = prevMsgEncode.call(this, message, writer)
        if (asm && M.FutureProofMessage) {
            message.audioStickerMessage = asm
            M.FutureProofMessage.encode(asm, w.uint32(1074).fork()).ldelim()
        }
        return w
    }

    if (typeof M.fromObject === 'function') {
        const prevMsgFrom = M.fromObject
        M.fromObject = function (object) {
            const msg = prevMsgFrom.call(this, object)
            if (object?.audioStickerMessage) {
                const inner = object.audioStickerMessage.message || object.audioStickerMessage
                if (inner?.stickerMessage && object.audioStickerMessage.message?.stickerMessage?.audioMessage) {
                    inner.stickerMessage.audioMessage = object.audioStickerMessage.message.stickerMessage.audioMessage
                }
                msg.audioStickerMessage = { message: inner }
                delete msg.stickerMessage
                if (inner) Object.setPrototypeOf(msg, inner)
            }
            return msg
        }
    }

    M.__audioStickerPatchedV3 = true
}

// ── Helper sesi ──
const sessionKey = (m) => `${m.chat}:${m.sender}`

function clearSession(key) {
    const s = sessions.get(key)
    if (s?.timer) clearTimeout(s.timer)
    sessions.delete(key)
}

// ── Deteksi media (pesan sendiri / quoted) ──
function detectMedia(node) {
    if (!node) return { kind: null }
    const mtype = String(node.mtype || node.type || '')
    const msg = (node.msg && typeof node.msg === 'object') ? node.msg : node
    const mime = String(node.mimetype || msg?.mimetype || '').toLowerCase()
    const seconds = Number(msg?.seconds || node.seconds || 0)
    const isDoc = /documentMessage/i.test(mtype)

    if (/video/i.test(mime) || /videoMessage/i.test(mtype)) {
        return { kind: 'video', mime: mime || 'video/mp4', seconds, msg, dlType: isDoc ? 'document' : 'video' }
    }
    if (/webp/i.test(mime) || /stickerMessage/i.test(mtype)) {
        return { kind: 'webp', mime: 'image/webp', seconds: 0, msg, dlType: 'sticker' }
    }
    if (/image/i.test(mime) || /imageMessage/i.test(mtype)) {
        return { kind: 'image', mime: mime || 'image/jpeg', seconds: 0, msg, dlType: isDoc ? 'document' : 'image' }
    }
    if (/audio|ogg|opus|mpeg|mp3|wav|m4a|aac/i.test(mime) || /audioMessage/i.test(mtype)) {
        return { kind: 'audio', mime: mime || 'audio/mpeg', seconds, msg, dlType: isDoc ? 'document' : 'audio' }
    }
    return { kind: null }
}

async function downloadBuffer(node, info) {
    if (typeof node?.download === 'function') {
        try {
            const buf = await node.download()
            if (buf?.length) return buf
        } catch {}
    }
    if (downloadContentFromMessage && info?.msg && info?.dlType) {
        try {
            const stream = await downloadContentFromMessage(info.msg, info.dlType)
            const chunks = []
            for await (const c of stream) chunks.push(c)
            const buf = Buffer.concat(chunks)
            if (buf.length) return buf
        } catch {}
    }
    return null
}

// ── EXIF stiker ──
function buildExif(packname, author) {
    const json = {
        'sticker-pack-id': 'com.nakano.audiosticker',
        'sticker-pack-name': String(packname ?? ''),
        'sticker-pack-publisher': String(author ?? ''),
        emojis: ['🔊']
    }
    const head = Buffer.from([
        0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00,
        0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x16, 0x00, 0x00, 0x00
    ])
    const jsonBuf = Buffer.from(JSON.stringify(json), 'utf-8')
    const exif = Buffer.concat([head, jsonBuf])
    exif.writeUIntLE(jsonBuf.length, 14, 4)
    return exif
}

function injectExifRiff(webp, exifData) {
    if (!Buffer.isBuffer(webp) || webp.length < 16 ||
        webp.toString('ascii', 0, 4) !== 'RIFF' || webp.toString('ascii', 8, 12) !== 'WEBP') return webp

    const chunks = []
    let offset = 12, hasVp8x = false, isAnim = false

    while (offset + 8 <= webp.length) {
        const id = webp.toString('ascii', offset, offset + 4)
        const size = webp.readUInt32LE(offset + 4)
        const end = Math.min(webp.length, offset + 8 + size + (size % 2))
        const raw = Buffer.from(webp.subarray(offset, end))
        if (id === 'VP8X') hasVp8x = true
        if (id === 'ANIM' || id === 'ANMF') isAnim = true
        if (id !== 'EXIF') chunks.push({ id, raw })
        offset = end
    }

    if (!hasVp8x) {
        const vp8x = Buffer.alloc(18)
        vp8x.write('VP8X', 0, 4, 'ascii')
        vp8x.writeUInt32LE(10, 4)
        vp8x[8] = 0x18
        vp8x.writeUIntLE(511, 12, 3)
        vp8x.writeUIntLE(511, 15, 3)
        chunks.unshift({ id: 'VP8X', raw: vp8x })
    } else {
        const v = chunks.find(c => c.id === 'VP8X')
        if (v && v.raw.length >= 18) {
            v.raw[8] |= 0x08
            if (isAnim) v.raw[8] |= 0x02
        }
    }

    const pad = exifData.length % 2 === 1 ? Buffer.from([0]) : Buffer.alloc(0)
    const eh = Buffer.alloc(8)
    eh.write('EXIF', 0, 4, 'ascii')
    eh.writeUInt32LE(exifData.length, 4)
    chunks.push({ id: 'EXIF', raw: Buffer.concat([eh, exifData, pad]) })

    const body = Buffer.concat(chunks.map(c => c.raw))
    const header = Buffer.alloc(12)
    header.write('RIFF', 0, 4, 'ascii')
    header.writeUInt32LE(body.length + 4, 4)
    header.write('WEBP', 8, 4, 'ascii')
    return Buffer.concat([header, body])
}

async function addStickerExif(webp, packname, author) {
    const exifData = buildExif(packname, author)
    try {
        const mod = await import('node-webpmux')
        const WebpImage = mod.default?.Image || mod.Image || mod.default
        if (WebpImage) {
            const img = new WebpImage()
            await img.load(webp)
            img.exif = exifData
            return await img.save(null)
        }
    } catch {}
    return injectExifRiff(webp, exifData)
}

function isWebpAnimated(buf) {
    if (!Buffer.isBuffer(buf) || buf.length < 22) return false
    if (buf.toString('ascii', 12, 16) === 'VP8X' && (buf[20] & 0x02) !== 0) return true
    return buf.includes(Buffer.from('ANIM'))
}

// ── Fix metadata warna "reserved" (ditolak FFmpeg 7.1: Invalid color space) ──
// Tanpa re-encode. Kalau metadatanya normal, path asli yang dipakai.
async function fixColor(input, output) {
    const run = require('util').promisify(require('child_process').execFile)
    try {
        const { stdout } = await run('ffprobe', [
            '-v', 'error', '-select_streams', 'v:0',
            '-show_entries', 'stream=codec_name,color_space,color_transfer,color_primaries',
            '-of', 'json', input
        ])
        const v = JSON.parse(stdout).streams?.[0] || {}
        const params = [
            ['color_primaries', 'colour_primaries'],
            ['color_transfer', 'transfer_characteristics'],
            ['color_space', 'matrix_coefficients']
        ].filter(([key]) => v[key] === 'reserved').map(([, opt]) => `${opt}=1`)

        if (!params.length || !['h264', 'hevc'].includes(v.codec_name)) return input

        await run('ffmpeg', [
            '-y', '-i', input, '-map', '0:v:0', '-map', '0:a?', '-c', 'copy',
            '-bsf:v', `${v.codec_name}_metadata=${params.join(':')}`,
            output
        ])
        return output
    } catch (e) {
        console.error('[fixColor]', e.stderr || e.message)
        return input
    }
}

// ── Konversi media ──
async function videoToAnimatedWebp(buffer) {
    const id = randomBytes(6).toString('hex')
    const inPath = path.join(os.tmpdir(), `as_vid_${id}.mp4`)
    const outPath = path.join(os.tmpdir(), `as_out_${id}.webp`)

    const fixPath = path.join(os.tmpdir(), `as_fix_${id}.mp4`)
    let srcPath = inPath

    const attempt = async (fps, qv) => {
        await execFileAsync('ffmpeg', [
            '-y', '-i', srcPath,
            '-t', String(MAX_DURATION),
            '-vf', `fps=${fps},scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,setsar=1`,
            '-c:v', 'libwebp', '-lossless', '0', '-compression_level', '6',
            '-q:v', String(qv), '-loop', '0', '-preset', 'picture', '-an', '-vsync', '0',
            outPath
        ])
        return await fs.readFile(outPath)
    }

    try {
        await fs.writeFile(inPath, buffer)
        srcPath = await fixColor(inPath, fixPath)
        let webp = null
        for (const [fps, qv] of [[10, 50], [8, 36], [6, 24], [5, 16]]) {
            webp = await attempt(fps, qv)
            if (webp.length <= 880 * 1024) break
        }
        return webp
    } finally {
        await fs.unlink(inPath).catch(() => {})
        await fs.unlink(outPath).catch(() => {})
        await fs.unlink(fixPath).catch(() => {})
    }
}

async function imageToWebp(buffer) {
    try {
        const sharp = require('sharp')
        return await sharp(buffer, { animated: true })
            .rotate()
            .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp({ quality: 82 })
            .toBuffer()
    } catch {
        const id = randomBytes(6).toString('hex')
        const inPath = path.join(os.tmpdir(), `as_img_${id}.jpg`)
        const outPath = path.join(os.tmpdir(), `as_img_out_${id}.webp`)
        try {
            await fs.writeFile(inPath, buffer)
            await execFileAsync('ffmpeg', [
                '-y', '-i', inPath,
                '-vf', 'scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,setsar=1',
                '-c:v', 'libwebp', '-lossless', '0', '-q:v', '80', '-an', outPath
            ])
            return await fs.readFile(outPath)
        } finally {
            await fs.unlink(inPath).catch(() => {})
            await fs.unlink(outPath).catch(() => {})
        }
    }
}

async function buildSticker(buffer, kind, packname, author) {
    let webp = buffer
    if (kind === 'video') webp = await videoToAnimatedWebp(buffer)
    else if (kind === 'image') webp = await imageToWebp(buffer)
    return await addStickerExif(webp, packname, author)
}

// ── Audio ──
function parseFfmpegDuration(stderr) {
    const matches = [...String(stderr || '').matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g)]
    if (!matches.length) return 0
    const l = matches[matches.length - 1]
    const sec = Number(l[1]) * 3600 + Number(l[2]) * 60 + Number(l[3])
    return Number.isFinite(sec) ? sec : 0
}

function generateWaveform(seed, length = 64) {
    const wf = Buffer.alloc(length)
    for (let i = 0; i < length; i++) {
        const b = seed && seed.length ? seed[(i * 19 + 7) % seed.length] : i * 11
        wf[i] = 18 + (b % 76)
    }
    return wf
}

async function toOggOpus(buffer, ext = 'mp3') {
    const id = randomBytes(6).toString('hex')
    const inPath = path.join(os.tmpdir(), `ptt_in_${id}.${ext}`)
    const outPath = path.join(os.tmpdir(), `ptt_out_${id}.ogg`)
    try {
        await fs.writeFile(inPath, buffer)
        const { stderr } = await execFileAsync('ffmpeg', [
            '-y', '-i', inPath, '-vn', '-map', '0:a:0',
            '-t', String(MAX_DURATION),
            '-af', 'aresample=48000:async=1:first_pts=0',
            '-c:a', 'libopus', '-b:a', '48k', '-vbr', 'on', '-compression_level', '10',
            '-ac', '1', '-ar', '48000', '-application', 'audio',
            '-avoid_negative_ts', 'make_zero', '-f', 'ogg', outPath
        ])
        const ogg = await fs.readFile(outPath)
        if (!ogg || ogg.length < 200) throw new Error('Jalur audio kosong atau terlalu pendek.')
        return { ogg, realSeconds: parseFfmpegDuration(stderr) }
    } finally {
        await fs.unlink(inPath).catch(() => {})
        await fs.unlink(outPath).catch(() => {})
    }
}

const oggStore = (globalThis.__audioOggStore ||= new WeakMap())

async function buildAudioMessage(sock, buffer, ext, fallbackSeconds = 0) {
    const { ogg, realSeconds } = await toOggOpus(buffer, ext)
    const { audioMessage } = await prepareWAMessageMedia(
        { audio: ogg, mimetype: 'audio/ogg; codecs=opus', ptt: true },
        { upload: sock.waUploadToServer }
    )
    const sec = realSeconds > 0 ? realSeconds : fallbackSeconds > 0 ? fallbackSeconds : 5
    audioMessage.seconds = Math.max(1, Math.min(MAX_DURATION, Math.round(sec)))
    audioMessage.ptt = true
    audioMessage.mimetype = 'audio/ogg; codecs=opus'
    if (!audioMessage.waveform || !audioMessage.waveform.length) audioMessage.waveform = generateWaveform(ogg)
    oggStore.set(audioMessage, ogg)
    return audioMessage
}

async function sendAudioSticker(sock, chat, stickerBuffer, isAnimated, audioMsg) {
    patchProto(proto)

    const prepared = await prepareWAMessageMedia(
        { sticker: stickerBuffer, isAnimated },
        { upload: sock.waUploadToServer }
    )

    prepared.stickerMessage.isAnimated = Boolean(isAnimated)
    prepared.stickerMessage.audioMessage = audioMsg

    const payload = {
        __proto__: prepared,
        audioStickerMessage: { message: prepared },
        messageContextInfo: { messageSecret: randomBytes(32) }
    }

    const messageId = randomBytes(11).toString('hex').toUpperCase()

    // Simpan data mentah (bukan payload terenkripsi) supaya bisa di-upload ulang ke saluran
    saveAudioStickerPayload(messageId, {
        payload,
        raw: {
            stickerBuffer,
            isAnimated: Boolean(isAnimated),
            ogg: oggStore.get(audioMsg),
            seconds: audioMsg.seconds,
            waveform: audioMsg.waveform
        }
    }, chat)

    try {
        await sock.relayMessage(chat, payload, { messageId })
        return messageId
    } catch (error) {
        audioStickerPayloads.delete(messageId)
        throw error
    }
}

// Upload ulang ke saluran (newsletter) dengan upload khusus newsletter
globalThis.__audioStickerRelayToChannel = async function (sock, channelId, raw) {
    patchProto(proto)
    if (!raw?.stickerBuffer || !raw?.ogg) throw new Error('Data mentah audio sticker tidak ada.')

    const upOpts = { upload: sock.waUploadToServer, jid: channelId, newsletter: true }

    const { audioMessage } = await prepareWAMessageMedia(
        { audio: raw.ogg, mimetype: 'audio/ogg; codecs=opus', ptt: true },
        upOpts
    )
    audioMessage.seconds = raw.seconds
    audioMessage.ptt = true
    audioMessage.mimetype = 'audio/ogg; codecs=opus'
    audioMessage.waveform = raw.waveform

    const prepared = await prepareWAMessageMedia(
        { sticker: raw.stickerBuffer, isAnimated: raw.isAnimated },
        upOpts
    )
    const stickerMessage = prepared.stickerMessage
    stickerMessage.isAnimated = raw.isAnimated
    stickerMessage.audioMessage = audioMessage

    // Payload bersih: hanya audioStickerMessage di level atas (tanpa __proto__)
    const payload = {
        audioStickerMessage: { message: { stickerMessage } },
        messageContextInfo: { messageSecret: randomBytes(32) }
    }

    // Cek hasil encode: harus ada field 134 (tag 1074), dan tidak ada stickerMessage di level atas
    const encoded = proto.Message.encode(payload).finish()
    console.log('[CH ENCODED]', encoded.length, 'bytes | hex awal:', Buffer.from(encoded).subarray(0, 24).toString('hex'))

    const messageId = randomBytes(11).toString('hex').toUpperCase()
    await sock.relayMessage(channelId, payload, { messageId })
    return messageId
}

const extOf = (info) =>
    info.kind === 'video' ? 'mp4'
        : /ogg|opus/i.test(info.mime) ? 'ogg'
            : /mp4|m4a|aac/i.test(info.mime) ? 'm4a'
                : 'mp3'

// ── Sesi (foto → tunggu audio) ──
async function startSession(m, sock, { stickerBuffer, isAnimated, packname, author }) {
    const key = sessionKey(m)
    clearSession(key)

    const timer = setTimeout(() => {
        if (!sessions.has(key)) return
        sessions.delete(key)
        sock.sendMessage(m.chat, {
            text: `⏰ *SESI AUDIO STICKER BERAKHIR*\n> _Waktu ${SESSION_SECONDS} detik sudah habis~ kirim ulang fotonya kalau mau bikin lagi ya._`
        }, { quoted: m }).catch(() => {})
    }, SESSION_SECONDS * 1000)

    sessions.set(key, {
        stickerBuffer, isAnimated, packname, author,
        expiresAt: Date.now() + SESSION_SECONDS * 1000,
        processing: false,
        timer
    })

    const p = m.prefix || '.'
    return m.reply(
        `✦ *SESI AUDIO STICKER AKTIF* ✦\n` +
        `> _Medianya sudah kusimpan sementara~_\n\n` +
        `╭┈┈⬡ 「 *DETAIL SESI* 」\n` +
        `┃ ◦ Pack : *${packname}*\n` +
        `┃ ◦ Author : *${author}*\n` +
        `┃ ◦ Tipe : \`${isAnimated ? 'Animated GIF' : 'Static Image'}\`\n` +
        `┃ ◦ Audio maks : \`${MAX_DURATION} detik\`\n` +
        `┃ ◦ Waktu sesi : \`${SESSION_SECONDS} detik\`\n` +
        `╰┈┈⬡\n\n` +
        `╭┈┈⬡ 「 *LANGKAH SELANJUTNYA* 」\n` +
        `┃ 1. *Reply* audio / voice note / video dengan \`${p}audiosticker\`\n` +
        `┃ 2. Ketik \`${p}audiosticker batal\` untuk membatalkan\n` +
        `╰┈┈⬡\n\n` +
        `「いつき～なかの✨」`
    )
}

async function consumeSession(m, sock, session, node, info) {
    const key = sessionKey(m)
    session.processing = true
    try {
        const buf = await downloadBuffer(node, info)
        if (!buf?.length) throw new Error('Gagal mengunduh file audio/video.')
        const audioMsg = await buildAudioMessage(sock, buf, extOf(info), info.seconds)
        await sendAudioSticker(sock, m.chat, session.stickerBuffer, session.isAnimated, audioMsg)
        clearSession(key)
    } catch (err) {
        session.processing = false
        throw err
    }
}

// ── Handler ──
async function handler(m, { sock }) {
    try {
        const key = sessionKey(m)
        const active = sessions.get(key)
        const p = m.prefix || '.'
        const rawText = (m.args || []).join(' ').trim()

        // batal
        if (/^(batal|cancel|stop)$/i.test(rawText)) {
            if (!active) return m.reply('⚠️ Nggak ada sesi Audio Sticker yang lagi aktif~')
            clearSession(key)
            await m.react('✅')
            return m.reply('✅ Sesi Audio Sticker sudah dibatalkan~')
        }

        const ownInfo = detectMedia(m)
        const quoted = m.quoted
        const quotedInfo = detectMedia(quoted)

        const hasOwnVisual = ['video', 'image', 'webp'].includes(ownInfo.kind)
        const hasQuotedVisual = ['video', 'image', 'webp'].includes(quotedInfo.kind)
        const hasOwnAudio = ownInfo.kind === 'audio'
        const hasQuotedAudio = quotedInfo.kind === 'audio'
        const quotedIsVideo = quotedInfo.kind === 'video'

        // Sesi aktif + reply audio/video → gabungkan
        if (active && !active.processing && !hasOwnVisual && (hasOwnAudio || hasQuotedAudio || quotedIsVideo)) {
            await m.react('🕕')
            const node = hasOwnAudio ? m : quoted
            const info = hasOwnAudio ? ownInfo : quotedInfo
            await consumeSession(m, sock, active, node, info)
            return m.react('✅')
        }

        // Tanpa media sama sekali → usage / info sesi
        if (!hasOwnVisual && !hasQuotedVisual && !hasOwnAudio && !hasQuotedAudio) {
            if (active) {
                const rem = Math.max(1, Math.ceil((active.expiresAt - Date.now()) / 1000))
                return m.reply(
                    `⏳ *SESI MASIH AKTIF (${rem} DETIK)*\n\n` +
                    `Reply audio / voice note dengan \`${p}audiosticker\` ya~\n` +
                    `Atau ketik \`${p}audiosticker batal\` buat membatalkan.`
                )
            }
            return m.reply(
                `✦ *AUDIO STICKER* ✦\n` +
                `> _Bikin stiker foto / GIF yang bersuara kalau diketuk~_\n\n` +
                `╭┈┈⬡ 「 *VERSI FOTO* 」\n` +
                `┃ 1. Kirim/Reply *foto* dengan \`${p}audiosticker\`\n` +
                `┃ 2. Sesi dibuka selama *${SESSION_SECONDS} detik*\n` +
                `┃ 3. Reply *audio / VN* (maks ${MAX_DURATION}d) dengan \`${p}audiosticker\`\n` +
                `╰┈┈⬡\n\n` +
                `╭┈┈⬡ 「 *VERSI VIDEO* 」\n` +
                `┃ ◦ Kirim/Reply *video* (maks ${MAX_DURATION}d) dengan \`${p}audiosticker\`\n` +
                `┃ ◦ Otomatis jadi stiker GIF + suara dari video\n` +
                `┃ ◦ Custom: \`${p}audiosticker Pack|Author\`\n` +
                `╰┈┈⬡\n\n` +
                `「いつき～なかの✨」`
            )
        }

        // Audio ada tapi belum ada foto/sesi
        if (!hasOwnVisual && !hasQuotedVisual) {
            return m.reply(
                `⚠️ *FOTO / STIKER BELUM DIPILIH*\n\n` +
                `Kirim atau reply *foto / stiker* dulu dengan \`${p}audiosticker\`, nanti aku kasih waktu *${SESSION_SECONDS} detik* buat reply audionya~`
            )
        }

        await m.react('🕕')

        const [customPack, customAuth] = rawText.includes('|')
            ? rawText.split('|').map(s => s.trim())
            : [rawText, '']

        const packname = customPack || config.sticker?.packname || config.bot?.name || 'Itsuki'
        const author = customAuth || config.sticker?.author || config.owner?.name || m.pushName || 'Sticker'

        const visualNode = hasOwnVisual ? m : quoted
        const visualInfo = hasOwnVisual ? ownInfo : quotedInfo
        const isVideo = visualInfo.kind === 'video'

        if (isVideo && (visualInfo.seconds || 0) > MAX_DURATION) {
            await m.react('❌')
            return m.reply(`⚠️ Durasi video maksimal *${MAX_DURATION} detik* ya~`)
        }

        const visualData = await downloadBuffer(visualNode, visualInfo)
        if (!visualData?.length) throw new Error('Gagal mengunduh media foto/video.')

        const stickerBuffer = await buildSticker(visualData, visualInfo.kind, packname, author)
        const isAnimated = isVideo || isWebpAnimated(stickerBuffer)

        // Command dikirim bareng foto, lalu reply ke audio
        if (hasOwnVisual && hasQuotedAudio) {
            const audioBuf = await downloadBuffer(quoted, quotedInfo)
            if (!audioBuf?.length) throw new Error('Gagal mengunduh audio yang di-reply.')
            const audioMsg = await buildAudioMessage(sock, audioBuf, extOf(quotedInfo), quotedInfo.seconds)
            await sendAudioSticker(sock, m.chat, stickerBuffer, isAnimated, audioMsg)
            clearSession(key)
            return m.react('✅')
        }

        // Video → pakai suara dari video itu sendiri
        if (isVideo) {
            try {
                const audioMsg = await buildAudioMessage(sock, visualData, 'mp4', visualInfo.seconds)
                await sendAudioSticker(sock, m.chat, stickerBuffer, true, audioMsg)
                clearSession(key)
                return m.react('✅')
            } catch {
                // video tanpa audio → buka sesi, minta audio terpisah
                await startSession(m, sock, { stickerBuffer, isAnimated: true, packname, author })
                return m.react('✅')
            }
        }

        // Foto → buka sesi tunggu audio
        await startSession(m, sock, { stickerBuffer, isAnimated, packname, author })
        await m.react('✅')
    } catch (error) {
        console.error('[AUDIOSTICKER ERROR]', error)
        await m.react('❌')
        await m.reply(`❌ Gagal memproses: ${error?.message || String(error)}`)
    }
}

module.exports = { config: pluginConfig, handler }