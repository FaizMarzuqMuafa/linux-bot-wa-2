const pluginConfig = {
    name: 'epoch',
    alias: ['timestamp', 'unixtime', 'waktuepoch'],
    category: 'utility',
    description: 'Konversi timestamp Unix (epoch) ↔ tanggal lokal, atau tampilkan epoch sekarang',
    usage: '.epoch | .epoch <epoch> | .epoch <YYYY-MM-DD HH:mm>',
    example: '.epoch 1735689600',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const TZ = 'Asia/Jakarta'

function line(label, value) {
    return `┃ ${label.padEnd(10, ' ')}: ${value}\n`
}

function epochToDate(epoch) {
    // auto-detect detik vs milidetik
    let ms = Number(epoch)
    if (!isFinite(ms)) return null
    if (Math.abs(ms) < 1e12) ms *= 1000
    const d = new Date(ms)
    if (isNaN(d.getTime())) return null
    return d
}

function fmtTanggal(d) {
    return {
        lengkap  : d.toLocaleString('id-ID', { timeZone: TZ, dateStyle: 'full', timeStyle: 'medium' }),
        tanggal  : d.toLocaleDateString('id-ID', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
        jam      : d.toLocaleTimeString('id-ID', { timeZone: TZ, hour12: false }),
        iso      : d.toISOString(),
        relatif  : relatif(d)
    }
}

function relatif(d) {
    const diff = Date.now() - d.getTime()
    const abs  = Math.abs(diff)
    const past = diff > 0
    const unit = (val, name) => `${val} ${name} ${past ? 'lalu' : 'lagi'}`
    if (abs < 60000)         return past ? 'baru aja' : 'sebentar lagi'
    if (abs < 3600000)       return unit(Math.floor(abs / 60000), 'menit')
    if (abs < 86400000)      return unit(Math.floor(abs / 3600000), 'jam')
    if (abs < 2592000000)    return unit(Math.floor(abs / 86400000), 'hari')
    if (abs < 31536000000)   return unit(Math.floor(abs / 2592000000), 'bulan')
    return unit(Math.floor(abs / 31536000000), 'tahun')
}

async function handler(m) {
    const args = (m.args || []).join(' ').trim()

    // tanpa argumen → tampilkan epoch sekarang
    if (!args) {
        const now = new Date()
        const t = fmtTanggal(now)
        await m.react('⏰')
        return m.reply(
            `⏰ *ᴇᴘᴏᴄʜ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* ⏰\n\n` +
            `╭┈┈⬡「 🕒 *sᴇᴋᴀʀᴀɴɢ* 」\n` +
            line('ᴇᴘᴏᴄʜ s', Math.floor(now.getTime() / 1000)) +
            line('ᴇᴘᴏᴄʜ ᴍs', now.getTime()) +
            line('ᴛᴀɴɢɢᴀʟ', t.tanggal) +
            line('ᴊᴀᴍ', `${t.jam} WIB`) +
            line('ɪsᴏ', t.iso) +
            `╰┈┈⬡\n\n` +
            `> _Pakai \`${m.prefix}epoch <angka>\` buat konversi balik~ 💕🌸_`
        )
    }

    // cek apakah argumen numerik (epoch) atau tanggal
    const isNumeric = /^-?\d+(\.\d+)?$/.test(args)

    if (isNumeric) {
        const d = epochToDate(args)
        if (!d) {
            await m.react('❌')
            return m.reply(`❌ *ᴇᴘᴏᴄʜ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n> \`${args}\` bukan angka epoch yang bener~`)
        }
        const t = fmtTanggal(d)
        const ms = Math.abs(Number(args)) < 1e12 ? Number(args) * 1000 : Number(args)

        await m.react('✅')
        return m.reply(
            `⏰ *ᴇᴘᴏᴄʜ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* ⏰\n\n` +
            `╭┈┈⬡「 📅 *ᴋᴏɴᴠᴇʀsɪ* 」\n` +
            line('ᴇᴘᴏᴄʜ', String(args)) +
            line('ᴛᴀɴɢɢᴀʟ', t.tanggal) +
            line('ᴊᴀᴍ', `${t.jam} WIB`) +
            line('ɪsᴏ', t.iso) +
            line('ʀᴇʟᴀᴛɪꜰ', t.relatif) +
            `╰┈┈⬡\n\n` +
            `> _Format otomatis dideteksi (detik/milidetik)~ 💕🌸_`
        )
    }

    // coba parse sebagai tanggal
    const parsed = new Date(args)
    if (isNaN(parsed.getTime())) {
        await m.react('❌')
        return m.reply(
            `❌ *ꜰᴏʀᴍᴀᴛ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n` +
            `> \`${args}\` bukan epoch atau tanggal yang bisa diparse~\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}epoch 1735689600\`\n` +
            `> \`${m.prefix}epoch 2025-01-01\`\n` +
            `> \`${m.prefix}epoch 2025-01-01 07:00\``
        )
    }

    const t = fmtTanggal(parsed)
    await m.react('✅')
    return m.reply(
        `⏰ *ᴇᴘᴏᴄʜ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* ⏰\n\n` +
        `╭┈┈⬡「 📅 *ᴋᴏɴᴠᴇʀsɪ* 」\n` +
        line('ᴛᴀɴɢɢᴀʟ', t.tanggal) +
        line('ᴊᴀᴍ', `${t.jam} WIB`) +
        line('ᴇᴘᴏᴄʜ s', Math.floor(parsed.getTime() / 1000)) +
        line('ᴇᴘᴏᴄʜ ᴍs', parsed.getTime()) +
        line('ɪsᴏ', t.iso) +
        `╰┈┈⬡\n\n` +
        `> _Dari teks tanggal ke epoch~ 💕🌸_`
    )
}

module.exports = { config: pluginConfig, handler }