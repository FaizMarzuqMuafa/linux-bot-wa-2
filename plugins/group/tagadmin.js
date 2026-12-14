/**
 * Kaguya MD V10 — TAGADMIN
 * Tag semua admin grup sekaligus (lapor cepat). Member biasa dibatasi cooldown 60 detik.
 */

import { userOf } from '../../lib/features/group/admin-tools.js'
import { getMeta } from '../../lib/platform/whatsapp/client.js'

const CD = 60_000
const last = (global.__tagAdminCd ||= new Map())

let handler = async (m, { sock, text, jid, reply, isAdmin, isOwner }) => {
    const key = `${jid}|${userOf(m.sender)}`
    if (!isAdmin && !isOwner) {
        const wait = (last.get(key) || 0) + CD - Date.now()
        if (wait > 0) return reply(`⏳ Tunggu ${Math.ceil(wait / 1000)} detik lagi sebelum tag admin lagi.`)
    }

    const meta = await getMeta(sock, jid, true).catch(() => null)
    if (!meta) return reply('Gagal mengambil data grup.')

    const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(userOf)
    const admins = (meta.participants || []).filter(p => p.admin && ![p.id, p.lid, p.phoneNumber].filter(Boolean).map(userOf).some(i => me.includes(i)))
    if (!admins.length) return reply('Tidak ada admin lain di grup ini.')

    last.set(key, Date.now())
    if (last.size > 2000) last.delete(last.keys().next().value)

    const reason = String(text || '').trim().slice(0, 300)
    const quoted = String(m.quoted?.text || '').trim().slice(0, 300)
    const lines = [`🚨 *PANGGILAN ADMIN*`, `Dari: @${userOf(m.sender)}`]
    if (reason) lines.push(`Pesan: ${reason}`)
    if (quoted) lines.push(`Pesan yang dibalas: "${quoted}"`)
    lines.push('', admins.map(p => `@${userOf(p.id)}`).join(' '))

    return reply(lines.join('\n'), { mentions: [m.sender, ...admins.map(p => p.id)] })
}

handler.command = ['tagadmin', 'tagadm', 'panggiladmin']
handler.help = ['tagadmin [pesan]']
handler.tags = ['group']
handler.group = true

export default handler
