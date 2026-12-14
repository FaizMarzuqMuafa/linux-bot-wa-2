const pluginConfig = {
    name: 'kalender',
    alias: ['calendar', 'cal', 'kalenderbulan'],
    category: 'utility',
    description: 'Tampilkan kalender bulan berjalan atau bulan tertentu dalam bentuk tabel',
    usage: '.kalender | .kalender <bulan> [tahun]',
    example: '.kalender 12 2026',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const NAMA_BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
const HARI = ['Min','Sen','Sel','Rab','Kam','Jum','Sab']

function parseBulan(s) {
    if (!s) return null
    const lower = s.toLowerCase()
    const idx = NAMA_BULAN.findIndex(b => b.toLowerCase().startsWith(lower))
    if (idx >= 0) return idx
    const n = parseInt(s)
    if (n >= 1 && n <= 12) return n - 1
    return null
}

function buildRows(year, month) {
    const first = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0).getDate()
    const firstDow = first.getDay()

    const today = new Date()
    const isThisMonth = year === today.getFullYear() && month === today.getMonth()
    const todayDate = today.getDate()

    const rows = [HARI.slice()]

    let row = new Array(7).fill('')
    for (let i = 0; i < firstDow; i++) row[i] = ''

    for (let d = 1; d <= lastDay; d++) {
        const col = (firstDow + d - 1) % 7
        const isToday = isThisMonth && d === todayDate
        row[col] = isToday ? `[${d}]` : String(d)

        if (col === 6) {
            rows.push(row)
            row = new Array(7).fill('')
        }
    }
    if (row.some(c => c !== '')) rows.push(row)

    return rows
}

async function handler(m, { sock }) {
    const args = m.args || []
    const today = new Date()

    let month, year
    if (args.length === 0) {
        month = today.getMonth()
        year  = today.getFullYear()
    } else {
        month = parseBulan(args[0])
        if (month == null) {
            return m.reply(`❌ *ʙᴜʟᴀɴ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n> \`${args[0]}\` bukan nama/nomor bulan~`)
        }
        year = args[1] ? parseInt(args[1]) : today.getFullYear()
        if (!isFinite(year) || year < 1970 || year > 2100) {
            return m.reply(`❌ *ᴛᴀʜᴜɴ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n> Harus antara 1970 – 2100`)
        }
    }

    await m.react('📅')

    const rows = buildRows(year, month)

    try {
        return await sock.sendTableitsuki(
            m.chat,
            `📅 ᴋᴀʟᴇɴᴅᴇʀ — ${NAMA_BULAN[month].toUpperCase()} ${year}`,
            rows,
            m,
            {
                header:
`📅🌸 KALENDER ITSUKI 🌸📅

✨ “Setiap hari adalah panggung untuk bersinar~” ✨

━━━━━━━━━━━━━━
🗓️ Bulan : ${NAMA_BULAN[month]} ${year}
📌 Hari ini ditandai [angka]
━━━━━━━━━━━━━━`,

                footer:
`━━━━━━━━━━━━━━
💫 “Rencanakan harimu, gapai mimpimu~” 💫
🎀 Itsuki Bot`
            }
        )
    } catch (e) {
        console.error('[kalender]', e)
        await m.react('💔')
        return m.reply(`💔 *ɢᴀɢᴀʟ ᴛᴀᴍᴘɪʟᴋᴀɴ ᴋᴀʟᴇɴᴅᴇʀ*\n\n> _${e.message}_`)
    }
}

module.exports = { config: pluginConfig, handler }