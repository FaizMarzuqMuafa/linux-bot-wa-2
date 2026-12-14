const { vamxGet } = require('../../src/lib/vamx')
const axios = require('axios')
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas')
const { writeFileSync, existsSync, readFileSync, mkdirSync } = require('fs')
const path = require('path')
const config = require('../../config')

const pluginConfig = {
    name: 'brat',
    alias: ['brattext'],
    category: 'sticker',
    description: 'Membuat sticker brat',
    usage: '.brat <text>',
    example: '.brat Hai semua',
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

// ================== FALLBACK CANVAS LOKAL ==================
const THEME = { bg: '#ffffff', text: '#000000' }
const BLUR = 0 // 0, 1, 2, atau 3

const FONT_URL = 'https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/Font/ARIALN.ttf'
const EMOJI_JSON_URL = 'https://media.githubusercontent.com/media/Ditzzx-vibecoder/entahlah/main/emoji-apple.json'

// cache di storage/brat (bukan di folder plugin)
const CACHE_DIR = path.join(process.cwd(), 'storage', 'brat')
const FONT_PATH = path.join(CACHE_DIR, 'ARIALN.ttf')
const EMOJI_JSON_PATH = path.join(CACHE_DIR, 'emoji-apple.json')

let FONT_FAMILY = 'sans-serif'
let fontReady = false
let emojiMap = null
const emojiImageCache = new Map()

async function downloadFile(url, dest) {
    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 30000 })
    const buf = Buffer.from(res.data)
    writeFileSync(dest, buf)
    return buf
}

async function ensureFont() {
    if (fontReady) return
    try {
        mkdirSync(CACHE_DIR, { recursive: true })
        if (!existsSync(FONT_PATH)) await downloadFile(FONT_URL, FONT_PATH)
        GlobalFonts.registerFromPath(FONT_PATH, 'ArialNarrow')
        FONT_FAMILY = 'ArialNarrow'
    } catch (err) {
        console.log('Brat: gagal siapin font, pakai sans-serif |', err.message)
    }
    fontReady = true
}

async function loadEmojiMap() {
    if (emojiMap) return emojiMap
    try {
        mkdirSync(CACHE_DIR, { recursive: true })
        if (!existsSync(EMOJI_JSON_PATH)) await downloadFile(EMOJI_JSON_URL, EMOJI_JSON_PATH)
        emojiMap = JSON.parse(readFileSync(EMOJI_JSON_PATH, 'utf-8'))
    } catch (err) {
        console.log('Brat: gagal load emoji map |', err.message)
        emojiMap = {}
    }
    return emojiMap
}

function emojiToUnicode(emoji) {
    return [...emoji].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('-')
}

async function getEmojiImage(emoji) {
    if (emojiImageCache.has(emoji)) return emojiImageCache.get(emoji)
    const map = await loadEmojiMap()
    const base = emojiToUnicode(emoji)
    const variants = [
        base,
        base.replace(/-fe0f/gi, ''),
        `${base.replace(/-fe0f/gi, '')}-fe0f`,
        base.toUpperCase(),
        base.replace(/-fe0f/gi, '').toUpperCase(),
        base.replace(/-fe0f/gi, '').toUpperCase() + '-FE0F'
    ]
    let b64 = null
    for (const v of variants) {
        if (map[v]) { b64 = map[v]; break }
    }
    if (!b64) return null
    const img = await loadImage(Buffer.from(b64, 'base64'))
    emojiImageCache.set(emoji, img)
    return img
}

async function drawAppleEmoji(ctx, emoji, x, y, size) {
    const img = await getEmojiImage(emoji)
    if (!img) { ctx.fillText(emoji, x, y); return }
    ctx.drawImage(img, x, y, size, size)
}

const EMOJI_REGEX = /(\p{Emoji_Modifier_Base}\p{Emoji_Modifier}|\p{Emoji_Presentation}\uFE0F?|\p{Emoji}\uFE0F|[\u{1F1E0}-\u{1F1FF}]{2}|\p{Extended_Pictographic}\uFE0F?)/gu

function measureTextCustom(ctx, text, fontSize) {
    const parts = text.split(EMOJI_REGEX)
    let w = 0
    for (const part of parts) {
        if (!part) continue
        EMOJI_REGEX.lastIndex = 0
        if (EMOJI_REGEX.test(part)) w += fontSize
        else w += ctx.measureText(part).width
        EMOJI_REGEX.lastIndex = 0
    }
    return w
}

