/**
✧ Name    : bratvid3
✧ Category: sticker
**/

'use strict'

// require dependency yang dibutuhin plugin ini.
const config = require('../../config')
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas')
const fs = require('fs')
const path = require('path')
const os = require('os')
const { execFile } = require('child_process')
const { promisify } = require('util')

const execFileAsync = promisify(execFile)

// pluginConfig = metadata plugin, dipakai handler.js buat registrasi command
const pluginConfig = {
    name: 'bratvid3',
    alias: ['bratgif3', 'bratimpact'],
    category: 'sticker',
    description: 'Video stiker brat gaya Impact dengan emoji Apple, animasi kata muncul satu-satu',
    usage: '.bratvid3 <teks>',
    example: '.bratvid3 Halo Guys',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 2,
    isEnabled: true
}

/* =========================================================
 * KONFIGURASI
 * ========================================================= */

const FONT_URL = 'https://cdn.jsdelivr.net/gh/Napoleon-Fibonacci/assets@main/font/impact.ttf'
const EMOJI_JSON_URL = 'https://media.githubusercontent.com/media/Ditzzx-vibecoder/entahlah/main/emoji-apple.json'

// Cache font + emoji JSON disimpan di .cache (bukan tmp/), karena tempCleaner.js
// dan backup.js menghapus SEMUA isi tmp/ secara berkala. .cache juga masuk EXCLUDE autoBackup.
const TMP_DIR = path.join(process.cwd(), '.cache', 'bratvid3')
const FONT_PATH = path.join(TMP_DIR, 'impact.ttf')
const EMOJI_JSON_PATH = path.join(TMP_DIR, 'emoji-apple.json')

const MAX_TEXT_LENGTH = 200
const RENDER_CONCURRENCY = 6
const OUTPUT_SIZE = 512
const OUTPUT_FPS = 30

const THEMES = {
    black: { bg: '#000000', text: '#ffffff' },
    white: { bg: '#ffffff', text: '#000000' },
    green: { bg: '#8ace00', text: '#000000' }
}

/* =========================================================
 * DOWNLOAD / CACHE ASSET
 * ========================================================= */

function ensureTmpDir() {
    if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true })
}

