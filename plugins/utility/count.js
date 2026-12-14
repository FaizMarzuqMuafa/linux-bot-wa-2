const pluginConfig = {
    name: 'count',
    alias: ['hitungkata', 'wordcount', 'charcount', 'hitungteks'],
    category: 'utility',
    description: 'Hitung jumlah karakter, kata, kalimat, dan baris dari teks',
    usage: '.count <teks> | reply pesan + .count',
    example: '.count Itsuki adalah idol terbaik',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

function hitung(teks) {
    const str = String(teks ?? '')

    const chars       = str.length
    const charsNoSpasi = str.replace(/\s/g, '').length
    const words       = str.trim() ? str.trim().split(/\s+/).length : 0
    const lines       = str.trim() ? str.split(/\r?\n/).length : 0
    const sentences   = str.trim()
        ? (str.match(/[^.!?…]+[.!?…]+/g) || []).length || 1
        : 0
    const paragraphs  = str.trim()
        ? str.split(/\n\s*\n/).filter(p => p.trim()).length
        : 0

    return { chars, charsNoSpasi, words, lines, sentences, paragraphs }
}

function line(label, value) {
    return `┃ ${label.padEnd(11, ' ')}: *${value.toLocaleString('id-ID')}*\n`
}

async function handler(m) {
    let teks = ''

    if (m.quoted?.text || m.quoted?.caption) {
        teks = m.quoted.text || m.quoted.caption
    } else if (m.args?.length) {
        teks = m.args.join(' ')
    }

    if (!teks || !teks.trim()) {
        return m.reply(
            `🔤 *ᴄᴏᴜɴᴛ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🔤\n\n` +
            `> Hitung statistik teks: karakter, kata, kalimat, baris\n\n` +
            `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
            `> \`${m.prefix}count <teks>\`\n` +
            `> reply pesan + \`${m.prefix}count\`\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}count Itsuki adalah idol terbaik\``
        )
    }

    const s = hitung(teks)
    const preview = teks.length > 80
        ? teks.slice(0, 80).replace(/\n/g, ' ') + '…'
        : teks.replace(/\n/g, ' ')

    await m.react('🔤')

    return m.reply(
        `🔤 *ᴄᴏᴜɴᴛ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🔤\n\n` +
        `╭┈┈⬡「 📊 *sᴛᴀᴛɪsᴛɪᴋ* 」\n` +
        line('ᴋᴀʀᴀᴋᴛᴇʀ', s.chars) +
        line('ᴛᴀɴᴘᴀ sᴘᴀsɪ', s.charsNoSpasi) +
        line('ᴋᴀᴛᴀ', s.words) +
        line('ᴋᴀʟɪᴍᴀᴛ', s.sentences) +
        line('ʙᴀʀɪs', s.lines) +
        line('ᴘᴀʀᴀɢʀᴀꜰ', s.paragraphs) +
        `╰┈┈⬡\n\n` +
        `╭┈┈⬡「 📝 *ᴘʀᴇᴠɪᴇᴡ* 」\n` +
        `┃ ${preview}\n` +
        `╰┈┈⬡\n\n` +
        `> _Sumber: ${m.quoted ? 'pesan reply' : 'argumen'}~ 💕🌸_`
    )
}

module.exports = { config: pluginConfig, handler }