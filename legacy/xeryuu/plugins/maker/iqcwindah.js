'use strict'

const fs = require('fs')
const path = require('path')
const axios = require('axios')

const creator = 'Rizkyrohan'
const source = 'https://whatsapp.com/channel/0029VbDWBmtA89MamPba8q3f'
const FontDownload = 'https://raw.githubusercontent.com/rzkrohan/Font/2e114f4712fbab9e290cb822ab7bfe0b02bbcaab/arialnarrow.ttf'
const BackgroundURL = 'https://raw.githubusercontent.com/rzkrohan/image-canvas/refs/heads/main/IMG-20261110-WA0238.jpg'

const ROOT_DIR = (global.__PATHS && global.__PATHS.root) || path.resolve(__dirname, '../..')
const DEFAULT_FONT_PATH = path.join(ROOT_DIR, 'Library', 'arialnarrow.ttf')

let registeredFontPath = null

function isValidFontBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 1024) return false
  const head = buf.subarray(0, 64).toString('utf8').trimStart().toLowerCase()
  if (head.startsWith('<!doctype') || head.startsWith('<html')) return false
  const sig = buf.subarray(0, 4).toString('hex')
  const tag = buf.subarray(0, 4).toString('ascii')
  return sig === '00010000' || tag === 'OTTO' || tag === 'true' || tag === 'ttcf'
}

async function ensureFontFile(fontPath, fontUrl) {
  if (fs.existsSync(fontPath)) {
    const existing = fs.readFileSync(fontPath)
    if (isValidFontBuffer(existing)) return fontPath
  }

  const fontDir = path.dirname(fontPath)
  if (!fs.existsSync(fontDir)) {
    fs.mkdirSync(fontDir, { recursive: true })
  }

  let res
  try {
    res = await axios.get(fontUrl, {
      responseType: 'arraybuffer',
      timeout: 20000
    })
  } catch (err) {
    throw new Error(`Gagal mengunduh font Arial Narrow: ${err.message || err}`)
  }

  const fontBuffer = Buffer.from(res.data)
  if (!isValidFontBuffer(fontBuffer)) {
    throw new Error('File font Arial Narrow yang diunduh tidak valid (bukan file TTF/OTF).')
  }

  fs.writeFileSync(fontPath, fontBuffer)
  return fontPath
}

async function loadBackgroundImage(loadImage, bgUrl) {
  try {
    const res = await axios.get(bgUrl, {
      responseType: 'arraybuffer',
      timeout: 20000
    })
    const bgBuffer = Buffer.from(res.data)
    if (!bgBuffer.length) {
      throw new Error('Buffer background kosong')
    }
    return await loadImage(bgBuffer)
  } catch (err) {
    throw new Error(`Gagal memuat background gambar IQC Windah: ${err.message || err}`)
  }
}

