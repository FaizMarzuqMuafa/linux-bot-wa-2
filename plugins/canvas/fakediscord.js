/**
 * Sumber asli : Fake Discord Chat — Canvas
 * Creator     : https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w
 * Note asli   : ⚠️ _Note_ ⚠️ jangan hapus wm ini banggg
 * Penyesuaian : by Sea — untuk Itsuki Bot
 */

const { createCanvas, loadImage } = require('@napi-rs/canvas')
const moment = require('moment-timezone')

const pluginConfig = {
    name: 'fakediscord',
    alias: ['fdc', 'fakediscoard', 'fakedc'],
    category: 'canvas',
    description: 'Buat gambar chat Discord palsu dari teks',
    usage: '.fdc <username>|<pesan>|<url_pp>',
    example: '.fdc Sea|Halo dunia|https://example.com/pp.jpg',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const text = (m.args?.join(' ') || m.text || '').trim()

    if (!text || !text.includes('|')) {
        return m.reply(
            `🧙‍♂️ *Mantra belum lengkap!*\n\n` +
            `*Format:*\n` +
            `> \`${m.prefix}${m.command} username|pesan|url_pp\`\n\n` +
            `*Contoh:*\n` +
            `> \`${m.prefix}${m.command} Sea|Halo dunia|\``
        )
    }

    const [username, pesan, ppUrl] = text.split('|').map(v => v.trim())

    if (!username || !pesan) {
        return m.reply(
            `⚠️ *Format salah!*\n\n` +
            `> Wajib ada username dan pesan dipisah \`|\`\n` +
            `> \`${m.prefix}${m.command} username|pesan|url_pp\``
        )
    }

    await m.react('🕒')

    try {
        // ── Load Avatar ──────────────────────────────────────────────
        let avatarImg = null
        if (ppUrl) {
            try {
                // Coba download PP dari user (kalau ada)
                avatarImg = await loadImage(ppUrl)
            } catch (e) {
                console.warn('[fakediscord] Gagal load URL PP user:', e.message)
            }
        }

        const waktu = moment().tz('Asia/Jakarta').format('HH:mm:ss')

        const canvas = createCanvas(900, 200)
        const ctx = canvas.getContext('2d')

        // Background Discord dark mode
        ctx.fillStyle = '#2f3136'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        // Avatar (Bulat)
        ctx.save()
        ctx.beginPath()
        ctx.arc(60, 60, 40, 0, Math.PI * 2)
        ctx.closePath()

        if (avatarImg) {
            // Kalau PP user berhasil didownload
            ctx.clip()
            ctx.drawImage(avatarImg, 20, 20, 80, 80)
        } else {
            // Kalau kosong / gagal (Anti socket hang up)
            ctx.fillStyle = '#5865F2' // Warna khas Discord (Blurple)
            ctx.fill()
            ctx.font = 'bold 36px Sans'
            ctx.fillStyle = '#ffffff'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            // Ambil huruf pertama dari username
            ctx.fillText(username.charAt(0).toUpperCase(), 60, 60)
            ctx.textAlign = 'left' // Reset align
            ctx.textBaseline = 'alphabetic' // Reset baseline
        }
        ctx.restore()

        // Username
        ctx.font = 'bold 22px Sans'
        ctx.fillStyle = '#ffffff'
        ctx.fillText(username, 120, 55)

        const usernameWidth = ctx.measureText(username).width

        // Timestamp
        ctx.font = '12px Sans'
        ctx.fillStyle = '#72767d'
        ctx.fillText(`Today at ${waktu} WIB`, 120 + usernameWidth + 10, 55)

        // Pesan
        ctx.font = '20px Sans'
        ctx.fillStyle = '#dcddde'
        ctx.fillText(pesan, 120, 85)

        const buffer = canvas.toBuffer('image/png')

        await m.react('✅')
        return sock.sendMessage(
            m.chat,
            {
                image: buffer,
                caption: `✅ *ꜰᴀᴋᴇ ᴅɪsᴄᴏʀᴅ* ✅\n\n> _Jadi nih bang fake Discord-nya!_~ 💕🌸`
            },
            { quoted: m }
        )

    } catch (e) {
        console.error('[fakediscord]', e)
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