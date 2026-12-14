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

import path from 'path'
import fs from 'fs'
import FormData from 'form-data'
import axios from 'axios'
import mime from 'mime-types'
import { createCanvas, loadImage } from './plugin-loader.js'
import { config } from './config-message.js'


const assetCache = {}

export function getAssetBuffer(key) {
    if (assetCache[key]) return assetCache[key]

    const file = config.assets?.[key]
    if (!file || /^https?:/.test(file)) return null

    try {
        const full = path.resolve(process.cwd(), file)
        if (!fs.existsSync(full)) return null
        assetCache[key] = fs.readFileSync(full)
        return assetCache[key]
    } catch (e) {
        console.error(`[ASSET] Gagal membaca ${key}:`, e.message)
        return null
    }
}

function getTokenWidth(ctx, token, fontSize) {
  if (token.type === "space") return ctx.measureText(" ").width;
  if (token.type === "emoji") return fontSize * 1.15;
  return ctx.measureText(token.value || "").width;
}

function buildLines(ctx, tokens, fontSize, maxW) {
  ctx.font = `bold ${fontSize}px sans-serif`;
  const lines = [];
  let line = [];
  let lineW = 0;

  for (const token of tokens) {
    const w = getTokenWidth(ctx, token, fontSize);

    if (token.type === "space") {
      if (line.length > 0) {
        line.push({ ...token, w });
        lineW += w;
      }
      continue;
    }

    if (line.length > 0 && lineW + w > maxW) {
      while (line.length > 0 && line[line.length - 1].type === "space") {
        lineW -= line[line.length - 1].w;
        line.pop();
      }
      lines.push({ items: line, width: lineW });
      line = [{ ...token, w }];
      lineW = w;
    } else {
      line.push({ ...token, w });
      lineW += w;
    }
  }

  if (line.length > 0) {
    while (line.length > 0 && line[line.length - 1].type === "space") {
      lineW -= line[line.length - 1].w;
      line.pop();
    }
    lines.push({ items: line, width: lineW });
  }

  return lines;
}

export function tokenize(text) {
  const emojiRegex = /\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu;
  const raw = [];
  let lastIndex = 0;
  let match;

  while ((match = emojiRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      raw.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    raw.push({ type: "emoji", value: match[0] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    raw.push({ type: "text", value: text.slice(lastIndex) });
  }

  const tokens = [];
  for (const seg of raw) {
    if (seg.type === "emoji") {

    } else {
      const words = seg.value.split(/\s+/).filter(w => w.length > 0);
      words.forEach(w => {
        if (tokens.length > 0) tokens.push({ type: "space" });
        tokens.push({ type: "text", value: w });
      });
    }
  }
  return tokens;
}

export async function drawBrat({
  text,
  bgUrl,
  bgColor,
  width,
  height,
  centerX,
  centerY,
  maxWidth,
  maxHeight,
  rotationAngle = 0,
  maxFontSize = 130,
  minFontSize = 10,
  fontDecrement = 2,
  lineHeightMult = 1.2,
  textColor = "#000000",
  align = "center",
  textBaseline = "middle"
}) {
  let bg = null;
  if (bgUrl) {
    bg = await loadImage(bgUrl);
    width = width || bg.width;
    height = height || bg.height;
  }

  const canvas = createCanvas(width || 512, height || 512);
  const ctx = canvas.getContext("2d");

  if (bg) {
    ctx.drawImage(bg, 0, 0, width, height);
  } else if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);
  }

  const tokens = tokenize(text);
  let fontSize = maxFontSize;
  let lines = buildLines(ctx, tokens, fontSize, maxWidth);

  while (fontSize > minFontSize) {
    lines = buildLines(ctx, tokens, fontSize, maxWidth);
    const totalH = lines.length * fontSize * lineHeightMult;
    if (totalH <= maxHeight) break;
    fontSize -= fontDecrement;
  }

  const lineHeight = fontSize * lineHeightMult;
  const totalHeight = lines.length * lineHeight;

  const cx = typeof centerX === 'function' ? centerX(width, height) : (centerX || width / 2);
  const cy = typeof centerY === 'function' ? centerY(width, height) : (centerY || height / 2);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotationAngle);
  ctx.fillStyle = textColor;
  ctx.textBaseline = textBaseline;

  let startY = -(totalHeight / 2) + (lineHeight / 2);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const y = startY + i * lineHeight;
    ctx.font = `bold ${fontSize}px sans-serif`;

    let currentX = align === "center" ? -line.width / 2 : -(maxWidth / 2);

    for (const token of line.items) {
      if (token.type === "text") {
        ctx.fillText(token.value, currentX, y);
        currentX += token.w;
      } else if (token.type === "space") {
        currentX += token.w;
      }
    }
  }

  ctx.restore();
  return canvas.encode("png");
}

