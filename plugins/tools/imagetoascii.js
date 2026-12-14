/**
╭┈┈⬡「 🎤 ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ ʙᴏᴛ 」
┊ ✧ Name     : Image To ASCII
┊ ✧ Category : tools
┊ ✧ Author   : 𝐍𝐚𝐤𝐚𝐧𝐨™
┊ ✧ Version  : 2.0.0
┊ ✧ Created  : 2026-11-30
┊ ✧ Base     : Itsuki Bot (CJS)
┊ ✧ Command  : .imagetoascii / .imagetoasci / .imgascii / .ascii
┊ ✧ Desc     : Ubah gambar (reply, caption, atau URL) jadi seni ASCII
┊ ✧ Source   : image_to_ascii.py (buatan sendiri, Sea1Itsuki)
╰┈┈┈┈┈┈┈┈⬡
**/

const sharp = require('sharp')

const pluginConfig = {
    name: 'imagetoascii',
    alias: ['imagetoasci', 'imgascii', 'ascii'],
    category: 'tools',
    description: 'Ubah gambar jadi seni ASCII',
    usage: '.imagetoascii [normal|detail|super|emoji] [lebar] [invert] [url]',
    example: '.imagetoascii detail 40 invert',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    isAdmin: false,
    isBotAdmin: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

// ============================================================
// KONSTANTA
// ============================================================
const TIMEOUT_MS = 30000
const DEFAULT_WIDTH = 40
const EMOJI_DEFAULT_WIDTH = 20
const MODES = ['normal', 'detail', 'super', 'emoji']

// Gelap -> terang. Spasi tengah dibuang, backtick dibuang (bisa nutup code block WA)
const ASCII_CHARS = "@#$WMNQEHUGDPOXSFAZCYTVBKJRLI!;:+*=~-,.' "

const MODE_CFG = {
    normal: { ratio: 0.55, gamma: 0.82, contrast: 1.35, sigma: 0.8, dither: false },
    detail: { ratio: 0.53, gamma: 0.72, contrast: 1.55, sigma: 1.2, dither: true },
    super: { ratio: 0.52, gamma: 0.65, contrast: 1.8, sigma: 1.5, dither: true }
}

const EMOJI_PALETTE = [
    ['❤️', 255, 40, 40], ['🟥', 230, 30, 30], ['🍎', 220, 40, 30], ['🍓', 220, 30, 50],
    ['🌹', 200, 40, 60], ['🍒', 180, 30, 40], ['🦀', 220, 60, 40],
    ['🟧', 255, 130, 20], ['🍊', 255, 140, 20], ['🎃', 240, 120, 20], ['🥕', 240, 130, 30], ['🦊', 230, 100, 30],
    ['🟨', 255, 220, 20], ['💛', 255, 220, 40], ['🌟', 255, 210, 30], ['⭐', 255, 220, 40], ['🍋', 240, 230, 40], ['🌻', 240, 200, 30],
    ['🟩', 40, 190, 60], ['💚', 40, 200, 70], ['🍀', 40, 170, 60], ['🌿', 50, 160, 70], ['🌲', 30, 110, 50], ['🥦', 50, 150, 60],
    ['🩵', 80, 210, 230], ['💎', 80, 210, 240], ['🐬', 60, 180, 220], ['🌊', 50, 170, 230],
    ['🟦', 40, 100, 220], ['💙', 40, 100, 230], ['🔵', 40, 100, 220], ['🧢', 50, 100, 180], ['🐳', 40, 120, 200],
    ['🟪', 140, 60, 210], ['💜', 150, 70, 220], ['🍇', 120, 50, 160], ['🔮', 130, 60, 190],
    ['🩷', 255, 120, 170], ['💗', 255, 100, 160], ['🌸', 255, 150, 190], ['🌷', 230, 100, 150],
    ['🟫', 130, 80, 40], ['🤎', 130, 80, 50], ['🐻', 130, 80, 50], ['🍫', 100, 50, 30],
    ['⬜', 245, 245, 245], ['🤍', 245, 245, 245], ['☁️', 235, 240, 245], ['❄️', 230, 245, 255],
    ['🩶', 150, 150, 160], ['⚙️', 130, 135, 140], ['🗿', 120, 120, 115],
    ['⬛', 20, 20, 20], ['🖤', 15, 15, 15], ['♟️', 25, 25, 25],
    ['🤡', 230, 220, 200], ['👽', 100, 210, 100], ['👻', 230, 230, 240], ['💀', 190, 190, 180],
    ['🦼', 100, 100, 100], ['🚡', 100, 130, 160], ['🇧🇹', 200, 30, 30]
]

// ============================================================
// HELPER
// ============================================================
const clamp = (v, lo = 0, hi = 255) => (v < lo ? lo : v > hi ? hi : v)

const isUrl = s => /^https?:\/\/[^\s]+$/i.test(s || '')

function withTimeout(promise, ms, label) {
    let t
    const timer = new Promise((_, rej) => {
        t = setTimeout(() => rej(new Error((label || 'proses') + ' timeout')), ms)
    })
    return Promise.race([promise, timer]).finally(() => clearTimeout(t))
}

const IMAGE_RE = /^image\/(jpe?g|png|webp)/i
function isImageTarget(x) {
    if (!x) return false
    if (x.isImage || x.type === 'imageMessage' || x.mtype === 'imageMessage') return true
    return IMAGE_RE.test(x.mimetype || x.msg?.mimetype || '')
}

function parseArgs(text) {
    let mode = 'super'
    let width = null
    let invert = false
    let url = null
    for (const t of text.split(/\s+/).filter(Boolean)) {
        const l = t.toLowerCase()
        if (isUrl(t)) url = t
        else if (MODES.includes(l)) mode = l
        else if (l === 'invert' || l === 'inv') invert = true
        else if (/^\d+$/.test(l)) width = parseInt(l, 10)
    }
    const isEmoji = mode === 'emoji'
    const [min, max] = isEmoji ? [8, 1000] : [20, 1000]
    width = width == null ? (isEmoji ? EMOJI_DEFAULT_WIDTH : DEFAULT_WIDTH) : clamp(width, min, max)
    return { mode, width, invert, url }
}

async function fetchImage(url) {
    const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    if (!res.ok) throw new Error('Gagal ambil gambar (' + res.status + ')')
    return Buffer.from(await res.arrayBuffer())
}

async function getSize(buffer) {
    const meta = await sharp(buffer, { failOn: 'none' }).metadata()
    let w = meta.width
    let h = meta.pageHeight || meta.height
    if (meta.orientation >= 5) [w, h] = [h, w]
    if (!w || !h) throw new Error('Ukuran gambar tidak terbaca')
    return { w, h }
}

// ============================================================
// ASCII TEKS
// ============================================================
function tone(px, { gamma, contrast }, invert) {
    const n = px.length

    // autocontrast, buang 1% paling gelap & terang
    const hist = new Uint32Array(256)
    for (let i = 0; i < n; i++) hist[px[i] | 0]++
    const cut = n * 0.01
    let lo = 0
    let hi = 255
    let acc = 0
    for (; lo < 255; lo++) { acc += hist[lo]; if (acc > cut) break }
    acc = 0
    for (; hi > 0; hi--) { acc += hist[hi]; if (acc > cut) break }
    if (hi > lo) {
        const s = 255 / (hi - lo)
        for (let i = 0; i < n; i++) px[i] = clamp((px[i] - lo) * s)
    }

    // gamma
    for (let i = 0; i < n; i++) px[i] = clamp(255 * Math.pow(px[i] / 255, gamma))

    // contrast di sekitar rata-rata
    let sum = 0
    for (let i = 0; i < n; i++) sum += px[i]
    const mean = sum / n
    for (let i = 0; i < n; i++) px[i] = clamp(mean + contrast * (px[i] - mean))

    // brightness + invert
    for (let i = 0; i < n; i++) {
        const v = clamp(px[i] * 1.05)
        px[i] = invert ? 255 - v : v
    }
}

// Floyd-Steinberg, hasilnya langsung index karakter
function quantize(px, w, h, levels, dither) {
    const max = levels - 1
    const step = 255 / max
    const idx = new Uint8Array(w * h)
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const i = y * w + x
            const old = px[i]
            const q = clamp(Math.round(old / step), 0, max)
            idx[i] = q
            if (!dither) continue
            const err = old - q * step
            if (x + 1 < w) px[i + 1] += (err * 7) / 16
            if (y + 1 < h) {
                if (x > 0) px[i + w - 1] += (err * 3) / 16
                px[i + w] += (err * 5) / 16
                if (x + 1 < w) px[i + w + 1] += err / 16
            }
        }
    }
    return idx
}

