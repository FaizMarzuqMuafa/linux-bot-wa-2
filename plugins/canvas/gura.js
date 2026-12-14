const axios = require('axios')
const FormData = require('form-data')

const pluginConfig = {
    name: 'gura',
    alias: ['gawr'],
    category: 'canvas',
    description: 'Apply efek Gawr Gura ke gambar',
    usage: '.gura (reply/caption gambar)',
    example: '.gura',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

async function uploadToPone(buffer) {
    const form = new FormData()
    form.append('files[]', buffer, { filename: 'pfp.jpg', contentType: 'image/jpeg' })
    const res = await axios.post('https://pone.rs/upload.php', form, {
        headers: {
            ...form.getHeaders(),
            'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36',
            origin: 'https://pone.rs',
            referer: 'https://pone.rs/'
        },
        timeout: 60000
    })
    const url = res.data?.files?.[0]?.url?.replaceAll('\\/', '/')
    if (!res.data?.success || !url) throw new Error('Upload Pone gagal')
    return url
}

async function handler(m, { sock }) {
    let mediaMsg = null

    if (m.isImage || m.message?.imageMessage) {
        mediaMsg = m
    } else if (m.quoted?.isImage || m.quoted?.message?.imageMessage) {
        mediaMsg = m.quoted
    }

    if (!mediaMsg) {
        return m.reply(`🦈 *ɢᴜʀᴀ ᴇғғᴇᴄᴛ*\n\n> Kirim/reply gambar dengan command ini`)
    }

    m.react('🕕')

    try {
        const buffer = await mediaMsg.download()
        if (!buffer) throw new Error('Gagal download gambar')

        const imageUrl = await uploadToPone(buffer)

        const res = await axios.get(`https://api.nexray.web.id/canvas/gura?url=${encodeURIComponent(imageUrl)}`, {
            responseType: 'arraybuffer',
            timeout: 30000,
            validateStatus: () => true
        })
        const buf = Buffer.from(res.data)
        const type = String(res.headers['content-type'] || '')

        if (res.status === 429) {
            throw new Error('API lagi kena limit, coba lagi beberapa menit lagi ya')
        }
        if (!type.startsWith('image/')) {
            throw new Error(`API ${res.status}: ${buf.toString().slice(0, 150)}`)
        }

        await sock.sendMedia(m.chat, buf, null, m, { type: 'image' })
        m.react('✅')

    } catch (error) {
        console.error(error)
        m.react('❌')
        m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}