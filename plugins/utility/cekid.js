const pluginConfig = {
    name: 'cekid',
    alias: ['idchat', 'jid', 'myid', 'getid'],
    category: 'utility',
    description: 'Tampilkan JID chat dan pengirim saat ini (buat debug, whitelist, atau config bot)',
    usage: '.cekid | .cekid @user | reply pesan + .cekid',
    example: '.cekid',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

function typeLabel(jid) {
    if (!jid) return 'Unknown'
    if (jid.endsWith('@g.us')) return 'Grup'
    if (jid.endsWith('@newsletter')) return 'Saluran'
    if (jid.endsWith('@broadcast')) return 'Broadcast'
    if (jid.endsWith('@s.whatsapp.net')) return 'Private'
    if (jid.endsWith('@lid')) return 'LID'
    return 'Lainnya'
}

async function handler(m, { sock }) {
    const sender   = m.sender || '-'
    const chat     = m.chat || '-'
    const pushName = m.pushName || '-'

    let teks =
        `✨ *ᴄᴇᴋ ɪᴅ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* ✨\n\n` +
        `╭┈┈⬡「 🆔 *ɪᴅ ɪɴꜰᴏ* 」\n` +
        `┃ 💬 ᴄʜᴀᴛ   : ${typeLabel(chat)}\n` +
        `┃    \`${chat}\`\n` +
        `┃ 👤 sᴇɴᴅᴇʀ : ${typeLabel(sender)}\n` +
        `┃    \`${sender}\`\n` +
        `┃ 📛 ᴘᴜsʜ  : ${pushName}\n` +
        `╰┈┈⬡\n`

    let targetJid = null
    let targetLabel = null
    if (m.quoted?.sender) {
        targetJid = m.quoted.sender
        targetLabel = 'ǫᴜᴏᴛᴇᴅ'
    } else if (m.mentionedJid?.length) {
        targetJid = m.mentionedJid[0]
        targetLabel = 'ᴍᴇɴᴛɪᴏɴ'
    }

    if (targetJid) {
        teks += `\n╭┈┈⬡「 🎯 *${targetLabel}* 」\n`
        teks += `┃ ${typeLabel(targetJid)} : \`${targetJid}\`\n`
        teks += `╰┈┈⬡\n`
    }

    teks += `\n> _Data ini berguna buat debug, whitelist, atau config bot ya~ 💕🌸_`

    return m.reply(teks)
}

module.exports = {
    config: pluginConfig,
    handler
}