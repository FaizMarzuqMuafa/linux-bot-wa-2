// cr: haimiya md saca
// owner/upaudioch — Upload audio ke saluran (channel) WhatsApp (Adaptasi & Fix Audio Playback SC Xeryuu)
'use strict'

const os = require('os')
const path = require('path')
const fs = require('fs/promises')
const { execFile } = require('child_process')
const { promisify } = require('util')
const {
  downloadMediaMessage,
  downloadContentFromMessage,
  getUrlFromDirectPath,
  getContentType,
  prepareWAMessageMedia,
  generateMessageIDV2,
  generateMessageID
} = require('@whiskeysockets/baileys')
const ch = require('../../lib/channels')

const runExecFile = promisify(execFile)

const MAX_AUDIO_BYTES = 30 * 1024 * 1024 // 30 MB
const FFMPEG_TIMEOUT_MS = 180000 // 3 menit (aman untuk audio panjang)

let cachedFfmpegBin = null
function getFfmpegBins() {
  if (cachedFfmpegBin) return [cachedFfmpegBin]
  const bins = ['ffmpeg']
  try {
    const installer = require('@ffmpeg-installer/ffmpeg')
    if (installer?.path && !bins.includes(installer.path)) {
      bins.push(installer.path)
    }
  } catch {}
  return bins
}

async function execFfmpeg(args) {
  let lastErr = null
  for (const bin of getFfmpegBins()) {
    try {
      const res = await runExecFile(bin, ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
        timeout: FFMPEG_TIMEOUT_MS,
        maxBuffer: 25 * 1024 * 1024
      })
      cachedFfmpegBin = bin
      return res
    } catch (err) {
      lastErr = err
      if (err.code === 'ENOENT') continue
      const detail = String(err.stderr || err.message || err).split('\n').filter(Boolean).slice(-2).join(' | ')
      throw new Error(`Konversi FFmpeg gagal: ${detail}`)
    }
  }
  if (lastErr?.code === 'ENOENT') {
    throw new Error('FFmpeg tidak ditemukan di server. Pastikan ffmpeg atau @ffmpeg-installer/ffmpeg tersedia.')
  }
  throw new Error(`Konversi FFmpeg gagal: ${lastErr?.message || lastErr}`)
}

async function execFfmpegBuffer(args) {
  let lastErr = null
  for (const bin of getFfmpegBins()) {
    try {
      const { stdout } = await runExecFile(bin, ['-hide_banner', '-loglevel', 'error', ...args], {
        timeout: FFMPEG_TIMEOUT_MS,
        encoding: 'buffer',
        maxBuffer: 64 * 1024 * 1024
      })
      cachedFfmpegBin = bin
      return Buffer.isBuffer(stdout) ? stdout : Buffer.from(stdout || '')
    } catch (err) {
      lastErr = err
      if (err.code === 'ENOENT') continue
      throw err
    }
  }
  throw lastErr || new Error('FFmpeg tidak tersedia')
}

async function probeAudioMeta(filePath) {
  try {
    const { stdout } = await runExecFile(
      'ffprobe',
      ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,channels,sample_rate:format=duration,format_name', '-of', 'json', filePath],
      { timeout: 30000, maxBuffer: 2 * 1024 * 1024 }
    )
    const parsed = JSON.parse(String(stdout || '{}'))
    const stream = Array.isArray(parsed.streams) ? parsed.streams[0] : null
    const duration = parseFloat(parsed.format?.duration)
    return {
      hasAudioStream: Boolean(stream),
      codec: stream?.codec_name || '',
      channels: Number(stream?.channels || 0),
      sampleRate: Number(stream?.sample_rate || 0),
      formatName: parsed.format?.format_name || '',
      duration: Number.isFinite(duration) && duration > 0 ? duration : 0
    }
  } catch {
    return null
  }
}

function detectAudioFormat(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return 'unknown'
  const head4 = buf.subarray(0, 4).toString('ascii')
  if (head4 === 'OggS') {
    return buf.subarray(0, 128).includes(Buffer.from('OpusHead')) ? 'ogg-opus' : 'ogg'
  }
  if (head4.startsWith('ID3') || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) return 'mp3'
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') return 'mp4-m4a'
  if (head4 === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WAVE') return 'wav'
  if (head4 === 'fLaC') return 'flac'
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'webm'
  return 'unknown'
}

function isValidOggOpusBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 64) return false
  if (buf.subarray(0, 4).toString('ascii') !== 'OggS') return false
  return buf.subarray(0, 256).includes(Buffer.from('OpusHead'))
}