let defaultAvatarCache = null

export function defaultAvatar() {
    const asset = getAssetBuffer('pp-kosong')
    if (asset) return asset
    if (defaultAvatarCache) return defaultAvatarCache

    const size = 512
    const canvas = createCanvas(size, size)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#dfe5e7'
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(size / 2, size * 0.38, size * 0.18, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(size / 2, size * 0.9, size * 0.34, size * 0.32, 0, Math.PI, Math.PI * 2)
    ctx.fill()

    defaultAvatarCache = canvas.toBuffer('image/png')
    return defaultAvatarCache
}

export async function uploadToTmpFilesOrg(buffer) {
    try {
        const form = new FormData()
        form.append('file', buffer, { filename: 'image.jpg', contentType: 'image/jpeg' })

        const response = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
            headers: form.getHeaders()
        })

        return response.data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/')
    } catch (e) {
        console.log('Upload Error:', e)
        return null
    }
}

export async function uploadToCatboxFile(buffer, filename = 'file.jpg') {
    const form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('fileToUpload', buffer, {
        filename,
        contentType: mime.lookup(filename) || 'image/jpeg'
    })

    const res = await axios.post('https://catbox.moe/user/api.php', form, {
        headers: form.getHeaders(),
        timeout: 30000
    })

    const url = String(res.data || '').trim()
    if (!url.startsWith('http')) throw new Error('Invalid response')
    return url
}

const __UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function fetchQuiet(url, responseType = 'json', method = 'GET', headers = {}, body = null) {
    try {
        const res = await axios({
            url, method, data: body, timeout: 60000, headers: { 'User-Agent': __UA, ...headers },
            responseType: responseType === 'json' ? 'json' : responseType === 'text' ? 'text' : 'arraybuffer'
        })
        if (responseType === 'buffer') return Buffer.from(res.data)
        if (responseType === 'arrayBuffer') return Buffer.from(res.data).buffer
        return res.data
    } catch {
        return null
    }
}

export async function uploadImage(buffer, filename = 'image.jpg') {
    try {
        return await uploadToCatboxFile(buffer, filename)
    } catch {
        const url = await uploadToTmpFilesOrg(buffer)
        if (!url) throw new Error('Upload gambar gagal')
        return url
    }
}

export async function uploadTo0x0(buffer, opts = {}) {
    const url = await uploadImage(buffer, opts.filename || 'image.jpg')
    return { url, directUrl: url }
}
export const uploadToTmpFiles = uploadTo0x0

export class ImageUploadService {
    constructor(host) { this.host = host }
    async uploadFromBinary(buffer, filename = 'image.jpg') {
        const url = await uploadImage(buffer, filename)
        return { directLink: url, url }
    }
}

export async function getProfileBuffer(sock, jid) {
    try {
        const url = await sock.profilePictureUrl(jid, 'image')
        if (url) {
            const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000, headers: { 'User-Agent': __UA } })
            return Buffer.from(res.data)
        }
    } catch {}
    return null
}

export function canvasRoundedRectPath(ctx, x, y, width, height, radius) {
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
}

export function canvasDrawAvatar(ctx, img, x, y, size) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2, true)
    ctx.closePath()
    ctx.clip()
    ctx.drawImage(img, x, y, size, size)
    ctx.restore()
}

export async function canvasDownloadImage(url) {
    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 })
    return Buffer.from(res.data)
}

export async function canvasGetProfilePicture(sock, jid) {
    try {
        const pp = await sock.profilePictureUrl(jid, 'image')
        return pp || null
    } catch {
        return null
    }
}

export async function canvasGetAvatarBuffer(sock, jid) {
    try {
        const ppUrl = await canvasGetProfilePicture(sock, jid)
        if (ppUrl) return await canvasDownloadImage(ppUrl)
    } catch {}
    return defaultAvatar()
}
