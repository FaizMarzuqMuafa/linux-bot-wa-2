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
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import axios from 'axios'
import fs from 'fs'
import { join } from 'path'
import { writeFile } from 'fs/promises'
import { pickMedia } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  const MEDIA_DIR = join(process.cwd(), 'media')
  const FONTS_DIR = join(MEDIA_DIR, 'fonts')
  const TEMPLATE_URL = 'https://raw.githubusercontent.com/KyuuX444/media-bot/main/image/tiktok-comment-template.jpg'
  const TEMPLATE_PATH = join(MEDIA_DIR, 'tiktok-comment-template.jpg')
  const FONT_URL = 'https://raw.githubusercontent.com/KyuuX444/media-bot/main/fonts/TikTokSans.ttf'
  const FONT_PATH = join(FONTS_DIR, 'TikTokSans.ttf')
  const APPLE_EMOJI_JSON_URL = 'https://media.githubusercontent.com/media/Ditzzx-vibecoder/entahlah/main/emoji-apple.json'
  const APPLE_EMOJI_JSON_LOCAL = join(FONTS_DIR, 'emoji-apple-image.json')

  const METRICS = { maxTextWidth: 685, commentEmojiSize: 34, lineHeight: 40, commentStartY: 428, splitY: 483 }

  const react = (sock, m, text) => sock.sendMessage(m.chat, { react: { text, key: m.key } }).catch(() => null)
  const fetchBuffer = async (url) => Buffer.from((await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 })).data)

  if (fs.existsSync(FONT_PATH)) GlobalFonts.registerFromPath(FONT_PATH, 'TikTokSans')

  async function ensureFont() {
    if (!fs.existsSync(FONT_PATH)) {
      fs.mkdirSync(FONTS_DIR, { recursive: true })
      await writeFile(FONT_PATH, await fetchBuffer(FONT_URL))
    }
    if (!GlobalFonts.has('TikTokSans') && fs.existsSync(FONT_PATH)) GlobalFonts.registerFromPath(FONT_PATH, 'TikTokSans')
  }

  async function getTemplateImage() {
    if (!fs.existsSync(TEMPLATE_PATH)) {
      fs.mkdirSync(MEDIA_DIR, { recursive: true })
      await writeFile(TEMPLATE_PATH, await fetchBuffer(TEMPLATE_URL))
    }
    return loadImage(TEMPLATE_PATH)
  }

  let appleEmojiMap = null
  const emojiCache = new Map()
  const graphemeSegmenter = new Intl.Segmenter('en', { granularity: 'grapheme' })

  async function getAppleEmojiMap() {
    if (appleEmojiMap) return appleEmojiMap
    if (!fs.existsSync(APPLE_EMOJI_JSON_LOCAL)) {
      fs.mkdirSync(FONTS_DIR, { recursive: true })
      await writeFile(APPLE_EMOJI_JSON_LOCAL, await fetchBuffer(APPLE_EMOJI_JSON_URL))
    }
    appleEmojiMap = JSON.parse(fs.readFileSync(APPLE_EMOJI_JSON_LOCAL, 'utf-8'))
    return appleEmojiMap
  }

  function getEmojiBase64(grapheme, map) {
    const codepoints = Array.from(grapheme).map(ch => ch.codePointAt(0).toString(16).toLowerCase())
    const fullKey = codepoints.join('-')
    if (map[fullKey]) return map[fullKey]
    const noFe0fKey = codepoints.filter(cp => cp !== 'fe0f').join('-')
    if (noFe0fKey && map[noFe0fKey]) return map[noFe0fKey]
    return null
  }

  async function getEmojiImage(grapheme, map) {
    if (emojiCache.has(grapheme)) return emojiCache.get(grapheme)
    const base64 = getEmojiBase64(grapheme, map)
    if (!base64) { emojiCache.set(grapheme, null); return null }
    const img = await loadImage(Buffer.from(base64, 'base64'))
    emojiCache.set(grapheme, img)
    return img
  }

  const segmentText = (text) => Array.from(graphemeSegmenter.segment(text), s => s.segment)

  function measureRichText(ctx, text, emojiSize, map) {
    let width = 0
    for (const seg of segmentText(text)) width += getEmojiBase64(seg, map) ? emojiSize + 2 : ctx.measureText(seg).width
    return width
  }

  async function drawRichText(ctx, text, x, y, emojiSize, map, emojiOffsetY = -2) {
    let curX = x
    for (const seg of segmentText(text)) {
      const emojiImg = await getEmojiImage(seg, map)
      if (emojiImg) {
        ctx.drawImage(emojiImg, curX + 1, y + emojiOffsetY, emojiSize, emojiSize)
        curX += emojiSize + 2
      } else {
        ctx.fillText(seg, curX, y)
        curX += ctx.measureText(seg).width
      }
    }
  }

  function truncateText(ctx, text, maxWidth, emojiSize, map) {
    if (measureRichText(ctx, text, emojiSize, map) <= maxWidth) return text
    const segs = segmentText(text)
    while (segs.length > 0 && measureRichText(ctx, `${segs.join('')}...`, emojiSize, map) > maxWidth) segs.pop()
    return `${segs.join('')}...`
  }

  function wrapText(ctx, text, maxWidth, emojiSize, map, maxLines = 2) {
    const lines = []
    for (const paragraph of text.split(/\r?\n/)) {
      const trimmed = paragraph.trim()
      if (!trimmed) { lines.push(''); continue }
      let currentLine = ''
      for (const word of trimmed.split(/\s+/)) {
        const testLine = currentLine ? `${currentLine} ${word}` : word
        if (measureRichText(ctx, testLine, emojiSize, map) <= maxWidth) { currentLine = testLine; continue }
        if (currentLine) { lines.push(currentLine); currentLine = '' }
        if (measureRichText(ctx, word, emojiSize, map) > maxWidth) {
          let chunk = ''
          for (const seg of segmentText(word)) {
            if (measureRichText(ctx, chunk + seg, emojiSize, map) > maxWidth && chunk) { lines.push(chunk); chunk = seg } else chunk += seg
          }
          currentLine = chunk
        } else currentLine = word
      }
      if (currentLine) lines.push(currentLine)
    }
    if (lines.length > maxLines) {
      const clipped = lines.slice(0, maxLines)
      clipped[maxLines - 1] = truncateText(ctx, clipped[maxLines - 1], maxWidth, emojiSize, map)
      return clipped
    }
    return lines
  }

  function drawHeartIcon(ctx, cx, cy, size, color = '#9E9EA6') {
    ctx.save()
    ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round'
    const w = size, h = size * 0.9, topY = cy - h * 0.5
    ctx.beginPath()
    ctx.moveTo(cx, topY + h * 0.25)
    ctx.bezierCurveTo(cx, topY, cx - w * 0.5, topY, cx - w * 0.5, topY + h * 0.32)
    ctx.bezierCurveTo(cx - w * 0.5, topY + h * 0.62, cx, topY + h * 0.82, cx, topY + h)
    ctx.bezierCurveTo(cx, topY + h * 0.82, cx + w * 0.5, topY + h * 0.62, cx + w * 0.5, topY + h * 0.32)
    ctx.bezierCurveTo(cx + w * 0.5, topY, cx, topY, cx, topY + h * 0.25)
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
  }

  function drawDislikeIcon(ctx, cx, cy, size, color = '#9E9EA6') {
    ctx.save()
    ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.lineCap = 'round'
    const s = size / 24
    ctx.translate(cx - 12 * s, cy - 12 * s)
    ctx.scale(s, s)
    ctx.beginPath(); ctx.rect(17, 3, 4, 11); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(17, 14); ctx.lineTo(13, 21)
    ctx.quadraticCurveTo(11, 21, 11, 18.5)
    ctx.lineTo(11.8, 15); ctx.lineTo(5.5, 15)
    ctx.quadraticCurveTo(3, 15, 3.4, 12.5)
    ctx.lineTo(4.8, 6.2)
    ctx.quadraticCurveTo(5.3, 4, 7.5, 4)
    ctx.lineTo(17, 4)
    ctx.stroke()
    ctx.restore()
  }

  function drawVerifiedBadge(ctx, cx, cy, radius = 13) {
    ctx.save()
    ctx.fillStyle = '#20D5EC'
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(cx - radius * 0.42, cy + radius * 0.02)
    ctx.lineTo(cx - radius * 0.1, cy + radius * 0.34)
    ctx.lineTo(cx + radius * 0.45, cy - radius * 0.28)
    ctx.stroke()
    ctx.restore()
  }

  const parseBadgeFlag = (value) => !!value && /^(true|1|yes|ya|on|verif|verified)$/i.test(value.trim())

  async function render({ username, comment, timeText, likeCount, showBadge, avatarBuffer }) {
    await ensureFont()
    const template = await getTemplateImage()
    const fontFamily = GlobalFonts.has('TikTokSans') ? 'TikTokSans' : 'sans-serif'
    const emojiMap = await getAppleEmojiMap()
    const { maxTextWidth, commentEmojiSize, lineHeight, commentStartY, splitY } = METRICS

    const measureCtx = createCanvas(1, 1).getContext('2d')
    measureCtx.font = `400 32px "${fontFamily}"`
    const lines = wrapText(measureCtx, comment, maxTextWidth, commentEmojiSize, emojiMap, 20)

    const footerY = commentStartY + lines.length * lineHeight + 18
    const cardBottomY = 505
    const extraHeight = Math.max(0, footerY + 44 - cardBottomY)
    const canvas = createCanvas(template.width, template.height + extraHeight)
    const ctx = canvas.getContext('2d')

    if (extraHeight > 0) {
      ctx.drawImage(template, 0, 0, template.width, splitY, 0, 0, template.width, splitY)
      ctx.save()
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(template, 0, splitY, template.width, 1, 0, splitY, template.width, extraHeight)
      ctx.restore()
      ctx.drawImage(template, 0, splitY, template.width, template.height - splitY, 0, splitY + extraHeight, template.width, template.height - splitY)
    } else ctx.drawImage(template, 0, 0)

    const ppX = 140, ppY = 435, ppRadius = 44
    let avatar = null
    if (avatarBuffer) { try { avatar = await loadImage(avatarBuffer) } catch { avatar = null } }

    ctx.save()
    ctx.beginPath(); ctx.arc(ppX, ppY, ppRadius, 0, Math.PI * 2); ctx.closePath(); ctx.clip()
    if (avatar) {
      const scale = Math.max((ppRadius * 2) / avatar.width, (ppRadius * 2) / avatar.height)
      const drawW = avatar.width * scale, drawH = avatar.height * scale
      ctx.drawImage(avatar, ppX - drawW / 2, ppY - drawH / 2, drawW, drawH)
    } else {
      ctx.fillStyle = '#3A3A3C'
      ctx.fillRect(ppX - ppRadius, ppY - ppRadius, ppRadius * 2, ppRadius * 2)
      ctx.fillStyle = '#8E8E93'
      ctx.beginPath(); ctx.arc(ppX, ppY - 10, 14, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.arc(ppX, ppY + 32, 26, Math.PI, 0); ctx.fill()
    }
    ctx.restore()

    const textX = 205
    const usernameEmojiSize = 30, badgeRadius = 10, badgeGap = 6
    const badgeReserve = showBadge ? badgeRadius * 2 + badgeGap : 0
    ctx.font = `500 28px "${fontFamily}"`
    ctx.fillStyle = '#9E9EA6'
    ctx.textBaseline = 'top'
    const safeUsername = truncateText(ctx, username, maxTextWidth - badgeReserve, usernameEmojiSize, emojiMap)
    await drawRichText(ctx, safeUsername, textX, 390, usernameEmojiSize, emojiMap)
    if (showBadge) {
      const usernameWidth = measureRichText(ctx, safeUsername, usernameEmojiSize, emojiMap)
      drawVerifiedBadge(ctx, textX + usernameWidth + badgeGap + badgeRadius, 390 + 12, badgeRadius)
    }

    ctx.font = `400 32px "${fontFamily}"`
    ctx.fillStyle = '#FFFFFF'
    for (let idx = 0; idx < lines.length; idx++) {
      await drawRichText(ctx, lines[idx], textX, commentStartY + idx * lineHeight, commentEmojiSize, emojiMap)
    }

    const footerCenterY = footerY + 14
    ctx.font = `500 26px "${fontFamily}"`
    ctx.fillStyle = '#9E9EA6'
    ctx.textBaseline = 'middle'
    const safeTimeText = truncateText(ctx, timeText, 160, 26, emojiMap)
    const safeLikeCount = truncateText(ctx, likeCount, 120, 26, emojiMap)
    ctx.fillText(safeTimeText, textX, footerCenterY)
    const timeWidth = ctx.measureText(safeTimeText).width
    ctx.fillText('Balas', textX + timeWidth + 30, footerCenterY)

    const rightEdgeX = textX + maxTextWidth
    const dislikeSize = 25, heartSize = 26
    const dislikeCenterX = rightEdgeX - dislikeSize / 2
    const likeCountRightX = rightEdgeX - dislikeSize - 24
    const likeCountWidth = ctx.measureText(safeLikeCount).width
    const heartCenterX = likeCountRightX - likeCountWidth - 12 - heartSize / 2
    drawHeartIcon(ctx, heartCenterX, footerCenterY, heartSize)
    ctx.fillText(safeLikeCount, likeCountRightX - likeCountWidth, footerCenterY)
    drawDislikeIcon(ctx, dislikeCenterX, footerCenterY, dislikeSize)

    return canvas.toBuffer('image/png')
  }

  let handler = async (m, { sock, text, reply, prefix, command }) => {
    const P = prefix || '.'
    if (!text) {
      return reply(
        `*TIKTOK COMMENT*\n\n` +
        `• ${P}${command} komentarnya\n` +
        `• ${P}${command} username|komentarnya\n` +
        `• ${P}${command} username|komentarnya|jam|like\n` +
        `• ${P}${command} username|komentarnya|jam|like|badge(true/false)\n\n` +
        `Contoh: ${P}${command} Angela|Lucu banget!|5m|1.2K|true\n` +
        `Kirim/reply foto untuk custom foto profil. Reply atau tag seseorang untuk memakai namanya.`
      )
    }

    let username = m.pushName || 'User'
    let comment = text.trim()
    let timeText = '1j'
    let likeCount = '24'
    let showBadge = false

    if (text.includes('|')) {
      const parts = text.split('|').map(p => p.trim())
      username = parts[0] || username
      comment = parts[1] || ''
      if (parts[2]) timeText = parts[2]
      if (parts[3]) likeCount = parts[3]
      if (parts[4] !== undefined) showBadge = parseBadgeFlag(parts[4])
    }
    if (!comment) return reply('Teks komentarnya tidak boleh kosong ya!')

    await react(sock, m, '⏳')
    try {
      const targetJid = m.quoted?.sender || m.mentionedJid?.[0] || m.sender
      if (!text.includes('|') && targetJid !== m.sender) {
        username = m.quoted?.pushName || (await sock.getName?.(targetJid)) || username
      }

      let avatarBuffer = null
      const media = pickMedia(m)
      if (/image\/(jpe?g|png|webp)/.test(media?.mime || '')) {
        try { avatarBuffer = await media.download() } catch { avatarBuffer = null }
      } else {
        try {
          const ppUrl = await sock.profilePictureUrl(targetJid, 'image')
          const res = await fetch(ppUrl, { signal: AbortSignal.timeout(10000) })
          if (res.ok) avatarBuffer = Buffer.from(await res.arrayBuffer())
        } catch { avatarBuffer = null }
      }

      const image = await render({ username, comment, timeText, likeCount, showBadge, avatarBuffer })
      await sock.sendMessage(m.chat, { image, caption: '✨ TikTok Comment Canvas' }, { quoted: m })
      await react(sock, m, '✅')
    } catch (e) {
      console.error('[TTKOMEN ERROR]', e)
      await react(sock, m, '❌')
      reply(`❌ Terjadi kesalahan saat membuat canvas: ${e?.message || e}`)
    }
  }

  handler.command = ['ttkomen', 'tiktokkomen', 'ttcomment']
  handler.help = ['ttkomen <username|teks>', 'tiktokkomen <username|teks>']
  handler.tags = ['maker']
  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("maker/ttkomen", feature)

let handler = (m, ctx) => rbRun("maker/ttkomen", m, ctx)

handler.command = ['ttkomen', 'tiktokkomen', 'ttcomment']
handler.help = ['ttkomen <username|teks>', 'tiktokkomen <username|teks>']
handler.tags = ['maker']
handler.limit = true

export default handler
