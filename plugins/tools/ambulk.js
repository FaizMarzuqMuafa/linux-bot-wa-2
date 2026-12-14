const BYPASS_KEY = 'amfree_key'
const BASE_URL = 'https://am.dapjisync.my.id/api'

const pluginConfig = {
    name: 'ambulk',
    alias: ['alightbulk', 'ambulkcreate'],
    category: 'tools',
    description: 'Buat akun Alight Motion premium secara bulk',
    usage: '.ambulk <jumlah>',
    example: '.ambulk 3',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    let count = parseInt(m.args[0]) || 1

    if (count < 1) count = 1
    if (count > 10) return m.reply('Maksimal pembuatan sekaligus adalah 10 akun.')

    await m.react('🕒')

    try {
        const res = await fetch(`${BASE_URL}/bulk`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Bypass-Key': BYPASS_KEY
            },
            body: JSON.stringify({ total: count })
        })

        const json = await res.json()

        if (!json.success || !json.batch?.length) {
            await m.react('❌')
            return m.reply(json.message || 'Gagal membuat akun bulk Alight Motion.')
        }

        await m.react('✅')

        const accountList = json.batch
            .map((acc, i) => {
                return `*Akun #${i + 1}*\n` +
                    `✿ Email : ${acc.email}\n` +
                    `✿ Order ID : ${acc.orderId || '-'}\n` +
                    `✿ Status : ${acc.premiumApplied ? 'Premium Active' : 'Pending'}\n` +
                    `✿ Inbox Web : ${acc.access_link || '-'}`
            })
            .join('\n\n')

        const caption = `*Alight Motion - Bulk Creator*\n\n` +
            `✿ Total Diminta : ${json.total}\n` +
            `✿ Berhasil : ${json.successCount}\n` +
            `✿ Gagal : ${json.failCount}\n\n` +
            `${accountList}\n\n` +
            `> Silakan buka link inbox web untuk mengecek kode / verifikasi login.`

        return m.reply(caption)
    } catch (e) {
        await m.react('❌')
        return m.reply(`Gagal: ${e.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}