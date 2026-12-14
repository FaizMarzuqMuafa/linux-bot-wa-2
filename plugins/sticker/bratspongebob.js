/**
 * Sumber asli : SpongeBob Brat Meme (ESM)
 * WM asli     : 'ʀyᴏ ʏᴀᴍᴀᴅᴀ - ᴍᴅ' | 'ʙʏ ʜɪʟᴍᴀɴ'
 * Penyesuaian : by Sea — untuk Itsuki Bot
 */

const { createCanvas, loadImage } = require('@napi-rs/canvas')
const sharp = require('sharp')
const config = require('../../config')
const { addExifToWebp } = require('../../src/lib/exif')

const pluginConfig = {
    name: 'bratspongebob',
    alias: ['bratsbb', 'spongebobbrat', 'sbrat'],
    category: 'sticker',
    description: 'Buat sticker SpongeBob Brat meme dari teks',
    usage: '.bratspongebob <teks>',
    example: '.bratspongebob halo hilman',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const IMAGE_URL = 'https://img1.pixhost.to/images/11791/687260942_vynaa-valerie.jpg'

function wrapLines(ctx, text, maxWidth) {
    const words = String(text).split(/\s+/)
    const lines = []
    let line = ''
    for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' '
        if (ctx.measureText(testLine).width > maxWidth && i > 0) {
            lines.push(line.trimEnd())
            line = words[i] + ' '
        } else {
            line = testLine
        }
    }
    if (line.trim()) lines.push(line.trimEnd())
    return lines
}

async function handler(m, { sock }) {
    const text = (m.args?.join(' ') || m.text || '').trim()

    if (!text) {
        return m.reply(
            `🧽 *ʙʀᴀᴛ sᴘᴏɴɢᴇʙᴏʙ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🧽\n\n` +
            `> Masukkan teks buat stiker-nya~\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}${m.command} halo sea\``
        )
    }

    await m.react('🕒')

    try {
        const res = await fetch(IMAGE_URL, {
            signal: AbortSignal.timeout(15000)
        })
        if (!res.ok) throw new Error(`Gagal fetch gambar: HTTP ${res.status}`)

        const buffer = Buffer.from(await res.arrayBuffer())
        const img = await loadImage(buffer)

        const canvas = createCanvas(img.width, img.height)
        const ctx = canvas.getContext('2d')

        ctx.drawImage(img, 0, 0, img.width, img.height)

        const boardX = img.width * 0.55
        const boardY = img.height * 0.18
        const boardW = img.width * 0.35
        const boardH = img.height * 0.42

        let fontSize = 52
        let lines = []
        while (fontSize > 16) {
            ctx.font = `bold ${fontSize}px Arial`
            lines = wrapLines(ctx, text, boardW)
            const totalHeight = lines.length * (fontSize + 6)
            if (totalHeight <= boardH) break
            fontSize--
        }

        ctx.font = `bold ${fontSize}px Arial`
        ctx.fillStyle = '#000000'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'top'

        const lineHeight = fontSize + 6
        const centerX = boardX + boardW / 2
        lines.forEach((l, i) => {
            ctx.fillText(l, centerX, boardY + i * lineHeight)
        })

        const pngBuffer = canvas.toBuffer('image/png')

        let webpBuffer = await sharp(pngBuffer)
            .resize(512, 512, { fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 90 })
            .toBuffer()

        webpBuffer = await addExifToWebp(webpBuffer, {
            packname: config.bot?.name || 'Itsuki',
            author: config.owner?.name || 'SeaPRST'
        })

        await m.react('✅')
        return sock.sendMessage(
            m.chat,
            { sticker: webpBuffer },
            { quoted: m }
        )

    } catch (e) {
        console.error('[bratspongebob]', e)
        await m.react('💔')
        return m.reply(
            `💔 *ɢᴀɢᴀʟ ʙᴜᴀᴛ sᴛɪᴋᴇʀ*\n\n` +
            `> _${e.message}_\n\n` +
            `> Coba lagi nanti ya~ 💕`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}