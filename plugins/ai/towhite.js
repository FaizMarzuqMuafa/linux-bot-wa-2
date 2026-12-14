const axios = require('axios')
const { uploadImage } = require('../../src/lib/uploader')

const pluginConfig = {
    name: 'towhite',
    alias: ['white', 'putihkan', 'putih', 'toputih'],
    category: 'ai',
    description: 'Ubah gambar ke skin tone lebih cerah/putih',
    usage: '.towhite (reply gambar)',
    example: '.towhite',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 2,
    isEnabled: true
}

async function handler(m, { sock }) {
    const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
    
    if (!isImage) {
        return m.reply(`🤍 *𝑾𝑯𝑰𝑻𝑬 𝑺𝑻𝒀𝑳𝑬*\n\n> Kirim/reply gambar\n\n\`${m.prefix}towhite\``)
    }
    
    m.react('⏳')
    
    try {
        let buffer
        if (m.quoted && m.quoted.isMedia) {
            buffer = await m.quoted.download()
        } else if (m.isMedia) {
            buffer = await m.download()
        }
        
        if (!buffer) {
            m.react('❌')
            return m.reply(`❌ Gagal mendownload gambar`)
        }
        
        const imageUrl = await uploadImage(buffer, 'image.jpg')
        
        // Ganti pakai Axios agar lebih pasti dapet Buffer-nya
        const url = `https://api-faa.my.id/faa/toputih?url=${encodeURIComponent(imageUrl)}`
        const response = await axios.get(url, { responseType: 'arraybuffer' })
        
        if (!response.data) throw new Error("API tidak mengirim data gambar")

        const resultBuffer = Buffer.from(response.data)
        
        m.react('✅')
        
        // Gunakan sendMessage bawaan kalau sendMedia bermasalah
        await sock.sendMessage(m.chat, { 
            image: resultBuffer, 
            caption: `🤍 *Success White Style*` 
        }, { quoted: m })
        
    } catch (error) {
        console.error('[ToWhite Error]', error)
        m.react('❌')
        m.reply(`❌ *𝑬𝑹𝑹𝑶𝑹*\n\n> ${error.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}