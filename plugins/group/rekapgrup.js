/**
 * Kaguya MD V10 — REKAP GRUP
 * Ringkasan aktivitas grup: total chat, top member, member aktif, aksi moderasi.
 * Auto mingguan: Minggu 20:00 WIB (aktifkan dengan .rekapgrup auto on).
 */

import { gdata, save, onTick, wibParts, userOf, idsOf } from '../../lib/features/group/admin-tools.js'
import { getMeta, getMessageCounts, getActivity, memberId } from '../../lib/platform/whatsapp/client.js'
import { formatWib } from '../../lib/core/runtime.js'

const DAY = 864e5

async function buildRecap(sock, jid) {
    const meta = await getMeta(sock, jid, true)
    const g = gdata(jid)
    const cfg = (g.rekapgrup ||= {})
    const snap = cfg.snap || { counts: {}, t: null }
    const { since, counts } = getMessageCounts(jid)
    const { seen } = getActivity(jid)

    const rows = []
    let total = 0
    for (const p of meta.participants || []) {
        const keys = [...new Set(idsOf(p).map(memberId))]
        const now = keys.reduce((n, k) => n + (counts[k] || 0), 0)
        const before = keys.reduce((n, k) => n + (snap.counts[k] || 0), 0)
        const diff = Math.max(0, now - before)
        total += diff
        if (diff > 0) rows.push({ id: p.id, diff })
    }
    rows.sort((a, b) => b.diff - a.diff)

    const members = (meta.participants || []).length
    const admins = (meta.participants || []).filter(p => p.admin).length
    const weekAgo = Date.now() - 7 * DAY
    const active = (meta.participants || []).filter(p => idsOf(p).some(i => (seen[memberId(i)] || 0) >= weekAgo)).length

    const modItems = (g.modlog?.items || []).filter(i => i.t >= (snap.t || weekAgo))
    const from = snap.t || since
    const top = rows.slice(0, 5)
    const medal = ['🥇', '🥈', '🥉', '4.', '5.']

    const text =
        `📊 *REKAP GRUP* — ${meta.subject || ''}\n` +
        `Periode: ${formatWib(from)} → sekarang\n\n` +
        `👥 Member     : ${members} (admin ${admins})\n` +
        `🟢 Aktif 7 hr : ${active} member\n` +
        `💬 Total chat : ${total.toLocaleString('id-ID')}\n` +
        `🛡️ Aksi admin : ${modItems.length}\n\n` +
        (top.length ? `*Paling aktif*\n${top.map((r, i) => `${medal[i]} @${userOf(r.id)} — ${r.diff} chat`).join('\n')}` : '_Belum ada chat tercatat di periode ini._')

    return { text, mentions: top.map(r => r.id), counts }
}

onTick('rekapgrup', async () => {
    const sock = global.sock
    if (!sock?.user || !global.db?.groups) return
    const now = wibParts()
    if (now.day !== 0 || now.hm !== '20:00') return
    for (const [jid, g] of Object.entries(global.db.groups)) {
        const cfg = g?.rekapgrup
        if (!cfg?.auto || cfg.lastAuto === now.ymd) continue
        cfg.lastAuto = now.ymd
        save()
        try {
            const r = await buildRecap(sock, jid)
            await sock.sendMessage(jid, { text: r.text, mentions: r.mentions })
            cfg.snap = { counts: { ...r.counts }, t: Date.now() }
            save()
        } catch (e) { console.error('[REKAPGRUP]', e.message) }
    }
})

let handler = async (m, { sock, text, prefix, jid, reply, isAdmin, isOwner }) => {
    const p = prefix || '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || '').toLowerCase()
    const cfg = (gdata(jid).rekapgrup ||= {})

    if (sub === 'auto') {
        if (!isAdmin && !isOwner) return reply(global.mess.admin)
        const v = (args[1] || '').toLowerCase()
        if (!['on', 'off'].includes(v)) return reply(`Rekap otomatis: ${cfg.auto ? '✅ Aktif' : '❌ Mati'}\n${p}rekapgrup auto on / off`)
        cfg.auto = v === 'on'
        save()
        return reply(`Rekap mingguan otomatis ${cfg.auto ? '✅ *AKTIF* (Minggu 20:00 WIB)' : '❌ dimatikan'}.`)
    }

    if (sub === 'reset') {
        if (!isAdmin && !isOwner) return reply(global.mess.admin)
        const { counts } = getMessageCounts(jid)
        cfg.snap = { counts: { ...counts }, t: Date.now() }
        save()
        return reply('✅ Periode rekap dimulai ulang dari sekarang.')
    }

    try {
        const r = await buildRecap(sock, jid)
        return reply(`${r.text}\n\n_${p}rekapgrup reset • ${p}rekapgrup auto on_`, { mentions: r.mentions })
    } catch (e) {
        return reply('Gagal membuat rekap: ' + (e?.message || e))
    }
}

handler.command = ['rekapgrup']
handler.help = ['rekapgrup']
handler.tags = ['group']
handler.group = true

export default handler
