/**
 * Kaguya MD V10 — NOTIF SHOLAT
 * Pengingat waktu sholat otomatis di grup (jadwal harian lewat .sholat sudah ada di plugin search/bilal).
 * .notifsholat on <kota> / off / status  (admin)
 * Sumber data: api.aladhan.com (metode 20 = Kemenag RI). Butuh internet.
 */

import { gdata, save, onTick } from '../../lib/features/group/admin-tools.js'

const NAMES = { Fajr: 'Subuh', Dhuhr: 'Dzuhur', Asr: 'Ashar', Maghrib: 'Maghrib', Isha: 'Isya' }
const cache = (global.__sholatCache ||= new Map())

const partsIn = (tz, ts = Date.now()) => {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    const o = Object.fromEntries(f.formatToParts(new Date(ts)).map(x => [x.type, x.value]))
    const h = o.hour === '24' ? '00' : o.hour
    return { ymd: `${o.year}-${o.month}-${o.day}`, dmy: `${o.day}-${o.month}-${o.year}`, hm: `${h}:${o.minute}` }
}

async function fetchDay(city) {
    const key = city.toLowerCase()
    const hit = cache.get(key)
    // Zona waktu diketahui dari hasil sebelumnya; kalau belum, pakai WIB untuk tanggal.
    const tz = hit?.tz || 'Asia/Jakarta'
    const today = partsIn(tz)
    if (hit && hit.ymd === today.ymd) return hit
    if (hit?.failAt && Date.now() - hit.failAt < 10 * 60_000) return null

    try {
        const url = `https://api.aladhan.com/v1/timingsByCity/${today.dmy}?city=${encodeURIComponent(city)}&country=Indonesia&method=20`
        const ctl = new AbortController()
        const timer = setTimeout(() => ctl.abort(), 15_000)
        const res = await fetch(url, { signal: ctl.signal }).finally(() => clearTimeout(timer))
        const json = await res.json()
        const t = json?.data?.timings
        if (!res.ok || !t) throw new Error('kota tidak ditemukan')
        const clean = (v) => String(v || '').match(/\d{1,2}:\d{2}/)?.[0]
        const out = {
            ymd: partsIn(json.data.meta?.timezone || tz).ymd,
            tz: json.data.meta?.timezone || tz,
            times: { Imsak: clean(t.Imsak), Fajr: clean(t.Fajr), Sunrise: clean(t.Sunrise), Dhuhr: clean(t.Dhuhr), Asr: clean(t.Asr), Maghrib: clean(t.Maghrib), Isha: clean(t.Isha) }
        }
        cache.set(key, out)
        return out
    } catch {
        cache.set(key, { ...(hit || {}), failAt: Date.now() })
        return null
    }
}

const zoneLabel = (tz) => ({ 'Asia/Jakarta': 'WIB', 'Asia/Pontianak': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT' }[tz] || tz)

onTick('notifsholat', async () => {
    const sock = global.sock
    if (!sock?.user || !global.db?.groups) return
    for (const [jid, g] of Object.entries(global.db.groups)) {
        const cfg = g?.sholat
        if (!cfg?.on || !cfg.city) continue
        const day = await fetchDay(cfg.city)
        if (!day) continue
        const now = partsIn(day.tz)
        cfg.sent ||= {}
        for (const [key, label] of Object.entries(NAMES)) {
            if (day.times[key] !== now.hm || cfg.sent[key] === now.ymd) continue
            cfg.sent[key] = now.ymd
            save()
            await sock.sendMessage(jid, { text: `🕌 Waktu *${label}* untuk wilayah ${cfg.city} (${day.times[key]} ${zoneLabel(day.tz)}).\nYuk sholat dulu. 🤲` }).catch(() => null)
        }
    }
})

let handler = async (m, { text, prefix, jid, reply, isAdmin, isOwner }) => {
    const p = prefix || '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || 'status').toLowerCase()
    const cfg = (gdata(jid).sholat ||= {})

    if (sub === 'status') {
        return reply(`🕌 *NOTIF SHOLAT*\nStatus: ${cfg.on ? '✅ Aktif' : '❌ Mati'}\nKota  : ${cfg.city || '-'}\n\n${p}notifsholat on <kota>\n${p}notifsholat off\n_Hanya admin yang bisa mengubah._`)
    }
    if (!isAdmin && !isOwner) return reply(global.mess.admin)

    if (sub === 'off') {
        cfg.on = false; save()
        return reply('❌ Pengingat sholat dimatikan.')
    }
    if (sub === 'on') {
        const city = args.slice(1).join(' ') || cfg.city
        if (!city) return reply(`Sebutkan kotanya.\nContoh: ${p}notifsholat on Jakarta`)
        const day = await fetchDay(city)
        if (!day) return reply(`Gagal mengambil jadwal untuk "${city}". Cek nama kota atau coba lagi.`)
        const t = day.times
        cfg.on = true; cfg.city = city; cfg.sent = {}
        save()
        return reply(`✅ Pengingat sholat *AKTIF* untuk ${city} (${zoneLabel(day.tz)}).\nHari ini: Subuh ${t.Fajr} • Dzuhur ${t.Dhuhr} • Ashar ${t.Asr} • Maghrib ${t.Maghrib} • Isya ${t.Isha}`)
    }
    return reply(`Perintah: ${p}notifsholat on <kota> / off / status`)
}

handler.command = ['notifsholat', 'pengingatsholat']
handler.help = ['notifsholat on|off']
handler.tags = ['group']
handler.group = true

export default handler
