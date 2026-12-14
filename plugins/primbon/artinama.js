const { vamxGet } = require('../../src/lib/vamx')
const axios = require('axios')

const pluginConfig = {
    name: 'artinama',
    alias: ['namameaning', 'artinamaku'],
    category: 'primbon',
    description: 'Cek arti nama menurut primbon',
    usage: '.artinama <nama>',
    example: '.artinama putu',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    const nama = m.args.join(' ')
    if (!nama) {
        return m.reply(`📛 *ᴀʀᴛɪ ɴᴀᴍᴀ*\n\n> Masukkan nama\n\n\`Contoh: ${m.prefix}artinama putu\``)
    }
    
    m.react('📛')
    
    try {
        const ar = await vamxGet('/api/v1/fun/artinama', { nama })
        const arti = ar?.arti || ar?.meaning || ar?.description || ar?.result || ''
        if (!arti || typeof arti !== 'string') {
            m.react('❌')
            return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Tidak dapat menganalisa nama`)
        }
        const result = { nama: ar?.nama || nama, arti, catatan: ar?.catatan || ar?.note || '' }
        const response = `📛 *ᴀʀᴛɪ ɴᴀᴍᴀ*\n\n` +
            `> Nama: *${result.nama}*\n\n` +
            `${result.arti}\n\n` +
            `> _${result.catatan}_`
        
        m.react('✅')
        await m.reply(response)
        
    } catch (error) {
        m.react('❌')
        m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}
