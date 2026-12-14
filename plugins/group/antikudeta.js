const { getDatabase } = require('../../src/lib/database')

const pluginConfig = {
    name: 'antikudeta',
    alias: ['ak'],
    category: 'group',
    description: 'Mengatur proteksi anti kudeta (demote massal) untuk grup',
    usage: '.antikudeta <on/off>',
    example: '.antikudeta on',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    isBotAdmin: true,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const args = m.args || []
    const sub = args[0]?.toLowerCase()
    const groupData = db.getGroup(m.chat) || {}
    const currentStatus = groupData.antiKudeta !== false

    if (sub === 'on') {
        db.setGroup(m.chat, { antiKudeta: true })
        m.react('✅')
        return m.reply(`🛡️ *ᴀɴᴛɪ ᴋᴜᴅᴇᴛᴀ ᴏɴ*\n\nProteksi demote massal diaktifkan buat grup ini~ 🌸`)
    }

    if (sub === 'off') {
        db.setGroup(m.chat, { antiKudeta: false })
        m.react('✅')
        return m.reply(`⚠️ *ᴀɴᴛɪ ᴋᴜᴅᴇᴛᴀ ᴏꜰꜰ*\n\nProteksi demote massal dimatiin buat grup ini. Hati-hati ya~`)
    }

    return m.reply(
        `🛡️ Anti kudeta saat ini: *${currentStatus ? 'ON' : 'OFF'}*\n\n` +
        `Ketik \`.antikudeta on\` atau \`.antikudeta off\``
    )
}

module.exports = { config: pluginConfig, handler }