async function imageToAscii(buffer, { mode, width, invert }) {
    const cfg = MODE_CFG[mode]
    const { w, h } = await getSize(buffer)
    const newH = Math.max(1, Math.floor(h * (width / w) * cfg.ratio))

    const { data, info } = await sharp(buffer, { failOn: 'none' })
        .rotate()
        .flatten({ background: '#ffffff' })
        .resize(width, newH, { fit: 'fill', kernel: 'lanczos3' })
        .greyscale()
        .sharpen(cfg.sigma)
        .raw()
        .toBuffer({ resolveWithObject: true })

    const ch = info.channels
    const n = info.width * info.height
    const px = new Float32Array(n)
    for (let i = 0; i < n; i++) px[i] = data[i * ch]

    tone(px, cfg, invert)
    const idx = quantize(px, info.width, info.height, ASCII_CHARS.length, cfg.dither)

    const lines = []
    for (let y = 0; y < info.height; y++) {
        let line = ''
        for (let x = 0; x < info.width; x++) line += ASCII_CHARS[idx[y * info.width + x]]
        lines.push(line.replace(/\s+$/, ''))
    }
    return { art: lines.join('\n'), rows: info.height }
}

// ============================================================
// EMOJI ART
// ============================================================
const emojiCache = new Map()
function closestEmoji(r, g, b) {
    const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2)
    const hit = emojiCache.get(key)
    if (hit) return hit
    let best = '⬛'
    let bestDist = Infinity
    for (const [e, er, eg, eb] of EMOJI_PALETTE) {
        const d = (r - er) ** 2 + (g - eg) ** 2 + (b - eb) ** 2
        if (d < bestDist) { bestDist = d; best = e }
    }
    emojiCache.set(key, best)
    return best
}

