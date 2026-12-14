const pluginConfig = {
    name: 'kurs',
 alias: ['currency', 'cekkurs', 'exchange', 'tukaruang'],
    category: 'utility',
    description: 'Konversi mata uang pakai kurs terkini (open.er-api.com)',
    usage: '.kurs <jumlah> <from> <to> | .kurs <from> <to>',
    example: '.kurs 100 USD IDR',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

function fmtNum(n) {
    if (!isFinite(n)) return '-'
    const abs = Math.abs(n)
    const opts = abs >= 1000
        ? { maximumFractionDigits: 2, minimumFractionDigits: 0 }
        : { maximumFractionDigits: 6, minimumFractionDigits: 0 }
    return n.toLocaleString('id-ID', opts)
}

async function fetchRates(base) {
    const res = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`, {
        headers: { 'User-Agent': 'Itsuki-Bot/1.0' },
        signal: AbortSignal.timeout(10000)
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
}

async function handler(m) {
    const args = (m.args || []).map(a => a.trim()).filter(Boolean)

    if (args.length < 2) {
        return m.reply(
            `💱 *ᴋᴜʀs — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 💱\n\n` +
            `> Konversi mata uang pakai kurs terkini\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}kurs 100 USD IDR\`\n` +
            `> \`${m.prefix}kurs 50 EUR IDR\`\n` +
            `> \`${m.prefix}kurs USD IDR\` _(default 1)_`
        )
    }

    let amount, from, to
    if (args.length === 2) {
        amount = 1
        from   = args[0].toUpperCase()
        to     = args[1].toUpperCase()
    } else {
        amount = parseFloat(args[0].replace(/,/g, '.'))
        from   = args[1].toUpperCase()
        to     = args[2].toUpperCase()
    }

    if (!isFinite(amount) || amount < 0) {
        return m.reply(`❌ *ᴊᴜᴍʟᴀʜ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n> \`${args[0]}\` bukan angka~\n> _Contoh: 100 atau 1.5_`)
    }

    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
        return m.reply(`❌ *ᴋᴏᴅᴇ ᴍᴀᴛᴀ ᴜᴀɴɢ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n> Harus 3 huruf, contoh: USD, IDR, EUR, GBP, JPY`)
    }

    await m.react('💱')

    try {
        const data = await fetchRates(from)

        if (data.result !== 'success' || !data.rates) {
            await m.react('❌')
            return m.reply(`❌ *ɢᴀɢᴀʟ ᴀᴍʙɪʟ ᴋᴜʀs*\n\n> ${data['error-type'] || 'Response tidak valid'}~`)
        }

        const rate = data.rates[to]
        if (rate == null) {
            await m.react('❌')
            return m.reply(`❌ *ᴋᴏᴅᴇ ${to} ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ*`)
        }

        const result = amount * rate
        const updated = data.time_last_update_utc || '-'

        const teks =
            `💱 *ᴋᴜʀs — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 💱\n\n` +
            `╭┈┈⬡「 💰 *ᴋᴏɴᴠᴇʀsɪ* 」\n` +
            `┃ ${fmtNum(amount)} ${from}\n` +
            `┃ = *${fmtNum(result)} ${to}*\n` +
            `┃ \n` +
            `┃ 1 ${from} = ${fmtNum(rate)} ${to}\n` +
            `╰┈┈⬡\n\n` +
            `> _Update: ${updated}~ 💕🌸_`

        await m.react('✅')
        return m.reply(teks)

    } catch (e) {
        await m.react('💔')
        return m.reply(`💔 *ɢᴀɢᴀʟ ᴄᴇᴋ ᴋᴜʀs*\n\n> _${e.message}_`)
    }
}

module.exports = { config: pluginConfig, handler }