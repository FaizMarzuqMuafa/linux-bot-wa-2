const { vamxGet } = require("../../src/lib/vamx")

const pluginConfig = {
    name: 'terabox',
    alias: ['tb','tera'],
    category: 'download',
    description: 'Download file dari TeraBox',
    usage: '.terabox <url | nomor>',
    example: '.terabox https://1024terabox.com/s/xxxx',
    cooldown: 20,
    energi: 2,
    isEnabled: true
}

async function handler(m, { sock }) {
    const input = m.text?.trim()

    if (!input.includes('terabox') && !input.includes('1024terabox')) {
        return m.reply('❌ URL tidak valid')
    }

    m.react('🕕')

    const tb = await vamxGet('/api/v1/download/terabox', { url: input })
    const file = tb.files?.[0] || tb
    const result = {
        dlink: file.download_url || tb.download_url,
        server_filename: file.filename || tb.filename
    }
    await sock.sendMedia(m.chat, result.dlink, null, m, {
        type: result.server_filename.includes('.mp4') ? 'video' : result.server_filename.includes('.jpg') || result.server_filename.includes('.jpeg') || result.server_filename.includes('.png') ? 'image' : 'document',
        fileName: result.server_filename,
        mimetype: result.server_filename.includes('.mp4') ? 'video/mp4' : result.server_filename.includes('.jpg') || result.server_filename.includes('.jpeg') || result.server_filename.includes('.png') ? 'image/jpeg' : 'application/octet-stream',
        contextInfo: {
            forwardingScore: 99,
            isForwarded: true
        }
    })

    m.react('✅')
}

module.exports = {
    config: pluginConfig,
    handler
}