async function drawTextWithEmojis(ctx, text, x, y, fontSize) {
    const parts = text.split(EMOJI_REGEX)
    let curX = x
    for (const part of parts) {
        if (!part) continue
        EMOJI_REGEX.lastIndex = 0
        if (EMOJI_REGEX.test(part)) {
            await drawAppleEmoji(ctx, part, curX, y, fontSize)
            curX += fontSize
        } else {
            ctx.fillText(part, curX, y)
            curX += ctx.measureText(part).width
        }
        EMOJI_REGEX.lastIndex = 0
    }
}

function wrapText(ctx, text, maxWidth, fontSize) {
    ctx.font = `${fontSize}px ${FONT_FAMILY}`
    const words = text.split(' ')
    const lines = []
    let cur = ''
    for (const word of words) {
        const test = cur ? cur + ' ' + word : word
        if (measureTextCustom(ctx, test, fontSize) > maxWidth && cur) {
            lines.push(cur)
            cur = word
        } else {
            cur = test
        }
    }
    if (cur) lines.push(cur)
    return lines
}

function fitsAt(ctx, text, fontSize, maxWidth, maxHeight, lineGap) {
    const lines = wrapText(ctx, text, maxWidth, fontSize)
    const longestWord = Math.max(...text.split(' ').map(w => measureTextCustom(ctx, w, fontSize)))
    const totalHeight = lines.length * (fontSize + lineGap) - lineGap
    return longestWord <= maxWidth && totalHeight <= maxHeight
}

function findBestFontSize(ctx, text, maxWidth, maxHeight, lineGap) {
    let lo = 10
    let hi = 700
    let best = lo
    while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2)
        if (fitsAt(ctx, text, mid, maxWidth, maxHeight, lineGap)) {
            best = mid
            lo = mid + 1
        } else {
            hi = mid - 1
        }
    }
    return best
}

async function generateBratBuffer(text) {
    const size = 1000
    const padding = 80
    const lineGap = 20
    const maxWidth = size - padding * 2
    const maxHeight = size - padding * 2

    await ensureFont()
    await loadEmojiMap()

    const canvas = createCanvas(size, size)
    const ctx = canvas.getContext('2d')

    const fontSize = findBestFontSize(ctx, text, maxWidth, maxHeight, lineGap)
    const lines = wrapText(ctx, text, maxWidth, fontSize)

    ctx.fillStyle = THEME.bg
    ctx.fillRect(0, 0, size, size)

    ctx.fillStyle = THEME.text
    ctx.font = `${fontSize}px ${FONT_FAMILY}`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'

    ctx.save()
    if (BLUR > 0) ctx.filter = `blur(${BLUR}px)`

    const totalTextHeight = lines.length * (fontSize + lineGap) - lineGap
    let y = (size - totalTextHeight) / 2
    for (const line of lines) {
        await drawTextWithEmojis(ctx, line, padding, y, fontSize)
        y += fontSize + lineGap
    }
    ctx.restore()

    return canvas.encode('png')
}

// ================== HANDLER ==================
async function handler(m, { sock }) {
    const text = m.args.join(' ')
    if (!text) {
        return m.reply(`🖼️ *ʙʀᴀᴛ sᴛɪᴄᴋᴇʀ*\n\n> Masukkan teks\n\n\`Contoh: ${m.prefix}brat Hai semua\``)
    }

    m.react('🕕')

    const stickerOpts = {
        packname: config.sticker.packname,
        author: config.sticker.author
    }

    // 1) VamxAPI
    let bratResult = null
    try {
        bratResult = await vamxGet('/api/v1/canvas/brat', { text })
    } catch (e) {
        console.log('[brat] VamxAPI gagal:', e.message)
    }
    const apis = bratResult?.url ? [bratResult.url] : []

    let success = false

    for (const url of apis) {
        try {
            const res = await axios.get(url, {
                responseType: 'arraybuffer',
                timeout: 15000,
                headers: { 'User-Agent': 'Mozilla/5.0' }
            })

            const type = res.headers['content-type'] || ''
            if (!type.startsWith('image/')) throw new Error('Bukan gambar: ' + type)

            await sock.sendImageAsSticker(m.chat, Buffer.from(res.data), m, stickerOpts)
            success = true
            break
        } catch (err) {
            console.log('API gagal:', url, '|', err?.response?.status || '', err.message)
        }
    }

    // 2) Fallback: canvas lokal
    if (!success) {
        try {
            const buffer = await generateBratBuffer(text)
            await sock.sendImageAsSticker(m.chat, buffer, m, stickerOpts)
            success = true
        } catch (err) {
            console.log('Brat lokal gagal:', err.message)
        }
    }

    if (success) {
        m.react('✅')
    } else {
        m.react('❌')
        m.reply('❌ Gagal membuat sticker brat, coba lagi nanti.')
    }
}

module.exports = {
    config: pluginConfig,
    handler
}