async function generateWaveformFromFile(audioFilePath) {
  const bars = 64
  try {
    // Decode ke PCM 16-bit signed mono 8kHz untuk menghitung 64 batang amplitudo waveform
    const pcm = await execFfmpegBuffer([
      '-i', audioFilePath,
      '-vn',
      '-ac', '1',
      '-ar', '8000',
      '-f', 's16le',
      'pipe:1'
    ])
    const totalSamples = Math.floor(pcm.length / 2)
    if (totalSamples < bars) {
      return new Uint8Array(bars).fill(25)
    }
    const blockSize = Math.floor(totalSamples / bars)
    const rawBars = new Array(bars).fill(0)
    let maxVal = 0
    for (let i = 0; i < bars; i++) {
      const start = i * blockSize
      let sum = 0
      const step = Math.max(1, Math.floor(blockSize / 256))
      let count = 0
      for (let j = 0; j < blockSize; j += step) {
        const sample = pcm.readInt16LE((start + j) * 2)
        sum += Math.abs(sample)
        count++
      }
      const avg = count > 0 ? sum / count : 0
      rawBars[i] = avg
      if (avg > maxVal) maxVal = avg
    }
    const waveform = new Uint8Array(bars)
    for (let i = 0; i < bars; i++) {
      waveform[i] = maxVal > 0 ? Math.min(100, Math.max(1, Math.round((rawBars[i] / maxVal) * 100))) : 15
    }
    return waveform
  } catch {
    return new Uint8Array(bars).fill(30)
  }
}

/**
 * Mengonversi buffer audio sumber (MP3, M4A, WAV, OGG, voice note forwarded, dll.)
 * menjadi OGG/Opus mono 48kHz yang 100% kompatibel dengan pemutar PTT WhatsApp Channel.
 */
async function convertToChannelOpus(rawBuffer, fallbackSeconds = 0) {
  if (!Buffer.isBuffer(rawBuffer) || rawBuffer.length === 0) {
    throw new Error('Buffer audio kosong atau tidak valid.')
  }
  if (rawBuffer.length > MAX_AUDIO_BYTES) {
    throw new Error(`Ukuran audio terlalu besar (${(rawBuffer.length / 1024 / 1024).toFixed(1)} MB, maks 30 MB).`)
  }

  const detectedFormat = detectAudioFormat(rawBuffer)
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'Xeryuu-upaudioch-'))
  const extMap = {
    'ogg-opus': 'ogg',
    ogg: 'ogg',
    mp3: 'mp3',
    'mp4-m4a': 'm4a',
    wav: 'wav',
    flac: 'flac',
    webm: 'webm',
    unknown: 'audio'
  }
  const inputPath = path.join(tmpDir, `input.${extMap[detectedFormat] || 'audio'}`)
  const outputPath = path.join(tmpDir, 'output.ogg')

  try {
    await fs.writeFile(inputPath, rawBuffer)

    // Encode ulang ke OGG/Opus mono 48kHz standar Voice Note WhatsApp
    // agar container, header OggS/OpusHead, dan timestamp selalu bersih & valid
    await execFfmpeg([
      '-i', inputPath,
      '-vn',
      '-map', '0:a:0',
      '-c:a', 'libopus',
      '-b:a', '64k',
      '-vbr', 'on',
      '-compression_level', '10',
      '-frame_duration', '20',
      '-application', 'voip',
      '-ac', '1',
      '-ar', '48000',
      '-avoid_negative_ts', 'make_zero',
      '-f', 'ogg',
      outputPath
    ])

    const opusBuffer = await fs.readFile(outputPath)
    if (!isValidOggOpusBuffer(opusBuffer)) {
      throw new Error('Hasil konversi OGG/Opus tidak valid atau corrupt.')
    }

    const outMeta = await probeAudioMeta(outputPath)
    if (outMeta && !outMeta.hasAudioStream) {
      throw new Error('Stream audio tidak ditemukan pada hasil konversi.')
    }

    const rawSeconds = outMeta?.duration || Number(fallbackSeconds) || 1
    const seconds = Math.max(1, Math.round(rawSeconds))
    const waveform = await generateWaveformFromFile(outputPath)

    return {
      buffer: opusBuffer,
      mimetype: 'audio/ogg; codecs=opus',
      seconds,
      waveform,
      sourceFormat: detectedFormat,
      codec: outMeta?.codec || 'opus',
      sizeBytes: opusBuffer.length
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
  }
}

