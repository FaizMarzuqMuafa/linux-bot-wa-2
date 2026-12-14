const { vamxGet } = require('../../src/lib/vamx')
const axios = require('axios')
const config = require('../../config')

const pluginConfig = {
    name: 'bratvermeil',
    alias: ['bratv', 'bratnime'],
    category: 'sticker',
    description: 'Membuat sticker brat versi Vermeil',
    usage: '.bratvermeil <text>',
    example: '.bratvermeil Jangan lupa makan',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true
}

async function handler(m, { sock }) {
    const text = m.text?.trim()
    
    if (!text) {
        return m.reply(
            `👿 *ʙʀᴀᴛ ᴠᴇʀᴍᴇɪʟ*\n\n` +
            `> Masukkan teks untuk dijadikan sticker.\n\n` +
            `> Contoh: \`${m.prefix}bratvermeil Jangan lupa makan\``
        )
    }
    
    m.react('🎨')
    
    try {
        const bv = await vamxGet('/api/v1/canvas/brat-vermeil', { text })
        await sock.sendImageAsSticker(m.chat, bv.url, m, {
            packname: config.sticker?.packname || 'Ourin-AI',
            author: config.sticker?.author || 'Brat Vermeil'
        })
        
        m.react('✅')
        
    } catch (err) {
        console.error('[Brat Vermeil]', err)
        m.react('❌')
        m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Maaf, sedang ada gangguan pada server.\n> ${err.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}
