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

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { randomBytes } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { reactTo } from '../../lib/utils/file.js'
import { getCurrent, assertCanPost, explain } from './setch.js'
import { lookupAudioSticker, lookupAudioStickerById } from '../../lib/utils/audio-sticker-registry.js'
import { ensureAudioStickerProtoPatched } from '../../lib/core/audio-sticker-proto.js'

const feature = async ({ rbG, rbLib }) => {
  const execFileAsync = promisify(execFile)
  const MAX_DURATION = 30
  const FFMPEG_OPTS = { timeout: 120000, maxBuffer: 64 * 1024 * 1024 }

  // Patch proto (encode + decode audio sticker) ada di lib/core/audio-sticker-proto.js,
  // aktif sejak startup (sama seperti Elysia), jadi audio di stiker yang DITERIMA ikut ter-decode.
  async function ensurePatched() {
    ensureAudioStickerProtoPatched()
  }

  // ===== Helper deteksi & download =====
  function unwrapContainer(raw) {
    let cur = raw
    for (let i = 0; i < 8 && cur; i++) {
      const next =
        cur.audioStickerMessage?.message ||
        cur.ephemeralMessage?.message ||
        cur.viewOnceMessageV2?.message ||
        cur.viewOnceMessageV2Extension?.message ||
        cur.viewOnceMessage?.message ||
        cur.documentWithCaptionMessage?.message ||
        cur.editedMessage?.message
      if (!next) break
      cur = next
    }
    return cur || {}
  }

  async function downloadFromMediaObj(mediaObj, dlType) {
    if (!mediaObj || !(mediaObj.mediaKey || mediaObj.directPath || mediaObj.url)) return null
    try {
      const { downloadContentFromMessage } = await import('@whiskeysockets/baileys')
      const stream = await downloadContentFromMessage(mediaObj, dlType)
      const chunks = []
      for await (const chunk of stream) chunks.push(chunk)
      const buf = Buffer.concat(chunks)
      return buf.length ? buf : null
    } catch {
      return null
    }
  }

  // Ambil audioMessage dari semua kemungkinan struktur (port dari Elysia)
  function extractAudioFromRaw(rawMsg) {
    if (!rawMsg || typeof rawMsg !== 'object') return null
    const c = unwrapContainer(rawMsg)
    return (
      rawMsg.audioStickerMessage?.message?.stickerMessage?.audioMessage ||
      rawMsg.stickerMessage?.audioMessage ||
      c.stickerMessage?.audioMessage ||
      c.audioMessage ||
      null
    )
  }

  // m.quoted di Kaguya = isi pesan yang di-spread + { mtype, id, raw, download() }
  function detectSticker(q) {
    if (!q) return null
    const container = unwrapContainer(q.raw || {})
    const mtype = String(q.mtype || '')
    const mime = String(q.mimetype || '').toLowerCase()

    const stickerObj =
      container.stickerMessage ||
      (mtype === 'stickerMessage' || /webp/.test(mime) ? q : null)
    if (!stickerObj && !/stickerMessage|audioStickerMessage/i.test(mtype)) return null

    const audioObj =
      extractAudioFromRaw(q.raw) ||
      stickerObj?.audioMessage ||
      null

    return {
      node: q,
      stickerObj,
      audioObj,
      isAnimated: Boolean(stickerObj?.isAnimated)
    }
  }

  function detectVideo(n) {
    if (!n || typeof n.download !== 'function') return null
    const mtype = String(n.mtype || '')
    const mime = String(n.mimetype || n.msg?.mimetype || '').toLowerCase()
    const isVideo = mtype === 'videoMessage' || (mtype === 'documentMessage' && /video\//.test(mime))
    if (!isVideo) return null
    return { node: n, seconds: Number(n.seconds || n.msg?.seconds || 0) }
  }

  async function downloadSticker(info) {
    const direct = await downloadFromMediaObj(info.stickerObj, 'sticker')
    if (direct?.length) return direct
    try {
      const buf = await info.node.download()
      if (Buffer.isBuffer(buf) && buf.length) return buf
    } catch {}
    return null
  }

  function isWebpAnimated(buf) {
    if (!Buffer.isBuffer(buf) || buf.length < 22) return false
    if (buf.toString('ascii', 12, 16) === 'VP8X' && (buf[20] & 0x02) !== 0) return true
    return buf.includes(Buffer.from('ANIM'))
  }

  // ===== EXIF stiker =====
  function buildExif(packname, author) {
    const json = {
      'sticker-pack-id': 'com.kaguya.assistant.ch.audiosticker',
      'sticker-pack-name': String(packname ?? ''),
      'sticker-pack-publisher': String(author ?? ''),
      emojis: ['🔊']
    }
    const attr = Buffer.from([
      0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00,
      0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x16, 0x00, 0x00, 0x00
    ])
    const jsonBuff = Buffer.from(JSON.stringify(json), 'utf-8')
    const exif = Buffer.concat([attr, jsonBuff])
    exif.writeUIntLE(jsonBuff.length, 14, 4)
    return exif
  }

  async function addExif(webpBuffer, packname, author) {
    try {
      const webpMod = await import('node-webpmux')
      const WebpImage = webpMod.default?.Image || webpMod.Image || webpMod.default
      if (WebpImage) {
        const img = new WebpImage()
        await img.load(webpBuffer)
        img.exif = buildExif(packname, author)
        return await img.save(null)
      }
    } catch {}
    return webpBuffer
  }

  // ===== Konversi video =====
  async function videoToSquareWebp(inPath, outPath) {
    const profiles = [[12, 55], [10, 44], [8, 34], [6, 24], [5, 16]]
    let webp = null
    for (const [fps, qv] of profiles) {
      await execFileAsync('ffmpeg', [
        '-y', '-i', inPath,
        '-t', String(MAX_DURATION),
        '-vf', `fps=${fps},scale=512:512:force_original_aspect_ratio=increase,crop=512:512,setsar=1`,
        '-c:v', 'libwebp',
        '-lossless', '0',
        '-compression_level', '6',
        '-q:v', String(qv),
        '-loop', '0',
        '-preset', 'picture',
        '-an',
        outPath
      ], FFMPEG_OPTS)
      webp = await fs.readFile(outPath)
      if (webp.length <= 880 * 1024) break
    }
    return webp
  }

  async function extractOggOpus(inPath, outPath) {
    const { stderr } = await execFileAsync('ffmpeg', [
      '-y', '-i', inPath,
      '-vn', '-map', '0:a:0',
      '-t', String(MAX_DURATION),
      '-af', 'aresample=48000:async=1:first_pts=0',
      '-c:a', 'libopus',
      '-b:a', '48k',
      '-vbr', 'on',
      '-compression_level', '10',
      '-ac', '1',
      '-ar', '48000',
      '-application', 'audio',
      '-avoid_negative_ts', 'make_zero',
      '-f', 'ogg',
      outPath
    ], FFMPEG_OPTS)
    const oggBuffer = await fs.readFile(outPath)
    if (!oggBuffer || oggBuffer.length < 200) throw new Error('Video tidak memiliki jalur audio yang valid.')
    const matches = [...String(stderr || '').matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g)]
    const last = matches[matches.length - 1]
    const sec = last ? Number(last[1]) * 3600 + Number(last[2]) * 60 + Number(last[3]) : 5
    return { oggBuffer, seconds: Math.max(1, Math.min(MAX_DURATION, Math.round(sec))) }
  }

  function makeWaveform(seedBuf, len = 64) {
    const wf = Buffer.alloc(len)
    for (let i = 0; i < len; i++) {
      const b = seedBuf?.length ? seedBuf[(i * 19 + 7) % seedBuf.length] : i * 11
      wf[i] = 18 + (b % 76)
    }
    return wf
  }

  // ===== Kirim ke saluran =====
  async function sendAudioStickerToChannel(sock, target, stickerBuffer, isAnimated, audioData, { clampDuration = false } = {}) {
    await ensurePatched()
    const { prepareWAMessageMedia, generateMessageIDV2, proto } = await import('@whiskeysockets/baileys')

    const [{ audioMessage }, prepared] = await Promise.all([
      prepareWAMessageMedia(
        { audio: audioData.oggBuffer, mimetype: 'audio/ogg; codecs=opus', ptt: true },
        { upload: sock.waUploadToServer, jid: '@newsletter' }
      ),
      prepareWAMessageMedia(
        { sticker: stickerBuffer, isAnimated: Boolean(isAnimated) },
        { upload: sock.waUploadToServer, jid: '@newsletter' }
      )
    ])

    const rawSec = Math.max(1, Math.round(audioData.seconds || 5))
    audioMessage.seconds = clampDuration ? Math.min(MAX_DURATION, rawSec) : rawSec
    audioMessage.ptt = true
    audioMessage.mimetype = 'audio/ogg; codecs=opus'
    if (!audioMessage.waveform?.length) audioMessage.waveform = makeWaveform(audioData.oggBuffer)

    prepared.stickerMessage.isAnimated = Boolean(isAnimated)
    prepared.stickerMessage.audioMessage = audioMessage

    const payload = {
      __proto__: prepared,
      audioStickerMessage: { message: prepared },
      messageContextInfo: { messageSecret: randomBytes(32) }
    }

    // relayMessage dulu (menjaga struktur FutureProofMessage 1074 + field 210);
    // kalau gagal, kirim plaintext node lewat sock.query seperti upch.js.
    try {
      await sock.relayMessage(target, payload, {})
    } catch {
      const encoded = proto.Message.encode(proto.Message.fromObject(payload)).finish()
      await sock.query({
        tag: 'message',
        attrs: { to: target, id: generateMessageIDV2(sock.user?.id), type: 'media' },
        content: [
          { tag: 'meta', attrs: { contenttype: 'sticker' } },
          { tag: 'plaintext', attrs: { mediatype: 'sticker' }, content: encoded }
        ]
      })
    }
  }

  // ===== Handler =====
  let handler = async (m, { sock, text, prefix, command, reply }) => {
    const p = prefix || '.'
    const cmd = command || 'upchsaudio'

    // Tujuan: ID di argumen > saluran dari .setch > global.idch
    const explicitCh = String(text || '').match(/(\d{8,25}@newsletter)/i)?.[1] || ''
    const cur = getCurrent()
    const target = explicitCh || cur?.id || global.idch || ''

    if (!target || !target.endsWith('@newsletter')) {
      return reply(`❌ ID saluran tujuan belum diatur!\n> Pakai \`${p}setch <link saluran>\` atau \`${p}${cmd} <id@newsletter>\``)
    }

    if (!explicitCh && cur?.id === target) {
      try { assertCanPost(cur) } catch (err) { return reply(`❌ ${explain(err)}`) }
    }

    const stickerInfo = detectSticker(m.quoted)
    const videoInfo = stickerInfo ? null : (detectVideo(m.quoted) || detectVideo(m))

    if (!stickerInfo && !videoInfo) {
      return reply(
        `📢 *UP AUDIO STICKER KE SALURAN*\n\n` +
        `• *Reply Audio Sticker* (buatan siapa pun) → langsung kirim ke saluran tanpa batas durasi\n` +
        `• *Reply / kirim video* (maks ${MAX_DURATION} detik) → otomatis crop 1:1 + audio\n\n` +
        `*Contoh:*\n> \`${p}${cmd}\`\n> \`${p}${cmd} 120363xxxxxxxxxxxxxx@newsletter\``
      )
    }

    await reactTo(sock, m, '🕕')

    // MODE 1: reply audio sticker
    if (stickerInfo) {
      try {
        const stickerBuf = await downloadSticker(stickerInfo)
        if (!stickerBuf?.length) throw new Error('Gagal mengunduh stiker yang di-reply.')

        // Audio dibaca langsung dari stiker yang di-reply (patch decode aktif sejak startup).
        // Fallback: registry audio sticker buatan bot ini (kunci fileSha256, aman walau di-forward).
        // Tidak pernah dikirim sebagai stiker biasa: kalau audio tidak ada, proses dibatalkan.
        const audioObj = stickerInfo.audioObj || lookupAudioStickerById(stickerInfo.node?.id) || lookupAudioSticker(stickerInfo.stickerObj)
        const audioBuf = audioObj ? await downloadFromMediaObj(audioObj, 'audio') : null
        if (!audioBuf?.length) {
          console.log('[UPCHSAUDIO] audio tidak ditemukan.',
            'mtype =', stickerInfo.node?.mtype,
            '| proto =', globalThis.__audioStickerProtoStatus?.(), '| registry =', audioObj ? 'ada (download gagal/kedaluwarsa)' : 'tidak ada',
            '| key stiker =', Object.keys(stickerInfo.stickerObj || {}).slice(0, 12).join(','))
          await reactTo(sock, m, '❌')
          return reply(
            `❌ Audio stiker ini tidak ditemukan.\n` +
            `> Pastikan yang di-reply benar-benar *audio sticker* (stiker yang ada suaranya), bukan stiker biasa.\n` +
            `> Alternatif: reply *videonya langsung* dengan \`${p}${cmd}\`.`
          )
        }

        const isAnim = stickerInfo.isAnimated || isWebpAnimated(stickerBuf)
        await sendAudioStickerToChannel(sock, target, stickerBuf, isAnim, {
          oggBuffer: audioBuf,
          seconds: Number(audioObj?.seconds || 5)
        }, { clampDuration: false })

        await reactTo(sock, m, '✅')
        return reply(`✅ Audio Sticker berhasil diupload ke saluran!\n> Tujuan: \`${target}\``)
      } catch (err) {
        console.error('[UPCHSAUDIO:sticker]', err)
        await reactTo(sock, m, '❌')
        return reply(`❌ Gagal upload Audio Sticker ke saluran:\n> _${explain(err)}_`)
      }
    }

    // MODE 2: video → audio sticker 1:1
    if (videoInfo.seconds > MAX_DURATION + 0.5) {
      await reactTo(sock, m, '❌')
      return reply(`❌ Durasi video maksimal *${MAX_DURATION} detik*!`)
    }

    const tmpId = randomBytes(6).toString('hex')
    const inPath = path.join(os.tmpdir(), `upch_as_${tmpId}.mp4`)
    const webpPath = path.join(os.tmpdir(), `upch_as_${tmpId}.webp`)
    const oggPath = path.join(os.tmpdir(), `upch_as_${tmpId}.ogg`)

    try {
      const buf = await videoInfo.node.download()
      if (!Buffer.isBuffer(buf) || !buf.length) throw new Error('Gagal mengunduh video.')
      await fs.writeFile(inPath, buf)

      const [rawWebp, audioRes] = await Promise.all([
        videoToSquareWebp(inPath, webpPath),
        extractOggOpus(inPath, oggPath)
      ])

      const packname = global.stickerPack?.packname || global.namebot || 'Kaguya Bot'
      const author = global.stickerPack?.author || global.ownername || 'Kaguya'
      const stickerBuffer = await addExif(rawWebp, packname, author)

      await sendAudioStickerToChannel(sock, target, stickerBuffer, true, audioRes, { clampDuration: true })
      await reactTo(sock, m, '✅')
      return reply(`✅ Audio Sticker dari video berhasil diupload ke saluran!\n> Tujuan: \`${target}\``)
    } catch (err) {
      console.error('[UPCHSAUDIO:video]', err)
      await reactTo(sock, m, '❌')
      const msg = /ffmpeg/i.test(err.message) && /ENOENT|not found/i.test(err.message)
        ? 'FFmpeg belum terpasang di server.'
        : explain(err)
      return reply(`❌ Gagal upload Audio Sticker ke saluran:\n> _${msg}_`)
    } finally {
      for (const f of [inPath, webpPath, oggPath]) await fs.unlink(f).catch(() => {})
    }
  }

  handler.command = ['upchsaudio', 'upstikeraudio', 'upsaudio', 'upstickeraudio']
  handler.help = ['upchsaudio [id@newsletter] (reply audio sticker / video)']
  handler.tags = ['channel']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister('channel/upchsaudio', feature)

let handler = (m, ctx) => rbRun('channel/upchsaudio', m, ctx)

handler.command = ['upchsaudio', 'upstikeraudio', 'upsaudio', 'upstickeraudio']
handler.help = ['upchsaudio [id@newsletter] (reply audio sticker / video)']
handler.tags = ['channel']
handler.owner = true

export default handler
