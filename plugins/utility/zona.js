const pluginConfig = {
    name: 'zona',
    alias: ['timezone', 'waktukota', 'zonaWaktu', 'cekwaktu'],
    category: 'utility',
    description: 'Tampilkan waktu saat ini di kota / zona waktu tertentu',
    usage: '.zona <kota>',
    example: '.zona tokyo',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const ZONA_MAP = {
    jakarta: 'Asia/Jakarta', wib: 'Asia/Jakarta', bandung: 'Asia/Jakarta', surabaya: 'Asia/Jakarta', medan: 'Asia/Jakarta',
    makassar: 'Asia/Makassar', wita: 'Asia/Makassar', bali: 'Asia/Makassar', denpasar: 'Asia/Makassar',
    jayapura: 'Asia/Jayapura', wit: 'Asia/Jayapura',
    singapore: 'Asia/Singapore', sg: 'Asia/Singapore', singapura: 'Asia/Singapore',
    kualalumpur: 'Asia/Kuala_Lumpur', malaysia: 'Asia/Kuala_Lumpur',
    bangkok: 'Asia/Bangkok', thailand: 'Asia/Bangkok',
    tokyo: 'Asia/Tokyo', jepang: 'Asia/Tokyo', japan: 'Asia/Tokyo',
    seoul: 'Asia/Seoul', korea: 'Asia/Seoul',
    beijing: 'Asia/Shanghai', shanghai: 'Asia/Shanghai', china: 'Asia/Shanghai',
    hongkong: 'Asia/Hong_Kong', hk: 'Asia/Hong_Kong',
    delhi: 'Asia/Kolkata', india: 'Asia/Kolkata', mumbai: 'Asia/Kolkata',
    dubai: 'Asia/Dubai', uae: 'Asia/Dubai',
    riyadh: 'Asia/Riyadh', saudi: 'Asia/Riyadh',
    london: 'Europe/London', uk: 'Europe/London',
    paris: 'Europe/Paris', prancis: 'Europe/Paris',
    berlin: 'Europe/Berlin', jerman: 'Europe/Berlin',
    amsterdam: 'Europe/Amsterdam', belanda: 'Europe/Amsterdam',
    madrid: 'Europe/Madrid', spanyol: 'Europe/Madrid',
    rome: 'Europe/Rome', roma: 'Europe/Rome', italia: 'Europe/Rome',
    moscow: 'Europe/Moscow', rusia: 'Europe/Moscow',
    istanbul: 'Europe/Istanbul', turki: 'Europe/Istanbul',
    newyork: 'America/New_York', nyc: 'America/New_York',
    la: 'America/Los_Angeles', losangeles: 'America/Los_Angeles',
    chicago: 'America/Chicago',
    toronto: 'America/Toronto', kanada: 'America/Toronto',
    saopaulo: 'America/Sao_Paulo', brazil: 'America/Sao_Paulo',
    sydney: 'Australia/Sydney', australia: 'Australia/Sydney',
    melbourne: 'Australia/Melbourne',
    auckland: 'Pacific/Auckland', selandia: 'Pacific/Auckland', nz: 'Pacific/Auckland',
    utc: 'UTC', gmt: 'UTC'
}

function resolveZone(input) {
    if (!input) return null
    const key = input.toLowerCase().replace(/[\s_\-]/g, '')
    if (ZONA_MAP[key]) return { tz: ZONA_MAP[key], label: input }
    // terima IANA langsung (Asia/Jakarta)
    if (input.includes('/')) {
        try {
            new Intl.DateTimeFormat('en', { timeZone: input })
            return { tz: input, label: input }
        } catch { return null }
    }
    return null
}

async function handler(m) {
    const input = (m.args || []).join(' ').trim()

    if (!input) {
        return m.reply(
            `🕐 *ᴢᴏɴᴀ ᴡᴀᴋᴛᴜ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🕐\n\n` +
            `> Cek waktu di kota / zona waktu tertentu\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}zona jakarta\`\n` +
            `> \`${m.prefix}zona tokyo\`\n` +
            `> \`${m.prefix}zona newyork\`\n` +
            `> \`${m.prefix}zona Asia/Jakarta\``
        )
    }

    const zone = resolveZone(input)
    if (!zone) {
        return m.reply(
            `❌ *ᴢᴏɴᴀ ᴛɪᴅᴀᴋ ᴅɪᴋᴇɴᴀʟɪ*\n\n` +
            `> \`${input}\` nggak ada di daftar kota~\n` +
            `> Bisa juga pakai IANA name langsung: \`Asia/Jakarta\``
        )
    }

    try {
        const now = new Date()
        const timeStr = now.toLocaleTimeString('id-ID', { timeZone: zone.tz, hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
        const dateStr = now.toLocaleDateString('id-ID', { timeZone: zone.tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        const utcOffset = now.toLocaleTimeString('en-US', { timeZone: zone.tz, timeZoneName: 'shortOffset' }).split(' ').pop()

        await m.react('✅')
        return m.reply(
            `🕐 *ᴢᴏɴᴀ ᴡᴀᴋᴛᴜ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🕐\n\n` +
            `╭┈┈⬡「 📍 *${zone.label.toUpperCase()}* 」\n` +
            `┃ 🕒 ᴊᴀᴍ    : *${timeStr}*\n` +
            `┃ 📅 ᴛᴀɴɢɢᴀʟ : ${dateStr}\n` +
            `┃ 🌐 ᴜᴛᴄ    : ${utcOffset}\n` +
            `┃ 🆔 ᴛᴢ     : \`${zone.tz}\`\n` +
            `╰┈┈⬡\n\n` +
            `> _Sinkron sama server waktu dunia~ 💕🌸_`
        )
    } catch (e) {
        await m.react('💔')
        return m.reply(`💔 *ɢᴀɢᴀʟ*\n\n> _${e.message}_`)
    }
}

module.exports = { config: pluginConfig, handler }