function toBuffer(value) {
  if (!value) return null
  if (Buffer.isBuffer(value)) return value
  if (value instanceof Uint8Array) return Buffer.from(value)
  if (ArrayBuffer.isView(value)) return Buffer.from(value.buffer, value.byteOffset, value.byteLength)
  if (value instanceof ArrayBuffer) return Buffer.from(value)
  if (typeof value === 'object') {
    if (value.type === 'Buffer' && Array.isArray(value.data)) return Buffer.from(value.data)
    const keys = Object.keys(value)
    if (keys.length > 0 && keys.every(k => /^\d+$/.test(k))) {
      const arr = new Uint8Array(keys.length)
      for (let i = 0; i < keys.length; i++) arr[i] = value[i]
      return Buffer.from(arr)
    }
  }
  if (typeof value === 'string' && value.trim()) {
    try { return Buffer.from(value.trim(), 'base64') } catch {}
  }
  return null
}

function normalizeAudioNode(node) {
  const cloned = { ...node }
  for (const field of ['mediaKey', 'fileSha256', 'fileEncSha256']) {
    if (cloned[field]) {
      const buf = toBuffer(cloned[field])
      if (buf) cloned[field] = buf
    }
  }
  if (!cloned.url && typeof cloned.directPath === 'string' && cloned.directPath.trim()) {
    cloned.url = typeof getUrlFromDirectPath === 'function'
      ? getUrlFromDirectPath(cloned.directPath)
      : `https://mmg.whatsapp.net${cloned.directPath.startsWith('/') ? '' : '/'}${cloned.directPath}`
  }
  return cloned
}

function unwrapMessage(message) {
  let cur = message || {}
  for (let i = 0; i < 8; i++) {
    const next = cur.ephemeralMessage?.message ||
      cur.viewOnceMessage?.message ||
      cur.viewOnceMessageV2?.message ||
      cur.viewOnceMessageV2Extension?.message ||
      cur.documentWithCaptionMessage?.message ||
      cur.deviceSentMessage?.message ||
      cur.editedMessage?.message
    if (!next) break
    cur = next
  }
  return cur
}

function extractAudioTarget(m) {
  const own = unwrapMessage(m?.message)
  const ownType = own ? getContentType(own) : null
  const ctxInfo = own?.[ownType]?.contextInfo || m?.msg?.contextInfo

  if (ctxInfo?.quotedMessage) {
    const q = unwrapMessage(ctxInfo.quotedMessage)
    const isDocAudio = Boolean(
      q.documentMessage &&
      (/^audio\//i.test(q.documentMessage.mimetype || '') || /\.(mp3|ogg|opus|m4a|wav|aac|flac|webm)$/i.test(q.documentMessage.fileName || ''))
    )
    const audioNode = q.audioMessage || (isDocAudio ? q.documentMessage : null)
    if (audioNode) {
      const nodeKey = q.audioMessage ? 'audioMessage' : 'documentMessage'
      const normalizedNode = normalizeAudioNode(audioNode)
      return {
        mime: normalizedNode.mimetype || 'audio/mpeg',
        seconds: Number(normalizedNode.seconds || 0),
        nodeKey,
        node: normalizedNode,
        quotedObj: m?.quoted || null,
        waMessage: {
          key: {
            remoteJid: m.chat,
            id: ctxInfo.stanzaId,
            participant: ctxInfo.participant,
            fromMe: false
          },
          message: { [nodeKey]: normalizedNode }
        }
      }
    }
  }

  // Fallback jika m.quoted sudah dibentuk oleh smsg Xeryuu
  if (m?.quoted) {
    const qMime = m.quoted.mimetype || m.quoted.msg?.mimetype || ''
    const qFile = m.quoted.fileName || m.quoted.msg?.fileName || ''
    const isAudioType = m.quoted.mtype === 'audioMessage' ||
      /^audio\//i.test(qMime) ||
      /\.(mp3|ogg|opus|m4a|wav|aac|flac|webm)$/i.test(qFile)
    if (isAudioType) {
      const nodeKey = m.quoted.mtype === 'documentMessage' ? 'documentMessage' : 'audioMessage'
      const normalizedNode = normalizeAudioNode(m.quoted.msg || m.quoted)
      return {
        mime: qMime || 'audio/mpeg',
        seconds: Number(normalizedNode.seconds || 0),
        nodeKey,
        node: normalizedNode,
        quotedObj: m.quoted,
        waMessage: {
          key: m.quoted.key || { remoteJid: m.chat, fromMe: false },
          message: { [nodeKey]: normalizedNode }
        }
      }
    }
  }

  return null
}

async function downloadAudioBuffer(sock, target) {
  if (target.quotedObj && typeof target.quotedObj.download === 'function') {
    try {
      const buf = await target.quotedObj.download()
      if (Buffer.isBuffer(buf) && buf.length > 0) return buf
    } catch {}
  }

  let primaryErr = null
  try {
    const buf = await downloadMediaMessage(
      target.waMessage,
      'buffer',
      {},
      {
        logger: sock?.logger,
        reuploadRequest: typeof sock?.updateMediaMessage === 'function'
          ? sock.updateMediaMessage.bind(sock)
          : undefined
      }
    )
    if (Buffer.isBuffer(buf) && buf.length > 0) return buf
    primaryErr = new Error('Hasil downloadMediaMessage kosong.')
  } catch (err) {
    primaryErr = err
  }

  try {
    const mediaType = target.nodeKey === 'documentMessage' ? 'document' : 'audio'
    const stream = await downloadContentFromMessage(target.node, mediaType)
    const chunks = []
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
    }
    const buf = Buffer.concat(chunks)
    if (buf.length > 0) return buf
  } catch {}

  throw primaryErr || new Error('Gagal download audio (buffer kosong).')
}

