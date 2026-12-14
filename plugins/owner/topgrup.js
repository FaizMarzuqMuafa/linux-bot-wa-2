/**
 * Kaguya MD V10 — TOPGRUP (owner)
 * Ranking grup yang paling banyak memakai bot. Hitungan mulai sejak patch handler.js dipasang.
 * Butuh patch kecil di lib/handler.js (sudah ada di paket update ini).
 *
 * .topgrup [hari]   (kosong = total keseluruhan, angka = N hari terakhir, maks 14)
 */

import { onTick, save, wibParts } from '../../lib/features/group/admin-tools.js'
import { getMeta } from '../../lib/platform/whatsapp/client.js'

const KEEP_DAYS = 14
let dirty = false

global.recordGroupCmd = (jid, command) => {
    if (!jid || !String(jid).endsWith('@g.us') || !global.db) return
    const g = ((global.db.groups ||= {})[jid] ||= {})
    const s = (g.cmdstat ||= { total: 0, since: Date.now(), days: {} })
    s.total++
    const ymd = wibParts().ymd
    s.days[ymd] = (s.days[ymd] || 0) + 1
    const keys = Object.keys(s.days)
    if (keys.length > KEEP_DAYS) for (const k of keys.sort().slice(0, keys.length - KEEP_DAYS)) delete s.days[k]
    dirty = true
}

onTick('topgrup-save', async () => {
    if (!dirty) return
    dirty = false
    save()
})

const names = (global.__topgrupNames ||= new Map())

let handler = async (m, { sock, text, reply }) => {
    const days = Math.min(Math.max(parseInt(text) || 0, 0), KEEP_DAYS)
    const since = days ? Array.from({ length: days }, (_, i) => wibParts(Date.now() - i * 864e5).ymd) : null

    const rows = Object.entries(global.db?.groups || {})
        .map(([jid, g]) => {
            const s = g?.cmdstat
            if (!s) return null
            const n = since ? since.reduce((a, d) => a + (s.days?.[d] || 0), 0) : s.total
            return n > 0 ? { jid, n } : null
        })
        .filter(Boolean)
        .sort((a, b) => b.n - a.n)

    if (!rows.length) return reply('Belum ada pemakaian command di grup yang tercatat.\n(Pencatatan baru berjalan setelah patch handler.js dipasang.)')

    const top = rows.slice(0, 10)
    for (const r of top) {
        if (!names.has(r.jid)) names.set(r.jid, (await getMeta(sock, r.jid).catch(() => null))?.subject || r.jid)
    }
    const medal = ['🥇', '🥈', '🥉']
    const lines = top.map((r, i) => `${medal[i] || `${i + 1}.`} ${names.get(r.jid)} — ${r.n.toLocaleString('id-ID')}x`)
    const total = rows.reduce((a, r) => a + r.n, 0)
    return reply(`*📈 TOP GRUP PEMAKAI BOT*\n${days ? `${days} hari terakhir` : 'Total keseluruhan'}\n\n${lines.join('\n')}\n\nGrup aktif: ${rows.length} • Total command: ${total.toLocaleString('id-ID')}`)
}

handler.command = ['topgrup', 'statgrup']
handler.help = ['topgrup [hari]']
handler.tags = ['owner']
handler.owner = true

export default handler
