/**

* Kaguya Multi Device — WhatsApp & Tele Bot
* 
* Library      : whiskeysockets baileys
* Type         : Plugins | ESM Modules
* Creator      : YannRzy Tech
* Owner        : ImYanXian
* Recode       : (Your Name)
* 
* Developer Channels:
* • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
*
* Info Update Kaguya Channels:
* • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
* 
* License      : Proprietary (lihat LICENSE)
* Copyright © YannRzy Tech 2026
* All Rights Reserved.
*
* Dilarang menghapus credit, menjual ulang, atau menyebarkan
* script ini tanpa izin tertulis dari YannRzy Tech.

**/
import fs from 'fs'
import { rememberAudioSticker } from '../../lib/utils/audio-sticker-registry.js'
import path from 'path'
import os from 'os'
import pino from 'pino'
import { randomBytes } from 'crypto'
import { execFile, exec } from 'child_process'
import { promisify } from 'util'
import * as baileys from '@whiskeysockets/baileys'
import {
  rbRun, rbRegister,
  ffmpegBin, imageToWebp, addExifToWebp,
  sendImageAsSticker, sendVideoAsSticker, sendStickerPack
} from '../../lib/core/plugin-engine.js'

const execFileAsync = promisify(execFile)
const execAsync = promisify(exec)

const MAX_SECONDS = 15 // batas video untuk stiker & audio
const SESSION_SECONDS = 60 // sesi tunggu audio (khusus foto + -a)
const PACK_GAP_SEC = 15 // jeda maksimal antar media beruntun untuk -p
const PACK_START_SEC = 90 // media terakhir harus dikirim maks segini sebelum command
const PACK_MAX = 30
const CACHE_TTL_MS = 10 * 60 * 1000
const CACHE_MAX = 200

// ---------- state global (selamat dari reload plugin) ----------
const G = (global.__stickerAio ||= {})
G.cache ||= [] // media masuk terbaru (untuk -p)
G.sessions ||= new Map() // sesi foto + audio
if (G.timer) clearInterval(G.timer)
if (G.sock && G.listener) {
  try { (G.sock.ev.off || G.sock.ev.removeListener).call(G.sock.ev, 'messages.upsert', G.listener) } catch {}
}
G.sock = null
G.listener = null

// ---------- cache media masuk (untuk .s -p) ----------
const WRAPPERS = ['ephemeralMessage', 'documentWithCaptionMessage', 'editedMessage']
const unwrap = (c) => {
  for (let i = 0; i < 5 && c; i++) {
    const k = WRAPPERS.find((w) => c[w]?.message)
    if (!k) break
    c = c[k].message
  }
  return c || {}
}
const toSec = (t) => Number(t?.low ?? t?.toNumber?.() ?? t ?? 0)
const senderKey = (key) => key?.participant || key?.remoteJid || ''

const onUpsert = (upsert) => {
  try {
    if (upsert?.type !== 'notify' || !Array.isArray(upsert?.messages)) return
    const now = Date.now()
    G.cache = G.cache.filter((e) => now - e.at < CACHE_TTL_MS)
    for (const msg of upsert.messages) {
      const key = msg?.key
      if (!key?.id || key.fromMe || !key.remoteJid || key.remoteJid.endsWith('@broadcast')) continue
      const top = msg.message || {}
      const c = unwrap(top)
      const kind = c.imageMessage ? 'image' : c.videoMessage ? 'video' : null
      if (!kind) continue
      const node = c.imageMessage || c.videoMessage
      if (node.viewOnce) continue
      const assoc =
        top.messageContextInfo?.messageAssociation?.parentMessageKey?.id ||
        c.messageContextInfo?.messageAssociation?.parentMessageKey?.id || null
      G.cache.push({
        id: key.id,
        chat: key.remoteJid,
        sender: senderKey(key),
        ts: toSec(msg.messageTimestamp) || Math.floor(now / 1000),
        at: now,
        kind,
        seconds: Number(node.seconds || 0),
        assoc,
        raw: msg
      })
    }
    if (G.cache.length > CACHE_MAX) G.cache.splice(0, G.cache.length - CACHE_MAX)
  } catch {}
}

