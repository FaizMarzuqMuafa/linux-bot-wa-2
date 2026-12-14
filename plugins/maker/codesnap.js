/**
 * Sumber asli : codesnap — Maker
 * API asli    : global.APIs.faa /faa/codesnap
 * Penyesuaian : by Sea — untuk Itsuki Bot
 */

const pluginConfig = {
    name: 'codesnap',
    alias: ['snapcode', 'codescreenshot'],
    category: 'maker',
    description: 'Buat gambar screenshot kode program dari teks',
    usage: '.codesnap <kode>',
    example: '.codesnap const a = 1;',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

// FIX: pakai domain api-faa.my.id sesuai yang ada di src/scraper/nanobanana.js
const API_BASE = global.APIs?.faa || 'https://api-faa.my.id'

async function handler(m, { sock }) {
    const text = (m.args?.join(' ') || m.text || '').trim()

    if (!text) {
        return m.reply(
            `💻 *ᴄᴏᴅᴇsɴᴀᴘ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 💻\n\n` +
            `> Masukkan kode yang mau di-screenshot~\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}${m.command} const a = 1;\``
        )
    }

    await m.react('🕒')

    try {
        const url = `${API_BASE}/faa/codesnap?text=${encodeURIComponent(text)}`
        
        const res = await fetch(url, {
            signal: AbortSignal.timeout(30000)
        })
        
        if (!res.ok) throw new Error(`HTTP ${res.status}`)

        const buffer = Buffer.from(await res.arrayBuffer())

        await m.react('✨')
        return sock.sendMessage(
            m.chat,
            {
                image: buffer,
                caption: `💻 *ᴄᴏᴅᴇsɴᴀᴘ* 💻\n\n> _Kode berhasil di-screenshot_~ 💕🌸`
            },
            { quoted: m }
        )

    } catch (e) {
        console.error('[codesnap]', e)
        await m.react('💔')
        return m.reply(
            `💔 *ɢᴀɢᴀʟ ʙᴜᴀᴛ sᴄʀᴇᴇɴsʜᴏᴛ*\n\n` +
            `> _${e.message}_\n\n` +
            `> Coba lagi nanti ya~ 💕`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}