const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas')
const axios = require('axios')
const config = require('../../config') // sesuaikan path ke config.js kamu

const pluginConfig = {
    name: ['fakecall'],
    alias: ['fakecallwa', 'wacall'],
    category: 'canvas',
    description: 'Membuat gambar fake call WhatsApp (iOS style, support emoji Apple)',
    usage: '.fakecall <nama> | <durasi>',
    example: '.fakecall Sea | 01:00:39',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

const DEFAULT_AVATAR = config.assets?.images?.['pp-kosong'] || 'https://files.catbox.moe/nwvkbt.png'
const REQUIRED_KEYS = ['template_call', 'Roboto-Bold', 'Roboto-Regular', 'emoji-apple']

const EMOJI_DETECTOR = /(\p{Emoji_Presentation}|\p{Extended_Pictographic})/u
const emojiCache = new Map()
let appleEmojiMap = null
let cache = null // semua aset disimpan di memori, tidak ada yang ditulis ke disk

async function fetchBuffer(url) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 60000
    })
    return Buffer.from(res.data)
}

function assertImage(buf, label) {
    const isPng = buf.slice(0, 4).toString('hex') === '89504e47'
    const isJpg = buf.slice(0, 3).toString('hex') === 'ffd8ff'
    const isWebp = buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP'
    if (!isPng && !isJpg && !isWebp) {
        const preview = buf.slice(0, 100).toString('utf-8').replace(/\s+/g, ' ')
        throw new Error(`${label} bukan gambar (${buf.length} byte). Isi awal: ${preview}`)
    }
}

// buang chunk tambahan (c2pa dll), sisakan chunk inti PNG saja
function stripPngChunks(buf) {
    const KEEP = new Set(['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND'])
    const out = [buf.slice(0, 8)]
    let off = 8
    while (off + 12 <= buf.length) {
        const len = buf.readUInt32BE(off)
        const type = buf.toString('ascii', off + 4, off + 8)
        const end = off + 12 + len
        if (KEEP.has(type)) out.push(buf.slice(off, end))
        off = end
        if (type === 'IEND') break
    }
    return Buffer.concat(out)
}

async function ensureAssets() {
    if (cache) return cache

    const urls = config.assets?.fakecall || {}
    const missing = REQUIRED_KEYS.filter(k => !urls[k])
    if (missing.length) {
        throw new Error(`URL belum diisi di config.assets.fakecall: ${missing.join(', ')}`)
    }

    const [bg, bold, regular, emoji] = await Promise.all(
        REQUIRED_KEYS.map(k => fetchBuffer(urls[k]))
    )

        let bgImg
    try {
        bgImg = await loadImage(bg)
    } catch {
        try {
            bgImg = await loadImage(stripPngChunks(bg))
        } catch (e) {
            throw new Error(`template_call gagal di-decode (${bg.length} byte): ${e.message}`)
        }
    }

    GlobalFonts.register(bold, 'RobotoWA')
    GlobalFonts.register(regular, 'RobotoWA')
    appleEmojiMap = JSON.parse(emoji.toString('utf-8'))

    cache = { bgImg }
    return cache
}

function emojiToUnicode(emoji) {
    return [...emoji].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('-')
}

async function getEmojiImage(emoji) {
    if (emojiCache.has(emoji)) return emojiCache.get(emoji)
    const base = emojiToUnicode(emoji)
    const noFe = base.replace(/-fe0f/gi, '')
    const variants = [
        base,
        noFe,
        `${noFe}-fe0f`,
        base.toUpperCase(),
        noFe.toUpperCase(),
        noFe.toUpperCase() + '-FE0F'
    ]
    let b64 = null
    for (const v of variants) {
        if (appleEmojiMap[v]) { b64 = appleEmojiMap[v]; break }
    }
    if (!b64) return null

    // buang prefix data URI kalau ada
    b64 = String(b64).replace(/^data:image\/[a-z0-9.+-]+;base64,/i, '')

    try {
        const img = await loadImage(Buffer.from(b64, 'base64'))
        emojiCache.set(emoji, img)
        return img
    } catch {
        return null // gagal -> dirender sebagai teks biasa, tidak bikin command gagal
    }
}