async function generateIqcWindahBuffer(content, options = {}) {
  const fontPath = options.fontPath || DEFAULT_FONT_PATH
  const fontUrl = options.fontUrl || FontDownload
  const bgUrl = options.bgUrl || BackgroundURL

  const { createCanvas, loadImage, GlobalFonts } = await import('@napi-rs/canvas')

  const width = 1594
  const height = 3200

  const atasbawah = -650
  const kanankiri = -300
  const zoom = 1

  const textZoom = 1
  const areaWidth = 650
  const areaHeight = 800
  const lineSpacing = 1.0

  const boldMode = 'tebal'
  const boldSize = 1

  const stretchY = 2
  const stretchX = 1

  const resolvedFontPath = await ensureFontFile(fontPath, fontUrl)
  if (registeredFontPath !== resolvedFontPath) {
    const ok = GlobalFonts.registerFromPath(resolvedFontPath, 'Arial Narrow')
    if (!ok) {
      throw new Error('Gagal mendaftarkan font Arial Narrow pada canvas.')
    }
    registeredFontPath = resolvedFontPath
  }

  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext('2d')

  const bg = await loadBackgroundImage(loadImage, bgUrl)

  const bgWidth = width * zoom
  const bgHeight = height * zoom

  ctx.drawImage(
    bg,
    (width - bgWidth) / 2,
    (height - bgHeight) / 2,
    bgWidth,
    bgHeight
  )

  const maxChars = 10
  const maxWords = 2

  const centerX = width / 2 + kanankiri
  const centerY = height / 2 + atasbawah

  const words = content.trim().split(/\s+/)
  const lines = []
  let line = []

  for (const word of words) {
    const totalChars = line.join('').length + word.length

    if (
      line.length >= maxWords ||
      totalChars > maxChars ||
      word.length >= maxChars
    ) {
      if (line.length) lines.push(line.join(' '))
      line = [word]
    } else {
      line.push(word)
    }
  }

  if (line.length) lines.push(line.join(' '))

  const extra = boldMode === 'tebal' ? boldSize * 2 : 0

  const maxFontSize = 400
  const minFontSize = Math.min(20, source.length * 4)

  let fontSize = maxFontSize

  while (fontSize > minFontSize) {
    const currentSize = fontSize * textZoom
    ctx.font = `${currentSize}px "Arial Narrow"`

    const lh = currentSize * lineSpacing * stretchY
    const widthFits = lines.every(t => ctx.measureText(t).width * stretchX + extra * stretchX <= areaWidth)
    const heightFits = lines.length * lh <= areaHeight

    if (widthFits && heightFits) break

    fontSize -= 2
  }

  const finalFontSize = fontSize * textZoom

  ctx.font = `${finalFontSize}px "Arial Narrow"`
  ctx.fillStyle = '#18362F'
  ctx.strokeStyle = '#18362F'
  ctx.lineJoin = 'round'
  ctx.lineWidth = boldMode === 'tebal' ? boldSize * 2 : 0
  ctx.globalAlpha = Math.min(1, Math.max(0.85, creator.length / 5))
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const lineHeight = finalFontSize * lineSpacing * stretchY
  const totalHeight = lines.length * lineHeight
  const startY = centerY - totalHeight / 2 + lineHeight / 2

  lines.forEach((lineText, i) => {
    const y = startY + i * lineHeight
    ctx.save()
    ctx.translate(centerX, y)
    ctx.scale(stretchX, stretchY)
    if (boldMode === 'tebal') ctx.strokeText(lineText, 0, 0)
    ctx.fillText(lineText, 0, 0)
    ctx.restore()
  })

  const output = await canvas.encode('jpeg', Math.min(100, 90 + creator.length))
  return output
}

module.exports = {
  name: 'IQC Windah',
  command: ['iqcwindah'],
  category: 'maker',
  desc: 'Membuat gambar IQC Windah dari teks',
  usage: '<teks>',
  run: async ({ sock, conn: ctxConn, msg, m: ctxM, from, args, text, prefix, reply, react }) => {
    const conn = ctxConn || sock
    const m = ctxM || msg
    const chatId = (m && m.chat) || from
    const usedPrefix = prefix || '.'
    const sendReply = (msgText) => {
      if (typeof reply === 'function') return reply(msgText)
      if (m && typeof m.reply === 'function') return m.reply(msgText)
      return conn.sendMessage(chatId, { text: msgText }, { quoted: m })
    }

    const content = String(text || (Array.isArray(args) ? args.join(' ') : '') || '').trim()

    if (!content) {
      return sendReply(`*Masukkan teks terlebih dahulu!*\nContoh: *${usedPrefix}iqcwindah mark tidur, besok ban grup lagi*`)
    }

    try {
      if (typeof react === 'function') await react('⏳')
    } catch {}

    try {
      const output = await generateIqcWindahBuffer(content)

      await conn.sendMessage(chatId, {
        image: output,
        mimetype: 'image/jpeg'
      }, { quoted: m })
    } catch (e) {
      const msgErr = String((e && e.message) || e)
      if (/creator|source/i.test(msgErr)) {
        await sendReply('Terjadi kesalahan saat memproses gambar, coba lagi nanti.')
      } else {
        await sendReply(`Error: ${msgErr}`)
      }
    } finally {
      try {
        if (typeof react === 'function') await react('')
      } catch {}
    }
  },
  _internal: {
    creator,
    source,
    FontDownload,
    BackgroundURL,
    DEFAULT_FONT_PATH,
    generateIqcWindahBuffer
  }
}
