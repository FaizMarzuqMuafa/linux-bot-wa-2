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
import axios from 'axios'
import FormData from 'form-data'
import { config, uploadToCatboxFile, sendImageAsSticker, sendVideoAsSticker, ffmpegBin } from '../../lib/core/plugin-engine.js'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { randomBytes } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { pickImage, uploadFile, reactTo } from '../../lib/utils/file.js'

const execFileAsync = promisify(execFile)

const feature = async ({ rbG, rbLib }) => {
  async function uploadUguu(buffer, ext) {
    const form = new FormData()
    form.append('files[]', buffer, { filename: `meme.${ext}` })
    const res = await axios.post('https://uguu.se/upload.php', form, { headers: form.getHeaders(), timeout: 30000 })
    return res.data?.files?.[0]?.url
  }

  async function isDirectImage(url) {
    try {
      const r = await axios.get(url, { responseType: 'stream', timeout: 15000, validateStatus: () => true })
      r.data.destroy()
      return r.status === 200 && /^image\//i.test(String(r.headers['content-type'] || ''))
    } catch {
      return false
    }
  }

  async function uploadForMeme(buffer, mime) {
    const ext = /png/.test(mime) ? 'png' : 'jpg'
    const hosts = [
      () => uploadToCatboxFile(buffer, `meme.${ext}`),
      () => uploadUguu(buffer, ext),
      () => uploadFile(buffer)
    ]
    for (const up of hosts) {
      try {
        const url = await up()
        if (url && await isDirectImage(url)) return url
      } catch {}
    }
    return null
  }


  const formatMemegenText = (str) => {
    if (!str || !str.trim()) return '_'
    return str.trim()
      .replace(/_/g, '__')
      .replace(/-/g, '--')
      .replace(/ /g, '_')
      .replace(/\?/g, '~q')
      .replace(/%/g, '~p')
      .replace(/#/g, '~h')
      .replace(/\//g, '~s')
      .replace(/\\/g, '~b')
      .replace(/"/g, "''")
      .replace(/&/g, '~a')
  }

  // ---------- smeme dari VIDEO / GIF ----------
  // Teks digambar lokal (font Inter Bold bawaan script) sebagai overlay transparan, lalu ditempel ke video
  // dengan ffmpeg. Video dipotong kotak 1:1 dari tengah, maks MEME_VIDEO_SEC detik, jadi stiker animasi.
  const MEME_VIDEO_SEC = 10
  const MEME_VIDEO_MAX_SOURCE = 120 // video sumber lebih dari ini ditolak (hemat unduhan)
  let memeFamily = null

  async function memeCanvasLib() {
    const lib = await import('@napi-rs/canvas')
    if (!memeFamily) {
      memeFamily = 'sans-serif'
      try {
        const fontPath = path.join(process.cwd(), 'lib', 'assets', 'fonts', 'Inter-Bold.ttf')
        if (fs.existsSync(fontPath) && lib.GlobalFonts.registerFromPath(fontPath, 'KaguyaMemeBold') !== false) {
          memeFamily = 'KaguyaMemeBold'
        }
      } catch {}
    }
    return lib
  }

  async function drawMemeOverlay(atas, bawah) {
    const { createCanvas } = await memeCanvasLib()
    const S = 512
    const canvas = createCanvas(S, S)
    const ctx = canvas.getContext('2d')
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.lineJoin = 'round'

    const wrap = (text, maxW) => {
      const lines = []
      let cur = ''
      for (const w of text.split(/\s+/)) {
        const test = cur ? `${cur} ${w}` : w
        if (cur && ctx.measureText(test).width > maxW) { lines.push(cur); cur = w } else cur = test
      }
      if (cur) lines.push(cur)
      return lines
    }

    const block = (raw, pos) => {
      const text = String(raw || '').trim().toUpperCase()
      if (!text) return
      const maxW = S - 36
      let size = 64
      let lines = []
      for (; size >= 22; size -= 2) {
        ctx.font = `bold ${size}px "${memeFamily}"`
        lines = wrap(text, maxW)
        if (lines.length <= 3 && lines.every((l) => ctx.measureText(l).width <= maxW)) break
      }
      const lineH = size * 1.12
      ctx.lineWidth = Math.max(4, size / 7)
      ctx.strokeStyle = '#000'
      ctx.fillStyle = '#fff'
      const startY = pos === 'top' ? 14 + size : S - 18 - (lines.length - 1) * lineH
      lines.forEach((l, i) => {
        const y = startY + i * lineH
        ctx.strokeText(l, S / 2, y)
        ctx.fillText(l, S / 2, y)
      })
    }

    block(atas, 'top')
    block(bawah, 'bottom')
    return canvas.toBuffer('image/png')
  }

  async function memeVideoToWebp(videoBuf, atas, bawah) {
    const id = randomBytes(6).toString('hex')
    const inPath = path.join(os.tmpdir(), `smeme_in_${id}.mp4`)
    const pngPath = path.join(os.tmpdir(), `smeme_txt_${id}.png`)
    const outPath = path.join(os.tmpdir(), `smeme_out_${id}.webp`)
    try {
      fs.writeFileSync(inPath, videoBuf)
      fs.writeFileSync(pngPath, await drawMemeOverlay(atas, bawah))
      let webp = null
      for (const [fps, qv] of [[12, 50], [10, 38], [8, 28], [6, 20]]) {
        await execFileAsync(ffmpegBin, [
          '-y', '-i', inPath, '-i', pngPath, '-t', String(MEME_VIDEO_SEC),
          '-filter_complex',
          `[0:v]fps=${fps},crop='min(iw,ih)':'min(iw,ih)',scale=512:512,setsar=1,format=rgba[v];[v][1:v]overlay=0:0`,
          '-c:v', 'libwebp', '-lossless', '0', '-compression_level', '6',
          '-q:v', String(qv), '-loop', '0', '-preset', 'picture', '-an', '-vsync', '0', outPath
        ])
        webp = fs.readFileSync(outPath)
        if (webp.length <= 880 * 1024) break
      }
      return webp
    } finally {
      for (const f of [inPath, pngPath, outPath]) { try { fs.unlinkSync(f) } catch {} }
    }
  }

  let handler = async (m, { sock, text, reply, prefix, usedPrefix, command }) => {
    const p = usedPrefix ?? prefix ?? '.'
    let image = pickImage(m)
    let fromSticker = false

    // video / gif (reply atau kirim dengan caption command)
    const pickVideo = () => {
      if (m.mtype === 'videoMessage' && m.download) return { download: m.download, seconds: Number(m.msg?.seconds || 0) }
      const q = m.quoted
      if (q?.mtype === 'videoMessage' && q.download) return { download: q.download, seconds: Number(q.seconds || q.msg?.seconds || 0) }
      return null
    }
    const video = image ? null : pickVideo()

    // bisa juga langsung dari stiker (reply stiker / kirim stiker dengan caption command)
    if (!image && !video) {
      const isStk = (x) => x && /sticker/i.test(String(x.mtype || '')) && typeof x.download === 'function'
      const src = isStk(m.quoted) ? m.quoted : isStk(m) ? m : null
      if (src) {
        image = { mime: 'image/png', download: src.download }
        fromSticker = true
      }
    }

    if (!image && !video) {
      return reply(`😂 *STICKER MEME*\n\nMembuat sticker meme dari gambar, stiker, atau video/gif.\n\n*COMMAND:*\n- \`${p}smeme\` — Sticker meme.\n- \`${p}stikermeme\` — Alternatif smeme.\n\n*PENGGUNAAN:*\nReply/kirim media dengan \`${p}${command || 'smeme'} teks atas|teks bawah\`\n\nGambar & video dipotong 1:1 dari tengah. Video diambil ${MEME_VIDEO_SEC} detik pertama. Stiker animasi: frame pertama saja.`)
    }

    const [atas, bawah] = text ? String(text).split('|') : ['', '']

    await reactTo(sock, m, '⏳')
    await reply(global.mess?.wait || 'Tunggu sebentar ya...')

    try {
      // ===== video / gif -> stiker animasi bertulisan =====
      if (video) {
        if (video.seconds > MEME_VIDEO_MAX_SOURCE) throw new Error(`Video terlalu panjang (maks ${MEME_VIDEO_MAX_SOURCE} detik).`)
        const videoBuffer = await video.download()
        if (!videoBuffer?.length) throw new Error('Gagal mengunduh video, coba kirim ulang.')
        const webp = await memeVideoToWebp(videoBuffer, atas, bawah)
        await sendVideoAsSticker(sock, m.chat, webp, m, {
          packname: config.sticker.packname,
          author: config.sticker.author
        })
        await reactTo(sock, m, '✅')
        return
      }

      const mediaBuffer = await image.download()
      if (!mediaBuffer?.length) throw new Error('Gagal mengunduh gambar, coba kirim ulang.')

      let sourceBuffer = mediaBuffer
      let sourceMime = image.mime || ''
      if (fromSticker) {
        // stiker (webp) -> PNG, stiker animasi diambil frame pertamanya
        const sharp = (await import('sharp')).default
        sourceBuffer = await sharp(mediaBuffer, { page: 0 }).png().toBuffer()
        sourceMime = 'image/png'
      }

      // auto crop 1:1 dari tengah (maks 1024px) supaya stiker selalu persegi
      try {
        const sharp = (await import('sharp')).default
        const meta = await sharp(sourceBuffer, { page: 0 }).metadata()
        const w = meta.width || 0
        const h = meta.height || 0
        if (w && h) {
          const side = Math.min(w, h)
          const left = Math.floor((w - side) / 2)
          const top = Math.floor((h - side) / 2)
          let img = sharp(sourceBuffer, { page: 0 }).extract({ left, top, width: side, height: side })
          if (side > 1024) img = img.resize(1024, 1024)
          sourceBuffer = await img.png().toBuffer()
          sourceMime = 'image/png'
        }
      } catch (e) {
        console.error('[SMEME] crop 1:1 gagal, pakai gambar asli:', e?.message || e)
      }

      const imageUrl = await uploadForMeme(sourceBuffer, sourceMime)
      if (!imageUrl) throw new Error('Gagal mengunggah gambar ke hosting (semua server gagal), coba lagi nanti.')

      const encodedAtas = encodeURIComponent(formatMemegenText(atas))
      const encodedBawah = encodeURIComponent(formatMemegenText(bawah))
      const apiUrl = `https://api.memegen.link/images/custom/${encodedAtas}/${encodedBawah}.png?background=${encodeURIComponent(imageUrl)}`

      const response = await axios.get(apiUrl, {
        responseType: 'arraybuffer',
        timeout: 60000,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
      })

      const resultBuffer = Buffer.from(response.data)

      await sendImageAsSticker(sock, m.chat, resultBuffer, m, {
        packname: config.sticker.packname,
        author: config.sticker.author
      })

      await reactTo(sock, m, '✅')
    } catch (error) {
      console.error('[SMEME ERROR]', error?.message || error)
      await reactTo(sock, m, '❌')
      return reply(`❌ ${error?.message || global.mess?.error || 'Terjadi kesalahan.'}`)
    }
  }

  handler.command = ['smeme', 'stikermeme']
  handler.help = ['smeme atas|bawah']
  handler.tags = ['sticker']
  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("sticker/smeme", feature)

let handler = (m, ctx) => rbRun("sticker/smeme", m, ctx)

handler.command = ['smeme', 'stikermeme']
handler.help = ['smeme atas|bawah']
handler.tags = ['sticker']
handler.limit = true

export default handler
