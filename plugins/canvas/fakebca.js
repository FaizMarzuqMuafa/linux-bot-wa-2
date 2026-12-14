/**
 * Sumber asli : fake bca — Canvas
 * Creator     : Rin imup lucu🤤
 * Link        : https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w
 * Note asli   : Jangan hapus wm ya hargai dari sumber share nya...
 * Penyesuaian : by Sea — untuk Itsuki Bot
 */

const axios = require('axios')
const sharp = require('sharp')
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas')

const pluginConfig = {
    name: 'fakebca',
    alias: ['bca', 'faketransferbca', 'bukabca'],
    category: 'canvas',
    description: 'Buat gambar fake bukti transfer BCA',
    usage: '.fakebca <nama>|<rekening>|<saldo>',
    example: '.fakebca RIN IMUP|111 - 222 - 3333|1,000,000',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

const BG_URL = 'https://raw.githubusercontent.com/ryyntwx/allimagerin/refs/heads/main/F1.png'

const FONTS = [
    { url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-SemiBold.ttf', family: 'PoppinsBca' },
    { url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-Medium.ttf',   family: 'InterMediumBca' },
    { url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-Bold.ttf',     family: 'InterBoldBca' }
]

async function dlBuf(url) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 30000
    })
    return Buffer.from(res.data)
}

async function ensureAssets() {
    // Kalau udah ada di cache (string base64), langsung balikin
    if (global.__bcaBgUri) return global.__bcaBgUri

    // 1. Siapin Font
    for (const f of FONTS) {
        try {
            const buf = await dlBuf(f.url)
            if (buf.length > 1000) GlobalFonts.register(buf, f.family)
        } catch (e) {
            console.warn('[fakebca] gagal load font', f.family)
        }
    }

    // 2. Siapin Background
    const raw = await dlBuf(BG_URL)
    // Strip metadata C2PA pakai sharp, lalu ubah ke base64 string
    const cleanPng = await sharp(raw).png().toBuffer()
    
    // Simpan sebagai Data URI di cache
    global.__bcaBgUri = `data:image/png;base64,${cleanPng.toString('base64')}`
    
    return global.__bcaBgUri
}

async function handler(m, { sock }) {
    const raw = (m.args?.join(' ') || m.text || '').trim()

    if (!raw) {
        return m.reply(`Format: nama|rekening|saldo\nContoh: ${m.prefix}${m.command} SEA|111 - 222 - 3333|1,000,000`)
    }

    const parts = raw.split('|').map(s => s.trim())
    if (parts.length < 3 || parts.some(p => !p)) {
        return m.reply(`❌ Format salah! Wajib pakai pemisah \`|\` untuk 3 field.`)
    }

    const [namaPayload, rekPayload, saldoPayload] = parts
    const txtNama  = namaPayload.toUpperCase()
    const txtRek   = rekPayload
    const txtSaldo = saldoPayload

    await m.react('🕒')

    try {
        const bgUri = await ensureAssets()

        // loadImage sekarang menerima string Data URI, bukan Buffer
        const bgImg = await loadImage(bgUri)
        const canvas = createCanvas(bgImg.width, bgImg.height)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height)

        ctx.textAlign = 'left'
        ctx.textBaseline = 'top'

        ctx.fillStyle = '#FFFFFF'
        ctx.font = '600 27px PoppinsBca'
        ctx.fillText(txtNama, 127, 56)

        ctx.fillStyle = '#FFFFFF'
        ctx.font = '500 28px InterMediumBca'
        ctx.fillText(txtRek, 211, 219)

        ctx.fillStyle = '#4F4F4F'
        ctx.font = '700 43px InterBoldBca'
        ctx.fillText(txtSaldo, 156, 361)

        const outBuf = await canvas.encode('png')

        await m.react('✅')
        return sock.sendMessage(
            m.chat,
            {
                image: outBuf,
                caption: `🏦 *ꜰᴀᴋᴇ ʙᴄᴀ* 🏦\n\n> _${txtNama} • ${txtRek} • ${txtSaldo}_~ 💕🌸`
            },
            { quoted: m }
        )

    } catch (err) {
        console.error('[fakebca]', err)
        await m.react('💔')
        return m.reply(`💔 Gagal: _${err.message}_`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}