async function imageToEmoji(buffer, width) {
    const { w, h } = await getSize(buffer)
    const newH = Math.max(1, Math.floor(h * (width / w)))

    const { data, info } = await sharp(buffer, { failOn: 'none' })
        .rotate()
        .flatten({ background: '#ffffff' })
        .resize(width, newH, { fit: 'fill', kernel: 'lanczos3' })
        .raw()
        .toBuffer({ resolveWithObject: true })

    const ch = info.channels
    const lines = []
    for (let y = 0; y < info.height; y++) {
        let line = ''
        for (let x = 0; x < info.width; x++) {
            const o = (y * info.width + x) * ch
            const r = data[o]
            const g = ch >= 3 ? data[o + 1] : r
            const b = ch >= 3 ? data[o + 2] : r
            line += closestEmoji(r, g, b)
        }
        lines.push(line)
    }
    return { art: lines.join('\n'), rows: info.height }
}

// ============================================================
// HANDLER UTAMA
// ============================================================
async function handler(m, ctx) {
    const { sock } = ctx
    const prefix = m.prefix || '.'
    const text = String(ctx.text ?? m.text ?? '').trim()
    const { mode, width, invert, url } = parseArgs(text)
    const target = isImageTarget(m.quoted) ? m.quoted : isImageTarget(m) ? m : null

    if (!target && !url) {
        return m.reply(
            '🖼️ *ɪᴍᴀɢᴇ ᴛᴏ ᴀsᴄɪɪ* 🎤\n\n' +
            '> いつき～なかの✨ butuh gambarnya dulu dong~ ✨\n\n' +
            '╭┈┈⬡「 📋 ᴄᴀʀᴀ ᴘᴀᴋᴀɪ 」\n' +
            '┃ ◦ Reply gambar: `' + prefix + 'ascii`\n' +
            '┃ ◦ Kirim gambar + caption: `' + prefix + 'ascii`\n' +
            '┃ ◦ Pakai URL: `' + prefix + 'ascii <url>`\n' +
            '┃\n' +
            '┃ ◦ Mode: normal, detail, super (default), emoji\n' +
            '┃ ◦ Lebar: 20-1000 (emoji 8-1000)\n' +
            '┃ ◦ invert: buat tema gelap\n' +
            '┃ ◦ Contoh: `' + prefix + 'ascii detail 40 invert`\n' +
            '╰┈┈⬡'
        )
    }

    await m.react('🕕')

    try {
        const buffer = target
            ? await withTimeout(target.download(), TIMEOUT_MS, 'download media')
            : await withTimeout(fetchImage(url), TIMEOUT_MS, 'ambil gambar')
        if (!buffer?.length) throw new Error('Gagal mengunduh gambar')

        const isEmoji = mode === 'emoji'
        const { art, rows } = isEmoji
            ? await imageToEmoji(buffer, width)
            : await imageToAscii(buffer, { mode, width, invert })
        if (!art.trim()) throw new Error('Hasil ASCII kosong')

        const info =
            '✨ *ɪᴍᴀɢᴇ ᴛᴏ ᴀsᴄɪɪ* 🎤\n\n' +
            '╭┈┈⬡\n' +
            '┃ ◦ Mode   : *' + mode.toUpperCase() + '*\n' +
            '┃ ◦ Width  : *' + width + '*\n' +
            '┃ ◦ Baris  : *' + rows + '*\n' +
            (isEmoji ? '' : '┃ ◦ Invert : *' + (invert ? 'YA' : 'TIDAK') + '*\n') +
            '╰┈┈⬡\n\n' +
            '> Nih hasilnya, いつき～なかの✨ udah gambarin buat kamu~ 💖\n' +
            '「いつき～なかの✨」'

            const tag = isEmoji ? 'emoji' : 'ascii-' + mode
        await sock.sendMessage(m.chat, {
            document: Buffer.from('\ufeff' + art, 'utf-8'),
            mimetype: 'text/plain',
            fileName: tag + '-' + width + '.txt',
            caption: info
        }, { quoted: m })

        await m.react('✅')
    } catch (error) {
        console.error('[imagetoascii] Error:', error)
        await m.react('❌')
        const msg = /unsupported image format|Input buffer/i.test(error.message)
            ? 'Format gambar tidak didukung (pakai JPG, PNG, atau WEBP)'
            : error.message
        return m.reply(
            '❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n' +
            '> ' + msg + '\n\n' +
            '> Coba lagi ya, いつき～なかの✨ janji next take bakal lebih bagus~'
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}