async function resolveChannelTarget(sock, rawText, config) {
  const input = String(rawText || '').trim()
  const match = input.match(/^(\S+)\s*([\s\S]*)$/)
  if (match && ch.parseRef(match[1])) {
    const ref = ch.parseRef(match[1])
    if (ref.type === 'jid') {
      return { channelId: ref.jid, labelText: match[2].trim() }
    }
    const md = await ch.metadata(sock, ref)
    return { channelId: md.id, labelText: match[2].trim() }
  }

  const defaultId = (typeof global.channel === 'string' && global.channel.trim()) ||
    config?.newsletterId ||
    ch.getCurrent()?.id ||
    ''

  return { channelId: defaultId, labelText: input }
}

async function sendAudioToChannel(client, channelId, converted) {
  const canUseDirectNewsletterRelay = (
    typeof client?.waUploadToServer === 'function' &&
    typeof client?.relayMessage === 'function' &&
    typeof prepareWAMessageMedia === 'function'
  )

  if (canUseDirectNewsletterRelay) {
    let mediaHandle = null
    const mediaMsg = await prepareWAMessageMedia(
      {
        audio: converted.buffer,
        mimetype: converted.mimetype,
        ptt: true,
        seconds: converted.seconds
      },
      {
        newsletter: true,
        logger: client.logger,
        upload: async (readStream, opts) => {
          const up = await client.waUploadToServer(readStream, { ...opts, newsletter: true })
          mediaHandle = up?.handle || null
          return up
        }
      }
    )

    if (!mediaMsg?.audioMessage) {
      throw new Error('Gagal menyiapkan payload AudioMessage untuk WhatsApp Channel.')
    }

    // Tetapkan ulang metadata PTT valid setelah prepareWAMessageMedia
    // (mencegah waveform tertimpa undefined akibat getAudioWaveform tanpa audio-decode)
    mediaMsg.audioMessage.mimetype = converted.mimetype
    mediaMsg.audioMessage.ptt = true
    mediaMsg.audioMessage.seconds = converted.seconds
    mediaMsg.audioMessage.waveform = converted.waveform

    const messageId = typeof generateMessageIDV2 === 'function'
      ? generateMessageIDV2(client.user?.id)
      : generateMessageID()

    const additionalAttributes = mediaHandle ? { media_id: mediaHandle } : {}
    await client.relayMessage(channelId, mediaMsg, {
      messageId,
      additionalAttributes
    })
    return mediaMsg
  }

  return await client.sendMessage(channelId, {
    audio: converted.buffer,
    mimetype: converted.mimetype,
    ptt: true,
    seconds: converted.seconds,
    waveform: converted.waveform
  })
}

