/**
 * Kaguya MD V10 — AUTOLEAVE (owner)
 * Bot otomatis keluar dari grup yang sepi (tidak ada pesan member selama N hari).
 * Dikecualikan: grup sewa aktif, grup whitelist grupbot, dan grup yang diberi .autoleave jaga.
 *
 * .autoleave on <hari>   .autoleave off   .autoleave status   .autoleave cek
 * .autoleave jaga / lepas (di grup ini)   .autoleave daftar
 */

import { onTick } from '../../lib/features/group/admin-tools.js'
import { ownerSet, commit, stateLabel } from '../../lib/features/owner/owner-tools.js'
import { getActivity } from '../../lib/platform/whatsapp/client.js'
import { isGroupRented, isGroupAllowed } from '../../lib/security/access-control.js'

const DAY = 864e5
const RUN_EVERY = 6 * 36e5
const MAX_PER_RUN = 5
const cfg = () => (ownerSet().autoleave ||= { on: false, days: 14, protect: [], last: 0 })

async function scan(sock, days) {
    const all = await sock.groupFetchAllParticipating()
    const c = cfg()
    const idle = []
    let waiting = 0
    for (const [jid, meta] of Object.entries(all || {})) {
        if (c.protect.includes(jid)) continue
        if (isGroupAllowed(jid)) continue
        try { if (isGroupRented(jid)) continue } catch {}
        const { since, seen } = getActivity(jid)
        if (Date.now() - since < days * DAY) { waiting++; continue }
        const lastSeen = Math.max(since, ...Object.values(seen || {}).map(Number).filter(Number.isFinite))
        if (Date.now() - lastSeen >= days * DAY) idle.push({ jid, name: meta.subject || jid, idleDays: Math.floor((Date.now() - lastSeen) / DAY) })
    }
    return { idle, waiting, total: Object.keys(all || {}).length }
}

onTick('autoleave', async () => {
    const sock = global.sock
    const c = ownerSet().autoleave
    if (!sock?.user || !c?.on || Date.now() - (c.last || 0) < RUN_EVERY) return
    c.last = Date.now()
    commit()
    const { idle } = await scan(sock, c.days)
    const left = []
    for (const g of idle.slice(0, MAX_PER_RUN)) {
        await sock.sendMessage(g.jid, { text: `👋 Bot keluar karena grup ini tidak ada aktivitas selama ${g.idleDays} hari.\nKalau mau bot kembali, undang lagi atau hubungi owner.` }).catch(() => null)
        await new Promise(r => setTimeout(r, 2000))
        await sock.groupLeave(g.jid).then(() => left.push(g)).catch(() => null)
        await new Promise(r => setTimeout(r, 5000))
    }
    if (!left.length) return
    const text = `🚪 *AUTOLEAVE*\nBot keluar dari ${left.length} grup sepi (>${c.days} hari):\n${left.map(g => `• ${g.name}`).join('\n')}`
    for (const n of Array.isArray(global.owners) ? global.owners : []) {
        const num = String(n).replace(/\D/g, '')
        if (num) await sock.sendMessage(`${num}@s.whatsapp.net`, { text }).catch(() => null)
    }
})

let handler = async (m, { sock, text, prefix, jid, reply }) => {
    const p = prefix || '.'
    const c = cfg()
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || 'status').toLowerCase()

    if (sub === 'on') {
        const d = parseInt(args[1]) || c.days
        if (d < 3 || d > 365) return reply(`Contoh: ${p}autoleave on 14  (3 sampai 365 hari)`)
        c.on = true; c.days = d; c.last = 0; commit()
        return reply(`✅ Autoleave *AKTIF*: bot keluar dari grup tanpa pesan selama *${d} hari*.\nDicek tiap 6 jam, maksimal ${MAX_PER_RUN} grup per putaran.\n\nLihat dulu yang kena: ${p}autoleave cek\nLindungi grup ini: ${p}autoleave jaga`)
    }
    if (sub === 'off') { c.on = false; commit(); return reply('❌ Autoleave dimatikan.') }

    if (sub === 'jaga' || sub === 'lepas') {
        const target = /@g\.us$/.test(args[1] || '') ? args[1] : (m.isGroup ? jid : null)
        if (!target) return reply(`Pakai di dalam grup, atau sertakan id grup.\nContoh: ${p}autoleave ${sub} 1203xxxxxxxx@g.us`)
        if (sub === 'jaga') { if (!c.protect.includes(target)) c.protect.push(target) } else c.protect = c.protect.filter(x => x !== target)
        commit()
        return reply(sub === 'jaga' ? '🛡️ Grup ini dilindungi dari autoleave.' : '✅ Perlindungan grup ini dicabut.')
    }

    if (sub === 'daftar') {
        if (!c.protect.length) return reply('Belum ada grup yang dilindungi.')
        return reply(`*🛡️ GRUP DILINDUNGI*\n${c.protect.map((g, i) => `${i + 1}. ${g}`).join('\n')}`)
    }

    if (sub === 'cek') {
        const days = parseInt(args[1]) || c.days
        const { idle, waiting, total } = await scan(sock, days)
        const list = idle.slice(0, 20).map((g, i) => `${i + 1}. ${g.name} (${g.idleDays} hari sepi)`).join('\n')
        return reply(`*🔎 CEK AUTOLEAVE* (batas ${days} hari)\nTotal grup: ${total}\nKena: ${idle.length}${waiting ? `\nBelum cukup dipantau: ${waiting}` : ''}\n\n${list || '_Tidak ada grup yang kena._'}`)
    }

    return reply(
        `*🚪 AUTOLEAVE*\nStatus : ${stateLabel(c.on)}\nBatas  : ${c.days} hari tanpa pesan\nDilindungi: ${c.protect.length} grup\n\n` +
        `${p}autoleave on <hari>\n${p}autoleave off\n${p}autoleave cek [hari]\n${p}autoleave jaga / lepas\n${p}autoleave daftar`
    )
}

handler.command = ['autoleave']
handler.help = ['autoleave on|off|cek|jaga']
handler.tags = ['owner']
handler.owner = true

export default handler
