const pluginConfig = {
    name: 'jsonfmt',
    alias: ['json', 'prettyjson', 'formatjson', 'prettify'],
    category: 'utility',
    description: 'Pretty-print dan validasi JSON dari teks mentah',
    usage: '.json <teks json> | reply pesan berisi json + .json',
    example: '.json {"nama":"いつき～なかの✨","level":99}',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const MAX_OUTPUT = 3500
const MAX_INPUT  = 50000

function parseJsonSmart(teks) {
    // 1. coba langsung
    try { return { ok: true, data: JSON.parse(teks) } } catch {}

    // 2. coba bungkus kalau objek/array tanpa kurawal
    const trimmed = teks.trim()
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        // kemungkinan single quote / trailing comma — coba perbaiki ringan
        const fixed = trimmed
            .replace(/,\s*([}\]])/g, '$1')          // hapus trailing comma
            .replace(/(['"])?([a-zA-Z0-9_]+)(['"])?\s*:/g, '"$2":') // key tanpa kutip
            .replace(/'/g, '"')
        try { return { ok: true, data: JSON.parse(fixed), fixed: true } } catch {}
    }

    return { ok: false }
}

function countEntries(data) {
    if (Array.isArray(data)) return `${data.length} item`
    if (data && typeof data === 'object') {
        const keys = Object.keys(data)
        return `${keys.length} key`
    }
    return '1 nilai'
}

async function handler(m) {
    let teks = ''

    if (m.quoted?.text || m.quoted?.caption) {
        teks = m.quoted.text || m.quoted.caption
    } else if (m.args?.length) {
        teks = m.rawArgs || m.args.join(' ')
    }

    if (!teks || !teks.trim()) {
        return m.reply(
            `🧩 *ᴊsᴏɴ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🧩\n\n` +
            `> Format & validasi JSON mentah biar rapi\n\n` +
            `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
            `> \`${m.prefix}json <teks json>\`\n` +
            `> reply pesan berisi JSON + \`${m.prefix}json\`\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}json {"nama":"いつき～なかの✨","level":99}\`\n` +
            `> \`${m.prefix}json [1,2,3,{"a":true}]\``
        )
    }

    if (teks.length > MAX_INPUT) {
        return m.reply(`❌ *ᴛᴇʀʟᴀʟᴜ ᴘᴀɴᴊᴀɴɢ*\n\n> Max ${MAX_INPUT.toLocaleString('id-ID')} karakter~`)
    }

    await m.react('🧩')

    const result = parseJsonSmart(teks)
    if (!result.ok) {
        await m.react('❌')
        return m.reply(
            `❌ *ᴊsᴏɴ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n` +
            `> Teks yang dikirim bukan JSON valid~\n\n` +
            `*ᴄᴏɴᴛᴏʜ ʙᴇɴᴀʀ:*\n` +
            `> \`{"nama":"いつき～なかの✨"}\`\n` +
            `> \`[1,2,3]\`\n` +
            `> \`"teks"\`\n` +
            `> \`123\`\n` +
            `> \`true\``
        )
    }

    const pretty = JSON.stringify(result.data, null, 2)
    const tipe   = Array.isArray(result.data)
        ? 'array'
        : result.data === null
            ? 'null'
            : typeof result.data
    const entries = countEntries(result.data)

    let body = pretty
    let truncated = false
    if (body.length > MAX_OUTPUT) {
        body = body.slice(0, MAX_OUTPUT) + '\n... (dipotong)'
        truncated = true
    }

    const teksOut =
        `🧩 *ᴊsᴏɴ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🧩\n\n` +
        `╭┈┈⬡「 📊 *ɪɴꜰᴏ* 」\n` +
        `┃ ᴛɪᴘᴇ    : ${tipe}\n` +
        `┃ ɪsɪ     : ${entries}\n` +
        `┃ ᴜᴋᴜʀᴀɴ  : ${pretty.length.toLocaleString('id-ID')} char\n` +
        `┃ ꜰɪxᴇᴅ   : ${result.fixed ? '✅ auto-repair' : '✅ valid asli'}\n` +
        `╰┈┈⬡\n\n` +
        `\`\`\`\n${body}\n\`\`\`\n\n` +
        `> _${truncated ? 'Output dipotong karena kepanjangan' : 'JSON valid & rapi'}~ 💕🌸_`

    await m.react('✅')
    return m.reply(teksOut)
}

module.exports = { config: pluginConfig, handler }