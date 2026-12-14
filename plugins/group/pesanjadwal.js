/**

* Kaguya Multi Device — WhatsApp & Tele Bot
* 
* Library      : whiskeysockets baileys
* Type         : Plugins | ESM Modules
* Creator      : YannRzy Tech
* Owner        : ImYanXian
* Recode       : (Your Name)
* 
* Developer Channels:
* • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
*
* Info Update Kaguya Channels:
* • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
* 
* License      : Proprietary (lihat LICENSE)
* Copyright © YannRzy Tech 2026
* All Rights Reserved.
*
* Dilarang menghapus credit, menjual ulang, atau menyebarkan
* script ini tanpa izin tertulis dari YannRzy Tech.

**/

import { gdata, save, onTick, wibParts, parseDays, dayName } from '../../lib/features/group/admin-tools.js'

const MAX_ITEMS = 10

onTick('pesanjadwal', async () => {
    const sock = global.sock
    if (!sock?.user || !global.db?.groups) return
    const now = wibParts()
    const stamp = `${now.ymd} ${now.hm}`
    for (const [jid, g] of Object.entries(global.db.groups)) {
        const items = g?.pesanjadwal
        if (!Array.isArray(items) || !items.length) continue
        for (const it of items) {
            if (it.time !== now.hm || it.last === stamp) continue
            if (Array.isArray(it.days) && it.days.length && !it.days.includes(now.day)) continue
            it.last = stamp
            save()
            await sock.sendMessage(jid, { text: it.text }).catch(() => null)
        }
    }
})

const parseTime = (t = '') => {
    const hit = String(t).match(/^(\d{1,2})[:.](\d{2})$/)
    if (!hit) return null
    const h = Number(hit[1])
    const mnt = Number(hit[2])
    if (h > 23 || mnt > 59) return null
    return `${String(h).padStart(2, '0')}:${String(mnt).padStart(2, '0')}`
}

const label = (it) => `${it.time} WIB, ${it.days?.length ? it.days.map(dayName).join('/') : 'setiap hari'}`

let handler = async (m, { sock, text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const items = (g.pesanjadwal ||= [])
    const raw = String(text || '').trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const rest = raw.slice(sub.length).trim()

    if (sub === 'add') {
        if (items.length >= MAX_ITEMS) return reply(`Maksimal ${MAX_ITEMS} pesan terjadwal per grup.`)
        const parts = rest.split(/\s+/)
        const time = parseTime(parts[0])
        if (!time) return reply(`Format jam salah.\n\nContoh:\n${prefix}pesanjadwal add 08:00 Selamat pagi semuanya!\n${prefix}pesanjadwal add 19:30 senin,kamis Jangan lupa absen`)
        let after = rest.slice(parts[0].length).trim()
        let days = null
        const maybeDays = after.split(/\s+/)[0]
        const parsed = parseDays(maybeDays)
        if (parsed) {
            days = parsed
            after = after.slice(maybeDays.length).trim()
        }
        const body = after || m.quoted?.text || ''
        if (!body) return reply('Isi pesannya belum ditulis.')
        items.push({ time, days, text: body.slice(0, 2000), last: '' })
        save()
        return reply(`✅ Pesan terjadwal #${items.length} dibuat: ${label(items[items.length - 1])}`)
    }

    if (sub === 'del') {
        const n = parseInt(rest)
        if (!n || n < 1 || n > items.length) return reply(`Nomor tidak valid. Lihat daftar dengan ${prefix}pesanjadwal list`)
        items.splice(n - 1, 1)
        save()
        return reply(`🗑️ Pesan terjadwal #${n} dihapus.`)
    }

    if (sub === 'test') {
        const n = parseInt(rest)
        if (!n || n < 1 || n > items.length) return reply(`Nomor tidak valid. Lihat daftar dengan ${prefix}pesanjadwal list`)
        return sock.sendMessage(jid, { text: items[n - 1].text })
    }

    if (sub === 'list') {
        if (!items.length) return reply('Belum ada pesan terjadwal.')
        return reply(`*▢ PESAN TERJADWAL*\n${items.map((it, i) => `${i + 1}. ${label(it)}\n   ${it.text.replace(/\s+/g, ' ').slice(0, 60)}${it.text.length > 60 ? '...' : ''}`).join('\n')}`)
    }

    return reply(
        `*▢ PESAN TERJADWAL*\nTotal: ${items.length}/${MAX_ITEMS}\n\n` +
        `${prefix}pesanjadwal add 08:00 <pesan>\n${prefix}pesanjadwal add 19:30 senin,kamis <pesan>\n${prefix}pesanjadwal list\n${prefix}pesanjadwal test <no>\n${prefix}pesanjadwal del <no>\n\n_Jam memakai WIB. Hari: senin selasa rabu kamis jumat sabtu minggu._`
    )
}

handler.command = ['pesanjadwal']
handler.help = ['pesanjadwal add <jam> <pesan>', 'pesanjadwal list', 'pesanjadwal del <no>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
