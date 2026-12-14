/**
 * Sumber asli : Cewek Brat Maker (ESM)
 * API asli    : global.APIs.deline /maker/cewekbrat
 * WM asli     : by Hilman - Ryo Yamada
 * Penyesuaian : by Sea — untuk Itsuki Bot
 */

const axios = require('axios')

const pluginConfig = {
    name: 'bratcewek',
    alias: ['cewekbrat', 'bratgirl', 'cwgbrat'],
    category: 'maker',
    description: 'Buat gambar cewek brat dari teks',
    usage: '.cewekbrat <teks>',
    example: '.cewekbrat Halo hilman',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const API_BASE = global.APIs?.deline || 'https://api.deline.web.id'

async function handler(m, { sock }) {
    const text = (m.args?.join(' ') || m.text || '').trim()

    if (!text) {
        return m.reply(
            `🎨 *ᴄᴇᴡᴇᴋ ʙʀᴀᴛ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🎨\n\n` +
            `> Masukkan teks buat gambarnya~\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}${m.command} Halo sea\``
        )
    }

    await m.react('🕒')

    try {
        const url = `${API_BASE}/maker/cewekbrat?text=${encodeURIComponent(text)}`
        const { data } = await axios.get(url, {
            responseType: 'arraybuffer',
            timeout: 30000
        })

        await m.react('✅')
        return sock.sendMessage(
            m.chat,
            {
                image: Buffer.from(data),
                caption: `🎨 *ᴄᴇᴡᴇᴋ ʙʀᴀᴛ* 🎨\n\n> _${text}_~ 💕🌸`
            },
            { quoted: m }
        )

    } catch (e) {
        console.error('[cewekbrat]', e.message)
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