const waSock = () => {
  const s = global.sock
  if (!s || s.platform === 'telegram' || s.platform === 'discord') return null
  return s.ev ? s : null
}
const ensureHook = () => {
  try {
    const sock = waSock()
    if (!sock || G.sock === sock) return
    if (G.sock && G.listener) {
      try { (G.sock.ev.off || G.sock.ev.removeListener).call(G.sock.ev, 'messages.upsert', G.listener) } catch {}
    }
    sock.ev.on('messages.upsert', onUpsert)
    G.sock = sock
    G.listener = onUpsert
  } catch {}
}
ensureHook()
G.timer = setInterval(ensureHook, 3000)
G.timer.unref?.()

// ---------- feature ----------
const feature = async ({ rbG, rbLib }) => {
  const silentLog = pino({ level: 'silent' })
  const tmp = () => {
    const dir = path.join(process.cwd(), 'database', 'tmp')
    fs.mkdirSync(dir, { recursive: true })
    return dir
  }
  const rm = (...files) => files.forEach((f) => { try { fs.existsSync(f) && fs.unlinkSync(f) } catch {} })

  // ---------- parser argumen ----------
  const FLAGS = {
    '-c': 'crop', '--crop': 'crop', '-crop': 'crop',
    '-a': 'audio', '--audio': 'audio', '-audio': 'audio',
    '-p': 'pack', '--pack': 'pack', '-pack': 'pack',
    '--circle': 'circle', '--rounded': 'rounded'
  }
  const parseArgs = (text) => {
    const o = { crop: false, audio: false, pack: false, circle: false, rounded: false, resize: null, packname: '', author: '', rest: '' }
    const tokens = String(text || '').trim().split(/\s+/).filter(Boolean)
    const left = []
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i].toLowerCase()
      if (FLAGS[t]) o[FLAGS[t]] = true
      else if ((t === '-r' || t === '--resize') && /^\d+x\d+$/i.test(tokens[i + 1] || '')) o.resize = tokens[++i]
      else left.push(tokens[i])
    }
    if (o.audio) o.crop = true // stiker audio selalu otomatis crop kotak 1:1 + audio
    o.rest = left.join(' ').trim()
    const [p, a] = o.rest.includes('|') ? o.rest.split('|').map((s) => s.trim()) : [o.rest, '']
    o.packname = p
    o.author = a
    return o
  }

  // ---------- deteksi media ----------
  const infoOf = (node) => {
    if (!node) return { kind: null }
    const mt = String(node.mtype || '')
    const mime = String(node.mimetype || node.msg?.mimetype || '').toLowerCase()
    const seconds = Number(node.seconds || node.msg?.seconds || 0)
    let kind = null
    if (/sticker/i.test(mt) || mime === 'image/webp') kind = 'webp'
    else if (/video/i.test(mt) || mime.startsWith('video/')) kind = 'video'
    else if (/image/i.test(mt) || mime.startsWith('image/')) kind = 'image'
    else if (/audio/i.test(mt) || mime.startsWith('audio/')) kind = 'audio'
    return { kind, mime, seconds, node, animated: !!(node.isAnimated ?? node.msg?.isAnimated) }
  }
  const dl = async (node) => {
    const b = typeof node?.download === 'function' ? await node.download().catch(() => null) : null
    return Buffer.isBuffer(b) && b.length ? b : null
  }
  const isVisual = (i) => i.kind === 'image' || i.kind === 'video'

  // ---------- konversi visual ----------
  const cropVf = `crop='min(iw,ih)':'min(iw,ih)',scale=512:512`
  const containVf = `scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,setsar=1`

  const imageToWebpMode = async (buffer, crop) => {
    if (!crop) return imageToWebp(buffer)
    const sharp = (await import('sharp')).default
    return sharp(buffer, { animated: true }).rotate().resize(512, 512, { fit: 'cover' }).webp({ quality: 82 }).toBuffer()
  }

  const videoToAnimatedWebp = async (buffer, crop) => {
    const id = randomBytes(6).toString('hex')
    const inPath = path.join(os.tmpdir(), `stk_in_${id}.mp4`)
    const outPath = path.join(os.tmpdir(), `stk_out_${id}.webp`)
    try {
      fs.writeFileSync(inPath, buffer)
      let webp = null
      for (const [fps, qv] of [[10, 50], [8, 36], [6, 24], [5, 16]]) {
        await execFileAsync(ffmpegBin, [
          '-y', '-i', inPath, '-t', String(MAX_SECONDS),
          '-vf', `fps=${fps},${crop ? cropVf + ',format=rgba,setsar=1' : containVf}`,
          '-c:v', 'libwebp', '-lossless', '0', '-compression_level', '6',
          '-q:v', String(qv), '-loop', '0', '-preset', 'picture', '-an', '-vsync', '0', outPath
        ])
        webp = fs.readFileSync(outPath)
        if (webp.length <= 880 * 1024) break
      }
      return webp
    } finally {
      rm(inPath, outPath)
    }
  }

  const isWebpAnimated = (buf) =>
    Buffer.isBuffer(buf) && buf.length > 22 &&
    ((buf.toString('ascii', 12, 16) === 'VP8X' && (buf[20] & 0x02) !== 0) || buf.includes(Buffer.from('ANIM')))

  // ---------- mode biasa (filter lama: crop/resize/circle/rounded) ----------
  const bin = `"${ffmpegBin}"`
  const processMedia = async (buffer, isVideo, o) => {
    const filters = []
    if (o.resize) {
      const [w, h] = o.resize.split('x').map(Number)
      filters.push(`scale=${w}:${h}:force_original_aspect_ratio=decrease`)
      filters.push(`pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=${isVideo ? 'black' : '0x00000000'}`)
    }
    if (o.crop) filters.push(`crop='min(iw,ih)':'min(iw,ih)'`, `scale=512:512`)
    if (!isVideo && o.circle) {
      filters.push(`format=rgba`, `geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(gt(pow(X-W/2,2)+pow(Y-H/2,2),pow(min(W,H)/2,2)),0,255)'`)
    }
    if (!isVideo && o.rounded) {
      const r = 50
      filters.push(`format=rgba`, `geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lt(X,${r})*lt(Y,${r})*gt(pow(${r}-X,2)+pow(${r}-Y,2),pow(${r},2)),0,if(gt(X,W-${r})*lt(Y,${r})*gt(pow(X-W+${r},2)+pow(${r}-Y,2),pow(${r},2)),0,if(lt(X,${r})*gt(Y,H-${r})*gt(pow(${r}-X,2)+pow(Y-H+${r},2),pow(${r},2)),0,if(gt(X,W-${r})*gt(Y,H-${r})*gt(pow(X-W+${r},2)+pow(Y-H+${r},2),pow(${r},2)),0,255))))'`)
    }
    if (!filters.length) return buffer

    const id = randomBytes(5).toString('hex')
    const ext = isVideo ? 'mp4' : 'png'
    const inPath = path.join(tmp(), `stk_in_${id}.${ext}`)
    const outPath = path.join(tmp(), `stk_out_${id}.${ext}`)
    try {
      fs.writeFileSync(inPath, buffer)
      await execAsync(`${bin} -i "${inPath}" -vf "${filters.join(',')}" ${isVideo ? '-c:a copy ' : ''}-y "${outPath}"`)
      return fs.readFileSync(outPath)
    } finally {
      rm(inPath, outPath)
    }
  }

  // ---------- audio sticker ----------
  const ensurePatched = async () => {
    const patch = (p) => {
      const M = p?.Message
      if (!M || M.__audioStickerPatchedV3) return
      if (M.StickerMessage) {
        const prevEnc = M.StickerMessage.encode
        M.StickerMessage.encode = function (message, writer) {
          const audio = message?.audioMessage
          if (audio && Object.prototype.hasOwnProperty.call(message, 'audioMessage')) delete message.audioMessage
          const w = prevEnc.call(this, message, writer)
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
              msg.audioMessage = M.AudioMessage?.fromObject ? M.AudioMessage.fromObject(object.audioMessage) : object.audioMessage
            }
            return msg
          }
        }
      }
      const prevMsgEnc = M.encode
      M.encode = function (message, writer) {
        const asm = message?.audioStickerMessage
        if (asm) {
          if (Object.prototype.hasOwnProperty.call(message, 'stickerMessage')) delete message.stickerMessage
          if (Object.prototype.hasOwnProperty.call(message, 'audioStickerMessage')) delete message.audioStickerMessage
        }
        const w = prevMsgEnc.call(this, message, writer)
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
    patch(baileys.proto)
    for (const pkg of ['baileys', '@whiskeysockets/baileys']) {
      try {
        const mod = await import(pkg)
        if (mod?.proto) patch(mod.proto)
        if (mod?.default?.proto) patch(mod.default.proto)
      } catch {}
    }
  }

  const convertToOggOpus = async (buffer, ext) => {
    const id = randomBytes(6).toString('hex')
    const inPath = path.join(os.tmpdir(), `ptt_in_${id}.${ext}`)
    const outPath = path.join(os.tmpdir(), `ptt_out_${id}.ogg`)
    try {
      fs.writeFileSync(inPath, buffer)
      const { stderr } = await execFileAsync(ffmpegBin, [
        '-y', '-i', inPath, '-vn', '-map', '0:a:0', '-t', String(MAX_SECONDS),
        '-af', 'aresample=48000:async=1:first_pts=0',
        '-c:a', 'libopus', '-b:a', '48k', '-vbr', 'on', '-compression_level', '10',
        '-ac', '1', '-ar', '48000', '-application', 'audio',
        '-avoid_negative_ts', 'make_zero', '-f', 'ogg', outPath
      ])
      const ogg = fs.readFileSync(outPath)
      if (!ogg || ogg.length < 200) throw new Error('Jalur audio kosong atau terlalu pendek.')
      const times = [...String(stderr || '').matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g)]
      const last = times[times.length - 1]
      const real = last ? Number(last[1]) * 3600 + Number(last[2]) * 60 + Number(last[3]) : 0
      return { ogg, real }
    } finally {
      rm(inPath, outPath)
    }
  }

  const buildAudioMessage = async (sock, buffer, ext, fallbackSeconds = 0) => {
    const { ogg, real } = await convertToOggOpus(buffer, ext)
    const { audioMessage } = await baileys.prepareWAMessageMedia(
      { audio: ogg, mimetype: 'audio/ogg; codecs=opus', ptt: true },
      { upload: sock.waUploadToServer }
    )
    const sec = real > 0 ? real : fallbackSeconds > 0 ? fallbackSeconds : 5
    audioMessage.seconds = Math.max(1, Math.min(MAX_SECONDS, Math.round(sec)))
    audioMessage.ptt = true
    audioMessage.mimetype = 'audio/ogg; codecs=opus'
    if (!audioMessage.waveform?.length) {
      const wf = Buffer.alloc(64)
      for (let i = 0; i < 64; i++) wf[i] = 18 + (ogg[(i * 19 + 7) % ogg.length] % 76)
      audioMessage.waveform = wf
    }
    return audioMessage
  }

  const sendAudioSticker = async (sock, chat, stickerBuffer, isAnimated, audioMsg) => {
    await ensurePatched()
    const prepared = await baileys.prepareWAMessageMedia(
      { sticker: stickerBuffer, isAnimated },
      { upload: sock.waUploadToServer }
    )
    prepared.stickerMessage.isAnimated = !!isAnimated
    prepared.stickerMessage.audioMessage = audioMsg
    rememberAudioSticker(prepared.stickerMessage, audioMsg)
    await sock.relayMessage(chat, {
      __proto__: prepared,
      audioStickerMessage: { message: prepared },
      messageContextInfo: { messageSecret: randomBytes(32) }
    }, {})
  }

  const audioExt = (mime) => (/ogg|opus/i.test(mime) ? 'ogg' : /mp4|m4a|aac/i.test(mime) ? 'm4a' : 'mp3')

  const sessionKey = (m) => `${m.chat}:${m.sender}`
  const clearSession = (key) => {
    const s = G.sessions.get(key)
    if (s?.timer) clearTimeout(s.timer)
    G.sessions.delete(key)
  }

  // ---------- crop stiker langsung (reply stiker + --crop) ----------
  // Buang pinggiran transparan (hasil stiker "contain"), lalu potong kotak 1:1 dari tengah isi stiker.
  // Stiker animasi tetap animasi.
  const STICKER_MAX_FRAMES = 200
  const cropStickerWebp = async (buf) => {
    const sharp = (await import('sharp')).default
    let meta = {}
    try { meta = await sharp(buf, { animated: true }).metadata() } catch {}
    const pages = Math.min(meta.pages || 1, STICKER_MAX_FRAMES)
    const delays = Array.isArray(meta.delay) ? meta.delay : []

    const frameRaw = (i) => sharp(buf, { page: i }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })

    // pass 1: cari kotak isi (alpha > 16) gabungan semua frame
    let minX = Infinity, minY = Infinity, maxX = -1, maxY = -1
    let W = 0, H = 0
    for (let i = 0; i < pages; i++) {
      const { data, info } = await frameRaw(i)
      W = info.width; H = info.height
      for (let y = 0; y < H; y++) {
        const row = y * W * 4
        for (let x = 0; x < W; x++) {
          if (data[row + x * 4 + 3] > 16) {
            if (x < minX) minX = x
            if (x > maxX) maxX = x
            if (y < minY) minY = y
            if (y > maxY) maxY = y
          }
        }
      }
    }
    if (!W || !H) throw new Error('Stiker tidak bisa dibaca.')
    if (maxX < 0) { minX = 0; minY = 0; maxX = W - 1; maxY = H - 1 }

    const bw = maxX - minX + 1
    const bh = maxY - minY + 1
    const side = Math.min(bw, bh)
    const region = {
      left: minX + Math.floor((bw - side) / 2),
      top: minY + Math.floor((bh - side) / 2),
      width: side,
      height: side
    }
    const cropFrame = (data) =>
      sharp(data, { raw: { width: W, height: H, channels: 4 } })
        .extract(region)
        .resize(512, 512, { fit: 'fill' })

    // stiker diam
    if (pages <= 1) {
      const { data } = await frameRaw(0)
      return cropFrame(data).webp({ quality: 85 }).toBuffer()
    }

    // stiker animasi: crop tiap frame -> rakit ulang dengan durasi aslinya
    const id = randomBytes(6).toString('hex')
    const files = []
    const outPath = path.join(os.tmpdir(), `stkcrop_out_${id}.webp`)
    const listPath = path.join(os.tmpdir(), `stkcrop_${id}.txt`)
    try {
      const lines = []
      for (let i = 0; i < pages; i++) {
        const { data } = await frameRaw(i)
        const f = path.join(os.tmpdir(), `stkcrop_${id}_${String(i).padStart(4, '0')}.png`)
        fs.writeFileSync(f, await cropFrame(data).png().toBuffer())
        files.push(f)
        const sec = Math.max(0.02, (Number(delays[i]) || 100) / 1000)
        lines.push(`file '${f}'`, `duration ${sec}`)
      }
      lines.push(`file '${files[files.length - 1]}'`)
      fs.writeFileSync(listPath, lines.join('\n'))
      // delay seragam -> pakai urutan gambar (durasi frame mulus); beda-beda -> concat per frame
      const ds = delays.slice(0, pages).map((d) => Number(d) || 100)
      const uniform = ds.length === pages && ds.every((d) => d === ds[0])
      const input = uniform
        ? ['-framerate', String(1000 / Math.max(20, ds[0])), '-i', path.join(os.tmpdir(), `stkcrop_${id}_%04d.png`)]
        : ['-f', 'concat', '-safe', '0', '-i', listPath]

      let webp = null
      for (const qv of [60, 45, 30, 20]) {
        await execFileAsync(ffmpegBin, [
          '-y', ...input,
          '-vf', 'scale=512:512,setsar=1',
          '-c:v', 'libwebp', '-lossless', '0', '-compression_level', '6',
          '-q:v', String(qv), '-loop', '0', '-preset', 'picture', '-an', '-vsync', '0', outPath
        ])
        webp = fs.readFileSync(outPath)
        if (webp.length <= 880 * 1024) break
      }
      return webp
    } finally {
      rm(listPath, outPath, ...files)
    }
  }

  // ---------- handler ----------
  let handler = async (m, { sock, text, prefix, reply }) => {
    const pfx = prefix || '.'
    const react = (e) => sock.sendMessage(m.chat, { react: { text: e, key: m.key } }).catch(() => {})
    const o = parseArgs(text)

    const defaults = global.stickerPack || {}
    const packname = o.packname || defaults.packname || global.namebot || 'Bot'
    const author = o.author || defaults.author || global.ownername || ''

    const key = sessionKey(m)
    const session = G.sessions.get(key)

    // batal sesi audio
    if (/^(batal|cancel|stop)$/i.test(o.rest)) {
      if (!session) return reply('⚠️ Tidak ada sesi stiker audio yang aktif.')
      clearSession(key)
      await react('✅')
      return reply('✅ Sesi stiker audio dibatalkan.')
    }

    const own = infoOf(m)
    const qd = m.quoted ? infoOf(m.quoted) : { kind: null }

    // ===== lanjut sesi: reply audio / voice note =====
    if (session && !session.processing && !isVisual(own) && (own.kind === 'audio' || qd.kind === 'audio')) {
      const audioInfo = own.kind === 'audio' ? own : qd
      session.processing = true
      await react('⏳')
      try {
        const buf = await dl(audioInfo.node)
        if (!buf) throw new Error('Gagal mengunduh audio.')
        const audioMsg = await buildAudioMessage(sock, buf, audioExt(audioInfo.mime), audioInfo.seconds)
        await sendAudioSticker(sock, m.chat, session.stickerBuffer, session.isAnimated, audioMsg)
        clearSession(key)
        return react('✅')
      } catch (e) {
        session.processing = false
        console.error('[STICKER AUDIO SESSION]', e)
        await react('❌')
        return reply(`❌ Gagal menggabungkan suara ke stiker: ${e?.message || e}`)
      }
    }

    // ===== mode pack =====
    if (o.pack) {
      const now = Math.floor(Date.now() / 1000)
      const mine = G.cache.filter((e) => e.chat === m.chat)
      let list = []

      if (m.quoted?.id) list = mine.filter((e) => e.assoc === m.quoted.id) // reply album
      if (!list.length) {
        const sk = senderKey(m.key)
        const seq = mine.filter((e) => e.sender === sk && e.id !== m.key.id).sort((a, b) => a.ts - b.ts)
        const chain = []
        if (seq.length && now - seq[seq.length - 1].ts <= PACK_START_SEC) {
          for (let i = seq.length - 1; i >= 0; i--) {
            if (chain.length && chain[0].ts - seq[i].ts > PACK_GAP_SEC) break
            chain.unshift(seq[i])
          }
        }
        list = chain
        // media yang dikirim bareng command (caption) juga ikut
        if (isVisual(own) && !list.some((e) => e.id === m.key.id)) list.push({ id: m.key.id, kind: own.kind, seconds: own.seconds, own: true })
      }

      list = list.filter((e) => e.kind === 'image' || (e.kind === 'video' && (!e.seconds || e.seconds <= MAX_SECONDS)))
      if (list.length < 2) {
        return reply(
          `❌ Media belum cukup untuk dijadikan pack.\n\n` +
          `Kirim minimal *2 foto/video* beruntun (jeda antar media maks ${PACK_GAP_SEC} detik), lalu ketik *${pfx}s -p*.\n` +
          `Atau reply album WhatsApp dengan *${pfx}s -p*.`
        )
      }

      await react('⏳')
      try {
        const items = []
        for (const e of list.slice(0, PACK_MAX)) {
          try {
            const buf = e.own
              ? await dl(m)
              : await baileys.downloadMediaMessage(e.raw, 'buffer', {}, { logger: silentLog, reuploadRequest: sock.updateMediaMessage })
            if (!buf?.length) continue
            items.push(e.kind === 'video' ? await videoToAnimatedWebp(buf, o.crop) : await imageToWebpMode(buf, o.crop))
          } catch (err) {
            console.log('[STICKER PACK] media dilewati:', err.message)
          }
        }
        if (items.length < 2) throw new Error('Media yang berhasil diproses kurang dari 2.')
        await sendStickerPack(sock, m.chat, items, m, { name: packname, publisher: author })
        return react('✅')
      } catch (e) {
        console.error('[STICKER PACK]', e)
        await react('❌')
        return reply(`❌ Gagal membuat sticker pack: ${e?.message || e}`)
      }
    }

    // ===== cari media sumber =====
    const webpOk = o.audio || o.crop // stiker boleh jadi sumber kalau pakai -a atau -c / --crop
    const visual = isVisual(own) || (webpOk && own.kind === 'webp')
      ? { info: own, node: m }
      : isVisual(qd) || (webpOk && qd.kind === 'webp')
        ? { info: qd, node: m.quoted }
        : null

    if (!visual) {
      if (session) {
        const left = Math.max(1, Math.ceil((session.expiresAt - Date.now()) / 1000))
        return reply(`⏳ *Sesi masih aktif (${left} detik)*\n\nReply *audio / voice note* dengan *${pfx}s -a*, atau ketik *${pfx}s batal*.`)
      }
      return reply(
        `🖼️ *STICKER*\n\nMembuat sticker dari foto, video, atau GIF.\n\n*COMMAND:*\n- \`${pfx}s\` — Sticker biasa (alias: sticker, stiker).\n- \`${pfx}s -c\` — Dipotong kotak (--crop).\n- \`${pfx}s -a\` — Sticker bersuara dari video/audio (--audio).\n- \`${pfx}s -p\` — Gabung beberapa media jadi sticker pack (--pack).\n- \`${pfx}s Nama Pack | Author\` — Ganti nama pack & author.\n\n*PENGGUNAAN:*\nReply/kirim media dengan command di atas. Video/gif maks ${MAX_SECONDS} detik.\n\nPack: kirim min. 2 media (jeda maks ${PACK_GAP_SEC} detik) atau reply album, lalu \`${pfx}s -p\`.`
      )
    }

    const { info, node } = visual
    await react('⏳')

    try {
      const data = await dl(node)
      if (!data) throw new Error('Gagal mengunduh media.')

      // ===== mode audio =====
      if (o.audio) {
        await ensurePatched()
        const webp0 = info.kind === 'webp' ? data
          : info.kind === 'video' ? await videoToAnimatedWebp(data, o.crop)
            : await imageToWebpMode(data, o.crop)
        const stickerBuffer = await addExifToWebp(webp0, { packname, author, packId: 'com.kaguya.audiosticker', emojis: ['🔊'] })
        const animated = info.kind === 'video' || isWebpAnimated(stickerBuffer)

        // foto/stiker dikirim + reply audio dalam satu langkah
        if (isVisual(own) && qd.kind === 'audio') {
          const ab = await dl(m.quoted)
          if (!ab) throw new Error('Gagal mengunduh audio yang di-reply.')
          const audioMsg = await buildAudioMessage(sock, ab, audioExt(qd.mime), qd.seconds)
          await sendAudioSticker(sock, m.chat, stickerBuffer, animated, audioMsg)
          clearSession(key)
          return react('✅')
        }

        // video → suara diambil dari video itu sendiri
        if (info.kind === 'video') {
          try {
            const audioMsg = await buildAudioMessage(sock, data, 'mp4', Math.min(info.seconds, MAX_SECONDS))
            await sendAudioSticker(sock, m.chat, stickerBuffer, true, audioMsg)
            clearSession(key)
            return react('✅')
          } catch (e) {
            console.log('[STICKER AUDIO] video tanpa suara, buka sesi:', e.message)
          }
        }

        // foto / video tanpa suara → buka sesi tunggu audio
        clearSession(key)
        const timer = setTimeout(() => {
          if (G.sessions.has(key)) {
            G.sessions.delete(key)
            sock.sendMessage(m.chat, { text: `⏰ Sesi stiker audio berakhir (${SESSION_SECONDS} detik). Kirim ulang medianya kalau mau bikin lagi.` }, { quoted: m }).catch(() => {})
          }
        }, SESSION_SECONDS * 1000)
        timer.unref?.()
        G.sessions.set(key, { stickerBuffer, isAnimated: animated, expiresAt: Date.now() + SESSION_SECONDS * 1000, processing: false, timer })
        await react('🔊')
        return reply(
          `🔊 *Sesi stiker audio aktif* (${SESSION_SECONDS} detik)\n\n` +
          `${info.kind === 'video' ? 'Video ini tidak punya suara. ' : ''}Reply *audio MP3 / voice note* dengan *${pfx}s -a* (maks ${MAX_SECONDS} detik).\n` +
          `Batal: *${pfx}s batal*`
        )
      }

      // ===== mode biasa =====
      // reply stiker + -c / --crop -> crop stiker langsung (pinggiran kosong dibuang, jadi kotak 1:1)
      if (info.kind === 'webp') {
        if (!o.crop) throw new Error('Stiker tidak bisa dijadikan stiker lagi. Tambahkan -c / --crop untuk crop stiker, atau -a untuk stiker audio.')
        const cropped = await cropStickerWebp(data)
        if (isWebpAnimated(cropped)) await sendVideoAsSticker(sock, m.chat, cropped, m, { packname, author })
        else await sendImageAsSticker(sock, m.chat, cropped, m, { packname, author })
        return react('✅')
      }
      if (info.kind === 'video' && info.seconds > MAX_SECONDS) {
        await react('☢')
        return reply(`❌ Video terlalu panjang!\n\n> Durasi: ${info.seconds} detik\n> Maksimal: ${MAX_SECONDS} detik`)
      }

      let buffer = data
      try { buffer = await processMedia(data, info.kind === 'video', o) } catch (e) { buffer = data }

      if (info.kind === 'video') await sendVideoAsSticker(sock, m.chat, buffer, m, { packname, author })
      else await sendImageAsSticker(sock, m.chat, buffer, m, { packname, author })
      return react('✅')
    } catch (e) {
      console.error('[STICKER]', e)
      await react('❌')
      return reply(`❌ Gagal membuat stiker: ${e?.message || e}`)
    }
  }

  handler.command = ['sticker', 's', 'stiker']
  handler.help = ['s', 's -c', 's -a', 's -p', 's Nama Pack | Author']
  handler.tags = ['sticker']

  handler.native = true
  return handler
}

rbRegister('sticker/sticker', feature)

let handler = (m, ctx) => rbRun('sticker/sticker', m, ctx)

handler.command = ['sticker', 's', 'stiker']
handler.help = ['s', 's -c', 's -a', 's -p', 's Nama Pack | Author']
handler.tags = ['sticker']
handler.description = 'Stiker all-in-one: biasa, crop (-c), audio (-a), pack (-p)'
handler.example = '.s\n.s -c\n.s -c (reply stiker)\n.s -crop --audio\n.s -p\n.s Nama Pack | Author -p'

export default handler