async function downloadFile(url, dest) {
    ensureTmpDir()
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Gagal download asset (${res.status})`)
    const buf = Buffer.from(await res.arrayBuffer())
    if (!buf.length) throw new Error('Asset kosong')
    fs.writeFileSync(dest, buf)
    return buf
}

let fontReady = false
async function ensureFont() {
    if (!fs.existsSync(FONT_PATH)) await downloadFile(FONT_URL, FONT_PATH)
    if (!fontReady) {
        GlobalFonts.registerFromPath(FONT_PATH, 'Impact')
        fontReady = true
    }
}

/* =========================================================
 * EMOJI APPLE
 * Kalau JSON emoji gagal diambil, emoji digambar sebagai teks
 * biasa (tidak bikin seluruh command gagal).
 * ========================================================= */

let emojiMap = null
const emojiImageCache = new Map()

function emojiToUnicode(emoji) {
    return [...emoji].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('-')
}

async function loadEmojiMap() {
    if (emojiMap) return emojiMap
    try {
        if (!fs.existsSync(EMOJI_JSON_PATH)) await downloadFile(EMOJI_JSON_URL, EMOJI_JSON_PATH)
        emojiMap = JSON.parse(fs.readFileSync(EMOJI_JSON_PATH, 'utf-8'))
    } catch (error) {
        console.error('[bratvid3] emoji map gagal dimuat:', error.message)
        try { fs.unlinkSync(EMOJI_JSON_PATH) } catch {}
        emojiMap = {}
    }
    return emojiMap
}

async function getEmojiImage(emoji) {
    if (emojiImageCache.has(emoji)) return emojiImageCache.get(emoji)
    const map = await loadEmojiMap()
    const base = emojiToUnicode(emoji)
    const noFe0f = base.replace(/-fe0f/gi, '')
    const variants = [
        base,
        noFe0f,
        `${noFe0f}-fe0f`,
        base.toUpperCase(),
        noFe0f.toUpperCase(),
        noFe0f.toUpperCase() + '-FE0F'
    ]
    let b64 = null
    for (const v of variants) {
        if (map[v]) { b64 = map[v]; break }
    }
    if (!b64) {
        emojiImageCache.set(emoji, null)
        return null
    }
    const img = await loadImage(Buffer.from(b64, 'base64'))
    emojiImageCache.set(emoji, img)
    return img
}

async function drawAppleEmoji(ctx, emoji, x, y, size) {
    const img = await getEmojiImage(emoji)
    if (!img) { ctx.fillText(emoji, x, y); return }
    ctx.drawImage(img, x, y, size, size)
}

// Satu capture group -> hasil split(): index ganjil = emoji, index genap = teks biasa
const EMOJI_REGEX = /(\p{Emoji_Modifier_Base}\p{Emoji_Modifier}|\p{Emoji_Presentation}\uFE0F?|\p{Emoji}\uFE0F|[\u{1F1E0}-\u{1F1FF}]{2}|\p{Extended_Pictographic}\uFE0F?)/gu

function measureTextCustom(ctx, text, fontSize) {
    const parts = text.split(EMOJI_REGEX)
    let w = 0
    for (let i = 0; i < parts.length; i++) {
        const part = parts[i]
        if (!part) continue
        if (i % 2 === 1) w += fontSize
        else w += ctx.measureText(part).width
    }
    return w
}

async function drawTextWithEmojis(ctx, text, x, y, fontSize) {
    const parts = text.split(EMOJI_REGEX)
    let curX = x
    for (let i = 0; i < parts.length; i++) {
        const part = parts[i]
        if (!part) continue
        if (i % 2 === 1) {
            await drawAppleEmoji(ctx, part, curX, y, fontSize)
            curX += fontSize
        } else {
            ctx.fillText(part, curX, y)
            curX += ctx.measureText(part).width
        }
    }
}

/* =========================================================
 * LAYOUT TEKS
 * ========================================================= */

function wrapText(ctx, text, maxWidth, fontSize) {
    ctx.font = `${fontSize}px Impact`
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

function easeOutBack(x) {
    const c1 = 1.4
    const c3 = c1 + 1
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

function calculateWordLayout(ctx, fullText, maxWidth, maxHeight, lineGap, margin, padding, boxSize) {
    const fontSize = findBestFontSize(ctx, fullText, maxWidth, maxHeight, lineGap)
    ctx.font = `${fontSize}px Impact`
    const defaultSpaceWidth = ctx.measureText(' ').width

    const fullLines = wrapText(ctx, fullText, maxWidth, fontSize)
    const totalTextHeight = fullLines.length * (fontSize + lineGap) - lineGap
    const startY = margin + (boxSize - totalTextHeight) / 2

    const wordLayouts = []
    let currentY = startY

    for (let l = 0; l < fullLines.length; l++) {
        const line = fullLines[l]
        const lineWords = line.split(' ').filter(Boolean)
        const isLastLine = (l === fullLines.length - 1)

        const totalWordsW = lineWords.reduce((acc, w) => acc + measureTextCustom(ctx, w, fontSize), 0)

        let spaceBetween = defaultSpaceWidth
        if (!isLastLine && lineWords.length > 1) {
            spaceBetween = (maxWidth - totalWordsW) / (lineWords.length - 1)
        }

        let currentX = margin + padding

        for (const word of lineWords) {
            const wordW = measureTextCustom(ctx, word, fontSize)
            wordLayouts.push({
                text: word,
                x: currentX,
                y: currentY,
                w: wordW,
                h: fontSize
            })
            currentX += wordW + spaceBetween
        }
        currentY += fontSize + lineGap
    }

    return { fontSize, wordLayouts }
}

/* =========================================================
 * RENDER FRAME
 * ========================================================= */

async function renderCanvas({
    wordLayouts,
    fontSize,
    wordStates,
    theme,
    blurAmount,
    highlightProgress = 0,
    format = 'mp4',
    margin = 70
}) {
    const selectedTheme = THEMES[theme] || THEMES.white
    const size = 1000
    const boxSize = size - margin * 2
    const x = margin
    const y = margin
    const w = boxSize
    const h = boxSize

    const canvas = createCanvas(size, size)
    const ctx = canvas.getContext('2d')

    if (format !== 'gif') {
        ctx.fillStyle = selectedTheme.bg
        ctx.fillRect(0, 0, size, size)
    } else {
        ctx.clearRect(0, 0, size, size)
        ctx.fillStyle = selectedTheme.bg
        ctx.fillRect(x, y, w, h)
    }

    if (!wordLayouts || wordLayouts.length === 0) return canvas

    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, w, h)
    ctx.clip()

    ctx.fillStyle = selectedTheme.text
    ctx.font = `${fontSize}px Impact`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'

    if (blurAmount > 0) ctx.filter = `blur(${blurAmount}px)`

    for (let idx = 0; idx < wordLayouts.length; idx++) {
        const item = wordLayouts[idx]
        const state = wordStates[idx] || { scale: 0, alpha: 0, visible: false }

        if (!state.visible) continue

        const centerX = item.x + item.w / 2
        const centerY = item.y + fontSize / 2

        ctx.save()
        ctx.globalAlpha = Math.max(0, Math.min(1, state.alpha))

        if (state.scale !== 1.0) {
            ctx.translate(centerX, centerY)
            ctx.scale(state.scale, state.scale)
            ctx.translate(-centerX, -centerY)
        }

        await drawTextWithEmojis(ctx, item.text, item.x, item.y, fontSize)
        ctx.restore()
    }

    if (highlightProgress > 0 && highlightProgress <= 1) {
        const totalDist = boxSize * 2.8
        const curr = margin - boxSize * 1.0 + highlightProgress * totalDist
        const sweepW = boxSize * 0.95

        const grad = ctx.createLinearGradient(curr, curr, curr + sweepW, curr + sweepW)

        grad.addColorStop(0.00, 'rgba(255, 255, 255, 0)')
        grad.addColorStop(0.10, 'rgba(255, 255, 255, 0.35)')
        grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.95)')
        grad.addColorStop(0.38, 'rgba(255, 255, 255, 0.35)')

        grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.05)')
        grad.addColorStop(0.52, 'rgba(255, 255, 255, 0.05)')

        grad.addColorStop(0.60, 'rgba(255, 255, 255, 0.35)')
        grad.addColorStop(0.75, 'rgba(255, 255, 255, 0.95)')
        grad.addColorStop(0.88, 'rgba(255, 255, 255, 0.35)')
        grad.addColorStop(1.00, 'rgba(255, 255, 255, 0)')

        ctx.fillStyle = grad
        ctx.fillRect(margin, margin, boxSize, boxSize)
    }

    ctx.restore()

    return canvas
}

/* =========================================================
 * GENERATE VIDEO
 * ========================================================= */

async function generateBratVideo({
    text = 'Halo Guys',
    theme = 'white',
    blur = 0,
    format = 'mp4',
    holdDuration = 1.5
} = {}) {
    const blurAmount = [0, 1, 2, 3].includes(blur) ? blur : 0

    if (!text.trim()) throw new Error('Teks kosong')

    ensureTmpDir()
    await ensureFont()
    await loadEmojiMap()

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'brat-'))

    try {
        const FPS = 60
        const frameStepTime = 1 / FPS
        const tasks = []

        const size = 1000
        const margin = 70
        const padding = 40
        const boxSize = size - margin * 2
        const lineGap = 15
        const maxWidth = boxSize - padding * 2
        const maxHeight = boxSize - padding * 2

        const dummyCanvas = createCanvas(size, size)
        const dummyCtx = dummyCanvas.getContext('2d')

        const { fontSize, wordLayouts } = calculateWordLayout(
            dummyCtx, text, maxWidth, maxHeight, lineGap, margin, padding, boxSize
        )

        const totalWords = wordLayouts.length

        tasks.push({
            wordStates: wordLayouts.map(() => ({ scale: 0, alpha: 0, visible: false })),
            highlightProgress: 0,
            duration: 0.15
        })

        const staggerFrames = 5
        const bounceFramesCount = 28
        const totalBounceFrames = (totalWords - 1) * staggerFrames + bounceFramesCount

        for (let f = 0; f < totalBounceFrames; f++) {
            const wordStates = wordLayouts.map((_, i) => {
                const startFrame = i * staggerFrames
                const currentFrame = f - startFrame

                if (currentFrame < 0) {
                    return { scale: 0, alpha: 0, visible: false }
                } else if (currentFrame >= bounceFramesCount) {
                    return { scale: 1.0, alpha: 1.0, visible: true }
                } else {
                    const prog = currentFrame / (bounceFramesCount - 1)
                    const bounceFactor = easeOutBack(prog)
                    const scale = 0.2 + (1.0 - 0.2) * bounceFactor
                    const alpha = Math.min(1.0, prog * 1.8)
                    return { scale, alpha, visible: true }
                }
            })

            const highlightProgress = (f + 1) / totalBounceFrames

            tasks.push({
                wordStates,
                highlightProgress,
                duration: frameStepTime
            })
        }

        const secondHighlightFrames = 38
        const allVisibleStates = wordLayouts.map(() => ({ scale: 1.0, alpha: 1.0, visible: true }))

        for (let hf = 0; hf < secondHighlightFrames; hf++) {
            const highlightProgress = (hf + 1) / secondHighlightFrames
            tasks.push({
                wordStates: allVisibleStates,
                highlightProgress,
                duration: frameStepTime
            })
        }

        tasks.push({
            wordStates: allVisibleStates,
            highlightProgress: 0,
            duration: holdDuration
        })

        const renderFrame = async (task, index) => {
            const canvas = await renderCanvas({
                wordLayouts,
                fontSize,
                wordStates: task.wordStates,
                theme,
                blurAmount,
                highlightProgress: task.highlightProgress,
                format,
                margin
            })
            const buffer = await canvas.encode('png')
            const framePath = path.join(tmpDir, `frame-${String(index + 1).padStart(5, '0')}.png`)
            fs.writeFileSync(framePath, buffer)
            return { path: framePath, duration: task.duration }
        }

        // render per batch biar RAM Pterodactyl gak jebol (bukan Promise.all semua frame sekaligus)
        const framePaths = []
        for (let i = 0; i < tasks.length; i += RENDER_CONCURRENCY) {
            const batch = tasks.slice(i, i + RENDER_CONCURRENCY)
            const done = await Promise.all(batch.map((task, j) => renderFrame(task, i + j)))
            framePaths.push(...done)
        }

        const quote = p => p.replace(/'/g, "'\\''")
        const manifestLines = []
        for (const fr of framePaths) {
            manifestLines.push(`file '${quote(fr.path)}'`)
            manifestLines.push(`duration ${fr.duration}`)
        }
        manifestLines.push(`file '${quote(framePaths[framePaths.length - 1].path)}'`)

        const concatPath = path.join(tmpDir, 'concat.txt')
        fs.writeFileSync(concatPath, manifestLines.join('\n'))

        const ext = format === 'gif' ? 'gif' : 'mp4'
        const outPath = path.join(tmpDir, `output.${ext}`)
        const execOpts = { maxBuffer: 1024 * 1024 * 50 }

        if (format === 'gif') {
            await execFileAsync('ffmpeg', [
                '-y',
                '-f', 'concat', '-safe', '0', '-i', concatPath,
                '-vf', `fps=${OUTPUT_FPS},scale=${OUTPUT_SIZE}:${OUTPUT_SIZE}:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=64[p];[s1][p]paletteuse=dither=bayer`,
                '-loop', '0',
                outPath
            ], execOpts)
        } else {
            await execFileAsync('ffmpeg', [
                '-y',
                '-f', 'concat', '-safe', '0', '-i', concatPath,
                '-vf', `fps=${OUTPUT_FPS},scale=${OUTPUT_SIZE}:${OUTPUT_SIZE}`,
                '-c:v', 'libx264',
                '-preset', 'fast',
                '-crf', '18',
                '-pix_fmt', 'yuv420p',
                '-movflags', '+faststart',
                outPath
            ], execOpts)
        }

        return fs.readFileSync(outPath)
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }) } catch {}
    }
}

/* =========================================================
 * HANDLER
 * ========================================================= */

// handler = fungsi utama plugin
// m     = objek pesan
// sock  = instance socket Baileys
async function handler(m, { sock }) {
    // Teks dari argumen, atau dari pesan yang di-reply
    const text = (m.text?.trim() || m.quoted?.text?.trim() || '')

    if (!text) {
        return m.reply(
            `🧩 *ʙʀᴀᴛ ᴠɪᴅ ɪᴍᴘᴀᴄᴛ* 🎤\n\n` +
            `> いつき～なかの✨ butuh teksnya dulu dong~ ✨\n\n` +
            `> ${m.prefix}bratvid3 <teks>\n` +
            `> ${m.prefix}bratgif3 <teks> (versi gif)\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> ${m.prefix}bratvid3 Halo Guys`
        )
    }

    if (text.length > MAX_TEXT_LENGTH) {
        return m.reply(
            `❌ *ᴀᴅᴜʜ, ᴛᴇᴋsɴʏᴀ ᴋᴀɴᴛᴏʀ ᴋᴇᴘᴀɴᴊᴀɴɢᴀɴ*\n\n` +
            `> Maksimal ${MAX_TEXT_LENGTH} karakter ya~ (kamu: ${text.length})\n\n` +
            `> Dipendekin dulu ya, いつき～なかの✨ tungguin~ 🎤`
        )
    }

    await m.react('🕕')

    try {
        const format = String(m.command || '').toLowerCase() === 'bratgif3' ? 'gif' : 'mp4'

        const buffer = await generateBratVideo({
            text: text.replace(/\s+/g, ' '),
            theme: 'white',
            format,
            holdDuration: 1.5
        })

        if (!buffer || !buffer.length) throw new Error('Gagal membuat video brat!')

        await sock.sendVideoAsSticker(m.chat, buffer, m, {
            packname: config.sticker?.packname,
            author: config.sticker?.author
        })

        await m.react('✅')
    } catch (error) {
        console.error('[bratvid3] Error:', error)

        await m.react('❌')

        return m.reply(
            `❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n` +
            `> ${error?.message || error}\n\n` +
            `> Coba lagi ya, いつき～なかの✨ janji next take bakal lebih bagus~`
        )
    }
}

// Wajib export config dan handler
module.exports = {
    config: pluginConfig,
    handler
}