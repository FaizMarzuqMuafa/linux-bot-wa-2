/**
 * Kaguya MD V10 — BCJADWAL (owner)
 * Broadcast teks terjadwal ke semua grup (WIB). Jeda antar grup 4-7 detik supaya aman dari ban.
 *
 * .bcjadwal add <HH:MM> [hari,hari] <teks>   contoh: .bcjadwal add 20:00 senin,kamis Info update bot
 * .bcjadwal list   .bcjadwal del <no>   .bcjadwal tes <no>
 * Hanya teks. Grup yang di-ban (banchat) dilewati.
 */

import { onTick, wibParts, parseDays, dayName } from '../../lib/features/group/admin-tools.js'
import { ownerSet, commit } from '../../lib/features/owner/owner-tools.js'
import { isChatBanned } from '../../lib/security/access-control.js'

const MAX_JOBS = 10
const jobs = () => (ownerSet().bcjadwal ||= [])
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

async function broadcast(sock, text, skip = []) {
    if (global.__bcjadwalRunning) return 0
    global.__bcjadwalRunning = true
    let sent = 0
    try {
        const all = await sock.groupFetchAllParticipating()
        for (const jid of Object.keys(all || {})) {
            if (skip.includes(jid) || isChatBanned(jid)) continue
            await sock.sendMessage(jid, { text }).then(() => sent++).catch(() => null)
            await sleep(4000 + Math.floor(Math.random() * 3000))
        }
    } finally {
        global.__bcjadwalRunning = false
    }
    return sent
}

onTick('bcjadwal', async () => {
    const sock = global.sock
    const list = ownerSet().bcjadwal
    if (!sock?.user || !Array.isArray(list) || !list.length) return
    const now = wibParts()
    const stamp = `${now.ymd} ${now.hm}`
    for (const job of list) {
        if (job.time !== now.hm || job.last === stamp) continue
        if (job.days?.length && !job.days.includes(now.day)) continue
        job.last = stamp
        commit()
        // Tidak di-await: broadcast panjang tidak boleh menahan scheduler lain.
        broadcast(sock, job.text).then(n => console.log(`[BCJADWAL] terkirim ke ${n} grup`)).catch(() => null)
    }
})

const parseTime = (t = '') => {
    const h = String(t).match(/^(\d{1,2})[:.](\d{2})$/)
    if (!h || +h[1] > 23 || +h[2] > 59) return null
    return `${h[1].padStart(2, '0')}:${h[2]}`
}
const label = (j) => `${j.time} WIB, ${j.days?.length ? j.days.map(dayName).join('/') : 'setiap hari'}`

let handler = async (m, { sock, text, prefix, reply }) => {
    const p = prefix || '.'
    const raw = String(text || '').trim()
    const args = raw.split(/\s+/).filter(Boolean)
    const sub = (args[0] || 'list').toLowerCase()
    const list = jobs()

    if (sub === 'add') {
        const time = parseTime(args[1])
        if (!time) return reply(`Format: ${p}bcjadwal add <HH:MM> [hari,hari] <teks>\nContoh: ${p}bcjadwal add 20:00 senin,kamis Info update bot`)
        if (list.length >= MAX_JOBS) return reply(`Maksimal ${MAX_JOBS} jadwal broadcast.`)
        let i = 2
        let days = null
        if (args[2] && /^[a-z,]+$/i.test(args[2])) {
            days = parseDays(args[2])
            if (days) i = 3
        }
        const body = args.slice(i).join(' ')
        if (!body) return reply('Teks broadcast tidak boleh kosong.')
        if (body.length > 1500) return reply('Teks terlalu panjang (maks 1500 karakter).')
        list.push({ time, days: days || [], text: body, last: '' })
        commit()
        return reply(`✅ Jadwal #${list.length} dibuat: ${label(list[list.length - 1])}\n\n${body.slice(0, 200)}`)
    }

    if (sub === 'del' || sub === 'hapus') {
        const n = parseInt(args[1])
        if (!n || n < 1 || n > list.length) return reply(`Contoh: ${p}bcjadwal del 1`)
        list.splice(n - 1, 1)
        commit()
        return reply(`🗑️ Jadwal #${n} dihapus.`)
    }

    if (sub === 'tes' || sub === 'test') {
        const n = parseInt(args[1])
        if (!n || n < 1 || n > list.length) return reply(`Contoh: ${p}bcjadwal tes 1  (kirim ke chat ini saja)`)
        return reply(list[n - 1].text)
    }

    if (!list.length) return reply(`Belum ada jadwal broadcast.\n${p}bcjadwal add 20:00 <teks>`)
    return reply(`*📢 JADWAL BROADCAST*\n\n${list.map((j, i) => `${i + 1}. ${label(j)}\n   ${j.text.replace(/\s+/g, ' ').slice(0, 70)}`).join('\n')}\n\n${p}bcjadwal add | del <no> | tes <no>`)
}

handler.command = ['bcjadwal']
handler.help = ['bcjadwal add|list|del']
handler.tags = ['owner']
handler.owner = true

export default handler
