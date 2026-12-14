const pluginConfig = {
    name: 'satuan',
    alias: ['unit', 'konversisatuan', 'convertunit'],
    category: 'utility',
    description: 'Konversi satuan (panjang, berat, suhu, volume, kecepatan, data, luas)',
    usage: '.satuan <nilai> <from> <to>',
    example: '.satuan 100 km mi',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const GROUPS = {
    panjang:   { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
    berat:     { mg: 0.000001, g: 0.001, kg: 1, ton: 1000, oz: 0.0283495, lb: 0.453592 },
    volume:    { ml: 0.001, l: 1, m3: 1000, gal: 3.78541, qt: 0.946353, pt: 0.473176, cup: 0.236588, floz: 0.0295735 },
    kecepatan: { 'm/s': 1, 'km/h': 0.277778, mph: 0.44704, knot: 0.514444 },
    data:      { b: 1, kb: 1024, mb: 1048576, gb: 1073741824, tb: 1099511627776 },
    luas:      { cm2: 0.0001, m2: 1, km2: 1000000, ha: 10000, acre: 4046.86 },
    waktu:     { ms: 0.001, s: 1, menit: 60, jam: 3600, hari: 86400, minggu: 604800, bulan: 2592000, tahun: 31536000 }
}

const SUHU = new Set(['c', 'f', 'k', 'r'])

function fmt(n) {
    if (!isFinite(n)) return '-'
    if (Math.abs(n) >= 1e9 || (Math.abs(n) < 1e-4 && n !== 0)) return n.toExponential(4)
    return n.toLocaleString('id-ID', { maximumFractionDigits: 6 })
}

function convertSuhu(v, from, to) {
    let c
    if (from === 'c') c = v
    else if (from === 'f') c = (v - 32) * 5 / 9
    else if (from === 'k') c = v - 273.15
    else if (from === 'r') c = v * 5 / 4
    if (to === 'c') return c
    if (to === 'f') return c * 9 / 5 + 32
    if (to === 'k') return c + 273.15
    if (to === 'r') return c * 4 / 5
}

function findGroup(from, to) {
    const f = from.toLowerCase()
    const t = to.toLowerCase()
    if (SUHU.has(f) && SUHU.has(t)) return 'suhu'
    for (const [name, map] of Object.entries(GROUPS)) {
        if (map[f] != null && map[t] != null) return name
    }
    return null
}

async function handler(m) {
    const args = (m.args || []).map(a => a.trim()).filter(Boolean)

    if (args.length < 3) {
        return m.reply(
            `📏 *sᴀᴛᴜᴀɴ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 📏\n\n` +
            `> Konversi satuan\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}satuan 100 km mi\`\n` +
            `> \`${m.prefix}satuan 25 c f\`\n` +
            `> \`${m.prefix}satuan 1 gb mb\`\n\n` +
            `*ᴋᴀᴛᴇɢᴏʀɪ:*\n` +
            `> panjang, berat, suhu, volume, kecepatan, data, luas, waktu`
        )
    }

    const val  = parseFloat(args[0].replace(/,/g, '.'))
    const from = args[1].toLowerCase()
    const to   = args[2].toLowerCase()

    if (!isFinite(val)) {
        return m.reply(`❌ *ɴɪʟᴀɪ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n> \`${args[0]}\` bukan angka~`)
    }

    const group = findGroup(from, to)
    if (!group) {
        return m.reply(
            `❌ *sᴀᴛᴜᴀɴ ᴛɪᴅᴀᴋ ᴅɪᴋᴇɴᴀʟɪ*\n\n` +
            `> \`${from}\` → \`${to}\` nggak ada dalam kategori yang sama\n\n` +
            `> Cek dulu pakai \`${m.prefix}satuan\` tanpa argumen buat lihat daftarnya~`
        )
    }

    let result
    if (group === 'suhu') result = convertSuhu(val, from, to)
    else {
        const map = GROUPS[group]
        result = val * map[from] / map[to]
    }

    await m.react('✅')
    return m.reply(
        `📏 *sᴀᴛᴜᴀɴ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 📏\n\n` +
        `╭┈┈⬡「 📊 *ᴋᴏɴᴠᴇʀsɪ* 」\n` +
        `┃ ᴋᴀᴛᴇɢᴏʀɪ : ${group}\n` +
        `┃ ᴅᴀʀɪ      : ${fmt(val)} ${from}\n` +
        `┃ ᴋᴇ       : *${fmt(result)} ${to}*\n` +
        `╰┈┈⬡\n\n` +
        `> _Cepat & akurat~ 💕🌸_`
    )
}

module.exports = { config: pluginConfig, handler }