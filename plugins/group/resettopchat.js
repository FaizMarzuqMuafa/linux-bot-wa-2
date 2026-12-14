const { getDatabase } = require('../../src/lib/database')

const pluginConfig = {
    name: 'resettopchat',
    alias: ['resetchatstats', 'resetchat'],
    category: 'group',
    description: 'Reset statistik Top Chat grup',
    usage: '.resettopchat',
    cooldown: 5,
    energi: 0,
    isGroup: true,
    isAdmin: true,
    isOwner: false,
    isEnabled: true
}

async function handler(m) {
    try {
        const db = getDatabase()
        const jid = m.chat

        const group = db.getGroup(jid) || {}

        const totalUsers = Object.keys(group.chatStats || {}).length
        const totalMessages = Object.values(group.chatStats || {})
            .reduce((total, user) => total + (user.count || 0), 0)

        if (totalUsers === 0) {
            return m.reply(
                '📊 *TOP CHAT RESET*\n\n' +
                '> Belum ada statistik chat yang perlu direset.'
            )
        }

        // Reset hanya statistik Top Chat grup ini
        group.chatStats = {}

        db.setGroup(jid, group)

        const reply = `╭───〔 🌟 *H O S H I N O* 〕───⬡
┃ ✨ *S Y S T E M • R E S E T*
╰───────────────────────⬡

✅ *Top Chat berhasil direset!*

╭┈┈⬡「 📊 *RESET INFORMATION* 」
┃ 👥 Total Member : ${totalUsers}
┃ 💬 Total Pesan  : ${totalMessages.toLocaleString('id-ID')}
┃ 🔄 Status       : Berhasil
╰┈┈⬡

💫 Statistik chat sekarang dimulai
   kembali dari nol!

🌸 Mari mulai kompetisi baru~`

        return m.reply(reply)

    } catch (err) {
        console.error('[RESET TOPCHAT ERROR]', err)
        return m.reply('❌ Gagal mereset Top Chat. Periksa console bot.')
    }
}

module.exports = {
    config: pluginConfig,
    handler
}