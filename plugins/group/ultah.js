/**
 * Kaguya MD V10 — ULTAH
 * Simpan tanggal ulang tahun member, bot kirim ucapan otomatis jam 07:00 WIB.
 * Perintah: setultah, delultah, listultah, ultah on/off
 */

import { gdata, save, onTick, wibParts, userOf } from '../../lib/features/group/admin-tools.js'
import { pickTargetJid } from '../../lib/security/access-control.js'

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const MAXDAY = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0

const parseDate = (s = '') => {
    const hit = String(s).match(/^(\d{1,2})[-/.](\d{1,2})$/)
    if (!hit) return null
    const d = +hit[1], mo = +hit[2]
    if (mo < 1 || mo > 12 || d < 1 || d > MAXDAY[mo - 1]) return null
    return { d, mo }
}

const daysUntil = (e, ymd) => {
    const [y, mo, d] = ymd.split('-').map(Number)
    const today = Date.UTC(y, mo - 1, d)
    const at = (yr) => Date.UTC(yr, e.mo - 1, e.d === 29 && e.mo === 2 && !isLeap(yr) ? 28 : e.d)
    let t = at(y)
    if (t < today) t = at(y + 1)
    return Math.round((t - today) / 864e5)
}

onTick('ultah', async () => {
    const sock = global.sock
    if (!sock?.user || !global.db?.groups) return
    const now = wibParts()
    if (now.hm !== '07:00') return
    const [y, mo, d] = now.ymd.split('-').map(Number)
    for (const [jid, g] of Object.entries(global.db.groups)) {
        const cfg = g?.ultah
        if (!cfg?.on || cfg.last === now.ymd) continue
        cfg.last = now.ymd
        save()
        const hit = Object.values(cfg.list || {}).filter(e => {
            if (e.d === d && e.mo === mo) return true
            return e.d === 29 && e.mo === 2 && !isLeap(y) && d === 28 && mo === 2
        })
        if (!hit.length) continue
        const tags = hit.map(e => `@${userOf(e.jid)}`).join(' ')
        await sock.sendMessage(jid, {
            text: `🎂 *SELAMAT ULANG TAHUN!*\n\n${tags}\n\nSemoga panjang umur, sehat selalu, dan semua harapanmu terkabul. 🎉🥳`,
            mentions: hit.map(e => e.jid)
        }).catch(() => null)
    }
})

let handler = async (m, { text, prefix, command, jid, reply, isAdmin, isOwner }) => {
    const p = prefix || '.'
    const g = gdata(jid)
    const cfg = (g.ultah ||= { on: false, list: {} })
    cfg.list ||= {}
    const raw = String(text || '').trim()
    const now = wibParts()

    if (command === 'setultah') {
        const dateTok = raw.split(/\s+/).find(t => parseDate(t))
        const date = parseDate(dateTok)
        if (!date) return reply(`Format tanggal salah.\nContoh: ${p}setultah 17-08\n(admin untuk orang lain: ${p}setultah 17-08 @user)`)
        const other = pickTargetJid(m, raw.replace(dateTok, ''))
        if (other && userOf(other) !== userOf(m.sender) && !isAdmin && !isOwner) return reply(global.mess.admin)
        const who = other || m.sender
        cfg.list[userOf(who)] = { jid: who, ...date }
        save()
        return reply(`🎂 Ultah @${userOf(who)} disimpan: *${date.d} ${BULAN[date.mo - 1]}*.${cfg.on ? '' : `\n\n_Ucapan otomatis belum aktif. Admin: ${p}ultah on_`}`, { mentions: [who] })
    }

    if (command === 'delultah') {
        const other = pickTargetJid(m, raw)
        if (other && userOf(other) !== userOf(m.sender) && !isAdmin && !isOwner) return reply(global.mess.admin)
        const who = other || m.sender
        if (!cfg.list[userOf(who)]) return reply('Tanggal ultah itu belum tersimpan.')
        delete cfg.list[userOf(who)]
        save()
        return reply(`✅ Ultah @${userOf(who)} dihapus.`, { mentions: [who] })
    }

    if (command === 'listultah') {
        const rows = Object.values(cfg.list)
            .map(e => ({ ...e, left: daysUntil(e, now.ymd) }))
            .sort((a, b) => a.left - b.left)
            .slice(0, 15)
        if (!rows.length) return reply(`Belum ada data ultah.\nIsi dengan ${p}setultah 17-08`)
        const lines = rows.map((e, i) => `${i + 1}. @${userOf(e.jid)} — ${e.d} ${BULAN[e.mo - 1]} ${e.left === 0 ? '(HARI INI 🎉)' : `(${e.left} hari lagi)`}`)
        return reply(`*🎂 ULTAH TERDEKAT*\n\n${lines.join('\n')}`, { mentions: rows.map(e => e.jid) })
    }

    // .ultah
    const sub = raw.split(/\s+/)[0]?.toLowerCase()
    if (['on', 'off'].includes(sub)) {
        if (!isAdmin && !isOwner) return reply(global.mess.admin)
        cfg.on = sub === 'on'
        save()
        return reply(`Ucapan ultah otomatis ${cfg.on ? '✅ *AKTIF* (jam 07:00 WIB)' : '❌ dimatikan'}.`)
    }
    return reply(
        `*🎂 ULTAH GRUP*\nUcapan otomatis: ${cfg.on ? '✅ Aktif' : '❌ Mati'}\nTersimpan: ${Object.keys(cfg.list).length} member\n\n` +
        `${p}setultah 17-08\n${p}delultah\n${p}listultah\n${p}ultah on / off  (admin)`
    )
}

handler.command = ['ultah', 'setultah', 'delultah', 'listultah']
handler.help = ['ultah', 'setultah <dd-mm>', 'delultah', 'listultah']
handler.tags = ['group']
handler.group = true

export default handler
