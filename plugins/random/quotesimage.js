const { vamxGet } = require('../../src/lib/vamx')
const axios = require('axios')
const config = require('../../config')
const { f } = require('../../src/lib/undici')

const NEOXR_APIKEY = config.APIkey?.neoxr || 'Milik-Bot-OurinMD'

const pluginConfig = {
    name: 'quotesimage',
    alias: ['quoteimg', 'quotes-image', 'qimg'],
    category: 'random',
    description: 'Random quotes image',
    usage: '.quotesimage',
    example: '.quotesimage',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    m.react('🕕')
    
    try {
        const quote = await vamxGet('/api/v1/random/quote')
        const res = { status: true, data: (await vamxGet('/api/v1/canvas/fakequote', { text: quote.quote, author: quote.author })) }
        
        if (!res.data?.url) {
            m.react('❌')
            return m.reply(`❌ Gagal mengambil quotes image`)
        }
        
        await sock.sendMedia(m.chat, res.data.url, null, m, {
            type: 'image'
        })
        
        m.react('✅')
        
    } catch (err) {
        m.react('❌')
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> ${err.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}
