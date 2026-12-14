const { live3d } = require('../../src/scraper/seaart')

const pluginConfig = {
    name: 'itsukibanana',
    alias: [],
    category: 'ai',
    description: 'Edit gambar dengan AI menggunakan prompt (nano-banana)',
    usage: '.itsukibanana <prompt>',
    example: '.itsukibanana make it anime style',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const prompt = m.args.join(' ').trim()

    if (!prompt) {
        return m.reply(
            `🍌 *OURIN BANANA SUPER*\n\n` +
            `> Edit gambar dengan AI\n\n` +
            `\`Contoh: ${m.prefix}itsukibanana make it anime style\`\n\n` +
            `> Reply atau kirim gambar dengan caption`
        )
    }

    const isImage = m.isImage || (m.quoted && m.quoted.isImage)
    if (!isImage) {
        return m.reply(`🍌 *ɴᴀɴᴏ ʙᴀɴᴀɴᴀ*\n\n> Reply atau kirim gambar dengan caption`)
    }

    m.react('🕕')

    try {
        let mediaBuffer
        if (m.isImage && m.download) {
            mediaBuffer = await m.download()
        } else if (m.quoted && m.quoted.isImage && m.quoted.download) {
            mediaBuffer = await m.quoted.download()
        }

        if (!mediaBuffer || !Buffer.isBuffer(mediaBuffer)) {
            m.react('❌')
            return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Gagal mengunduh gambar`)
        }

        const { image: resultBuffer } = await live3d(mediaBuffer, prompt)

        await sock.sendMessage(
            m.chat,
            { image: resultBuffer, caption: `✨ *DONE!* ✨\n\n🍌 Gambarnya udah di-edit sama Banana AI~ Keren kan? ⭐` },
            { quoted: m }
        )

        m.react('✅')

    } catch (error) {
        m.react('❌')
        console.error('[itsukibanana] ERROR:', error)
        m.reply(
            `🍀 *Waduhh, sepertinya ini ada kendala*\n` +
            `> ${error?.message || String(error)}\n` +
            `Silahkan coba lagi nanti, dimohon jangan spam`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}