function parseTextAndEmojis(textStr) {
    const tokens = []
    const chars = [...textStr]
    let currentText = ''
    for (let i = 0; i < chars.length; i++) {
        if (EMOJI_DETECTOR.test(chars[i])) {
            if (currentText) { tokens.push({ type: 'text', value: currentText }); currentText = '' }
            let emojiVal = chars[i]
            if (chars[i + 1] === '\uFE0F') { emojiVal += chars[i + 1]; i++ }
            tokens.push({ type: 'emoji', value: emojiVal })
        } else {
            currentText += chars[i]
        }
    }
    if (currentText) tokens.push({ type: 'text', value: currentText })
    return tokens
}

function measureTextCustom(ctx, tokens, fontSize) {
    let total = 0
    for (const t of tokens) {
        total += t.type === 'emoji' ? fontSize * 1.05 : ctx.measureText(t.value).width
    }
    return total
}

async function drawTextWithEmojisCenter(ctx, canvasWidth, textStr, yPos, fontSize, fontString) {
    ctx.font = fontString
    ctx.textBaseline = 'top'
    const tokens = parseTextAndEmojis(textStr)
    const totalWidth = measureTextCustom(ctx, tokens, fontSize)
    let currentX = (canvasWidth / 2) - (totalWidth / 2)
    for (const token of tokens) {
        if (token.type === 'emoji') {
            const emojiSize = fontSize * 1.05
            const img = await getEmojiImage(token.value)
            if (img) {
                ctx.drawImage(img, currentX, yPos + (fontSize - emojiSize) / 2, emojiSize, emojiSize)
            } else {
                ctx.fillText(token.value, currentX, yPos)
            }
            currentX += emojiSize
        } else {
            ctx.fillText(token.value, currentX, yPos)
            currentX += ctx.measureText(token.value).width
        }
    }
}

async function getAvatarBuffer(m, sock) {
    if (m.isImage) {
        try { return await m.download() } catch {}
    } else if (m.quoted?.isImage) {
        try { return await m.quoted.download() } catch {}
    }

    let url = DEFAULT_AVATAR
    try {
        url = await sock.profilePictureUrl(m.sender, 'image')
    } catch {}

    try {
        return await fetchBuffer(url)
    } catch {
        return await fetchBuffer(DEFAULT_AVATAR)
    }
}

async function handler(m, { sock }) {
    const text = m.text

    if (!text || !text.includes('|')) {
        return m.reply(
            `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
            `> \`${m.prefix}fakecall <nama> | <durasi>\`\n\n` +
            `> Contoh: \`${m.prefix}fakecall my heart ❤️ | 01:00:39\`\n\n` +
            `💡 *Tips:* Kirim/reply gambar untuk custom avatar`
        )
    }

    const [namaPayload, ...rest] = text.split('|')
    const nama = namaPayload.trim()
    const durasi = rest.join('|').trim()

    if (!nama) return m.reply(`❌ Nama tidak boleh kosong!`)
    if (!durasi) return m.reply(`❌ Durasi tidak boleh kosong!`)

    await m.react('🕕')

    try {
        const assets = await ensureAssets()

const avImg = await loadImage(await getAvatarBuffer(m, sock)).catch(e => { throw new Error('Avatar tidak valid: ' + e.message) })
const bgImg = assets.bgImg

        const canvas = createCanvas(bgImg.width, bgImg.height)
        const ctx = canvas.getContext('2d')

        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height)

        const ppX = canvas.width / 2
        const ppY = canvas.height * 0.50
        const ppRadius = canvas.width * 0.22

        ctx.save()
        ctx.beginPath()
        ctx.arc(ppX, ppY, ppRadius, 0, Math.PI * 2)
        ctx.closePath()
        ctx.clip()
        ctx.drawImage(avImg, ppX - ppRadius, ppY - ppRadius, ppRadius * 2, ppRadius * 2)
        ctx.restore()

        ctx.fillStyle = '#FFFFFF'
        await drawTextWithEmojisCenter(ctx, canvas.width, nama, 75, 42, '700 42px RobotoWA, sans-serif')

        ctx.fillStyle = '#C5C5C5'
        await drawTextWithEmojisCenter(ctx, canvas.width, durasi, 133, 35, '400 35px RobotoWA, sans-serif')

        const outBuf = await canvas.encode('png')

        await sock.sendMessage(m.chat, { image: outBuf }, { quoted: m })

        m.react('📞')
    } catch (err) {
        console.error(err)
        m.react('❌')
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> ${err.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}