module.exports = {
  name: 'upaudioch',
  command: ['upaudioch', 'tovnsaluran', 'uploadaudioch', 'upaudiosaluran'],
  category: 'owner',
  desc: 'Upload audio ke saluran (channel) WhatsApp dalam format OGG/Opus valid',
  usage: '(reply audio) [link/id saluran] <teks>',
  owner: true,
  run: async ({ sock, conn, msg, m: ctxM, text, args, prefix, command, config, reply, react }) => {
    const client = sock || conn
    const m = ctxM || msg
    const p = prefix || '.'
    const cmd = command || 'upaudioch'
    const sendReply = (t) => (typeof reply === 'function' ? reply(t) : m.reply(t))
    const sendReact = (e) => {
      try {
        if (typeof react === 'function') return react(e)
        if (typeof m?.react === 'function') return m.react(e)
      } catch {}
    }

    const hasQuoted = Boolean(m?.quoted || m?.msg?.contextInfo?.quotedMessage)
    if (!hasQuoted) {
      return sendReply(
        `💕 *ᴜᴘʟᴏᴀᴅ ᴀᴜᴅɪᴏ ᴛᴏ ᴄʜᴀɴɴᴇʟ* 💕\n\n` +
        `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
        `┃ ✦ *Cara Pakai*\n` +
        `┃\n` +
        `┃   Reply audio dengan perintah\n` +
        `┃   ${p}${cmd} <teks>\n` +
        `┃   atau: ${p}${cmd} <link/id saluran> <teks>\n` +
        `┃\n` +
        `┃ ✦ *Contoh*\n` +
        `┃\n` +
        `┃   ${p}${cmd} Info terbaru!\n` +
        `┃\n` +
        `┃ 💗 *Xeryuu:* Mau upload audio ke channel apa darling~?\n` +
        `╰━━━━━━━━━━━━━━━━━━━━━⬣`
      )
    }

    const audioTarget = extractAudioTarget(m)
    if (!audioTarget) {
      return sendReply(`❌ *ᴇʀʀᴏʀ*\n\n> Reply audio/voice note yang mau diupload darling~ 🥺`)
    }

    const rawText = String(text || (Array.isArray(args) ? args.join(' ') : '') || '').trim()

    let CHANNEL_ID = ''
    let captionText = ''
    try {
      const resolved = await resolveChannelTarget(client, rawText, config)
      CHANNEL_ID = resolved.channelId
      captionText = resolved.labelText || 'Audio dari Owner'
    } catch (err) {
      return sendReply(`❌ *ᴇʀʀᴏʀ*\n\n> ${ch.explain(err)}`)
    }

    if (!CHANNEL_ID || !CHANNEL_ID.endsWith('@newsletter')) {
      return sendReply(
        `❌ *ᴇʀʀᴏʀ*\n\n` +
        `> ID Saluran tidak ditemukan atau tidak valid!\n` +
        `> Atur \`global.channel\` di settings.js, \`newsletterId\` di database/config.json, jalankan \`.setch <link>\`, atau sertakan link saluran di perintah.`
      )
    }

    sendReact('💕')
    await sendReply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Xeryuu:* Lagi mengonversi & upload audio ke channel darling~ tunggu sebentar yaa 🎵`)

    try {
      // 1. Download buffer audio secara utuh
      const rawAudioBuffer = await downloadAudioBuffer(client, audioTarget)
      if (!Buffer.isBuffer(rawAudioBuffer) || rawAudioBuffer.length === 0) {
        throw new Error('Gagal download audio (buffer kosong).')
      }

      // 2. Konversi & validasi penuh ke OGG/Opus mono 48kHz sebelum dikirim
      const converted = await convertToChannelOpus(rawAudioBuffer, audioTarget.seconds)

      // 3. Kirim ke WhatsApp Channel menggunakan payload PTT OGG/Opus yang bersih & valid
      await sendAudioToChannel(client, CHANNEL_ID, converted)

      sendReact('✅')

      return await sendReply(
        `✅ *ᴜᴘʟᴏᴀᴅ sᴜᴄᴄᴇss*\n\n` +
        `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
        `┃ 🎵 *ᴀᴜᴅɪᴏ*: Berhasil dikirim (OGG/Opus ${converted.seconds}s)\n` +
        `┃ 📢 *ᴄʜᴀɴɴᴇʟ*: ${CHANNEL_ID}\n` +
        `┃ 📝 *ᴘᴇꜱᴀɴ*: ${captionText}\n` +
        `┃\n` +
        `┃ 💗 *Xeryuu:* Audio sudah terkirim darling~ 🎤\n` +
        `╰━━━━━━━━━━━━━━━━━━━━━⬣`
      )
    } catch (err) {
      console.error('[UpAudioCh] Error:', err)
      sendReact('💔')
      return await sendReply(
        `💔 *ᴇʀʀᴏʀ*\n\n` +
        `> ${err?.message || err}\n\n` +
        `> Coba lagi ya darling~ 🥺`
      )
    }
  },
  _internal: {
    detectAudioFormat,
    isValidOggOpusBuffer,
    generateWaveformFromFile,
    convertToChannelOpus,
    extractAudioTarget,
    downloadAudioBuffer,
    resolveChannelTarget,
    normalizeAudioNode,
    sendAudioToChannel
  }
}
