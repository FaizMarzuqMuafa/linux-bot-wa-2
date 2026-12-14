/**
 * Sumber asli : fake gc ios — Canvas
 * Creator     : Rin imup
 * Link        : https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w
 * Note asli   : Jangan hapus wm ya ,kalo ketauan hapus otw viral😂
 * Penyesuaian : by Sea — untuk Itsuki Bot
 */

const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas')
const axios = require('axios')
const sharp = require('sharp')

const pluginConfig = {
    name: 'fakegc',
    alias: ['fakegrup', 'fakegcios', 'fgc'],
    category: 'canvas',
    description: 'Buat gambar fake grup iOS dari teks dan foto profil',
    usage: 'reply foto + .fakegc <nama grup>|<jumlah anggota>',
    example: '.fakegc Itsuki Bot Information | 2 anggota',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const BG_URL = 'https://raw.githubusercontent.com/ryyntwx/Image-rinn/refs/heads/main/IMG-20260825-WA0312.jpg'

const FONTS = [
    { url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-Black.ttf', family: 'InterBlack' },
    { url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-Medium.ttf', family: 'InterMedium' }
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
    if (global.__fakeGcBgUri) return global.__fakeGcBgUri

    for (const f of FONTS) {
        try {
            const buf = await dlBuf(f.url)
            if (buf.length > 1000) GlobalFonts.register(buf, f.family)
        } catch (e) {
            console.warn('[fakegc] gagal load font', f.family, e.message)
        }
    }

    const rawBg = await dlBuf(BG_URL)
    const cleanPng = await sharp(rawBg).png().toBuffer()
    global.__fakeGcBgUri = `data:image/png;base64,${cleanPng.toString('base64')}`

    return global.__fakeGcBgUri
}

async function handler(m, { sock }) {
    const q = m.quoted || m
    const type = q.type || q.mtype || m.type || ''
    
    // Perbaikan deteksi gambar
    const isImage = /image/i.test(type) ||
        q.message?.imageMessage ||
        m.message?.imageMessage

    if (!isImage) {
        return m.reply(
            `*Format Salah!*\n\n` +
            `> Reply/kirim foto profil grup lalu beri teks:\n` +
            `> \`${m.prefix}${m.command} Nama Grup | Jumlah Anggota\`\n\n` +
            `*Contoh:*\n` +
            `> \`${m.prefix}${m.command} Itsuki Bot Information | 2 anggota\``
        )
    }

    const text = (m.args?.join(' ') || m.text || '').trim()
    if (!text) {
        return m.reply(
            `*Format Teks Kosong!*\n\n` +
            `> \`${m.prefix}${m.command} Nama Grup | Jumlah Anggota\`\n` +
            `> _Contoh: ${m.prefix}${m.command} Itsuki Bot Information | 2 anggota_`
        )
    }

    const [namaInput, anggotaInput] = text.split('|').map(v => v ? v.trim() : '')
    if (!namaInput || !anggotaInput) {
        return m.reply(
            `*Input Tidak Lengkap!*\n\n` +
            `> Wajib pakai pemisah \`|\`\n` +
            `> _Contoh: ${m.prefix}${m.command} Itsuki Bot Information | 2 anggota_`
        )
    }

    await m.react('🕒')

    try {
        const bgUri = await ensureAssets()
        const ppBuffer = await q.download()

        if (!ppBuffer) throw new Error('Gagal mengunduh foto profil')

        const bgImg = await loadImage(bgUri)
        const ppImg = await loadImage(ppBuffer)

        const canvas = createCanvas(bgImg.width, bgImg.height)
        const ctx = canvas.getContext('2d')

        ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height)

        // PP bulat
        ctx.save()
        ctx.beginPath()
        ctx.arc(538, 362, 162, 0, Math.PI * 2, true)
        ctx.closePath()
        ctx.clip()
        ctx.drawImage(ppImg, 538 - 162, 362 - 162, 162 * 2, 162 * 2)
        ctx.restore()

        // Nama GC
        ctx.fillStyle = '#FFFFFF'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.font = `900 64px InterBlack, sans-serif`
        ctx.fillText(namaInput, 540, 602)

        // Anggota
        const prefixText = "Grup • "
        ctx.font = `500 37px InterMedium, sans-serif`
        const prefixWidth = ctx.measureText(prefixText).width
        const totalWidth = prefixWidth + ctx.measureText(anggotaInput).width
        const startX = 548 - (totalWidth / 2)

        ctx.fillStyle = '#8E8E93'
        ctx.textAlign = 'left'
        ctx.fillText(prefixText, startX, 684)

        ctx.fillStyle = '#34C759'
        ctx.fillText(anggotaInput, startX + prefixWidth, 684)

        const outBuf = canvas.toBuffer('image/png')

        await m.react('✅')
        return sock.sendMessage(
            m.chat,
            {
                image: outBuf,
                caption: `— *ꜰᴀᴋᴇ ɢᴄ ɪᴏs* —\n\n✎ *Grup :* ${namaInput}\n✎ *Anggota :* ${anggotaInput}`
            },
            { quoted: m }
        )

    } catch (e) {
        console.error('[fakegc]', e)
        await m.react('💔')
        return m.reply(
            `💔 *ɢᴀɢᴀʟ ʙᴜᴀᴛ ɢᴀᴍʙᴀʀ*\n\n` +
            `> _${e.message}_\n\n` +
            `> Coba lagi nanti ya~ 💕`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}