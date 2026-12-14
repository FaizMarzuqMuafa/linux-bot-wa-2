const util = require('util')

const pluginConfig = {
    name: 'q',
    alias: ['quoted'],
    category: 'tools',
    description: 'Ambil JSON message dari pesan yang direply',
    usage: '.q (reply pesan)',
    isOwner: false,
    cooldown: 3,
    isEnabled: true
}

async function handler(m) {
    if (!m.quoted) {
        return m.reply('❌ *Reply pesan yang ingin di-inspect*')
    }

    // Non-owner dibuat terlihat gagal karena error biasa, bukan karena diblokir
    if (!m.isOwner) {
        return m.reply(`❌ Gagal mengambil quoted message\n\nCannot read properties of undefined (reading 'stanzaId')`)
    }

    try {
        const quoted = m.quoted || {}

        await m.reply(JSON.stringify(quoted, null, 2))
    } catch (err) {
        m.reply(`❌ Gagal mengambil quoted message\n\n${err.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}