/**
 * Kaguya MD V10 — VOTEKICK
 * Member voting untuk mengeluarkan member lain. Admin & owner tidak bisa jadi target.
 */

import { gdata, save, onTick, userOf, idsOf } from '../../lib/features/group/admin-tools.js'
import { getMeta, botIsAdmin } from '../../lib/platform/whatsapp/client.js'
import { pickTargetJid } from '../../lib/security/access-control.js'
import { isOwnerNumber } from '../../lib/core/runtime.js'

const TTL = 10 * 60_000
const DEFAULT_NEED = 5

onTick('votekick', async () => {
    const sock = global.sock
    if (!sock?.user || !global.db?.groups) return
    for (const [jid, g] of Object.entries(global.db.groups)) {
        const v = g?.votekick?.active
        if (!v || Date.now() < v.exp) continue
        delete g.votekick.active
        save()
        await sock.sendMessage(jid, {
            text: `⌛ Votekick untuk @${v.num} kedaluwarsa.\nSuara setuju ${v.yes.length}/${v.need}, tidak ada yang dikeluarkan.`,
            mentions: [v.jid]
        }).catch(() => null)
    }
})

const findPart = (meta, jid) => {
    const want = userOf(jid)
    return (meta?.participants || []).find(p => idsOf(p).some(i => userOf(i) === want))
}

let handler = async (m, { sock, text, prefix, jid, reply, isAdmin, isOwner }) => {
    const p = prefix || '.'
    const g = gdata(jid)
    const cfg = (g.votekick ||= { need: DEFAULT_NEED })
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || '').toLowerCase()
    const v = cfg.active
    const me = userOf(m.sender)

    const status = () => {
        if (!v) return `Tidak ada votekick yang berjalan.\nMulai: ${p}votekick @user\nSyarat: ${cfg.need} suara setuju (diubah admin lewat ${p}votekick set <jumlah>).`
        const sisa = Math.max(0, Math.ceil((v.exp - Date.now()) / 60000))
        return `🗳️ *VOTEKICK* @${v.num}\n✅ Setuju : ${v.yes.length}/${v.need}\n❌ Tidak  : ${v.no.length}\n⏳ Sisa   : ${sisa} menit\n\nSuara: ${p}votekick ya / ${p}votekick tidak`
    }

    if (!sub || sub === 'status') {
        if (!sub && !v) return reply(status())
        if (sub === 'status') return reply(status(), { mentions: v ? [v.jid] : [] })
    }

    if (sub === 'set') {
        if (!isAdmin && !isOwner) return reply(global.mess.admin)
        const n = parseInt(args[1])
        if (!n || n < 2 || n > 50) return reply(`Contoh: ${p}votekick set 5  (2 sampai 50 suara)`)
        cfg.need = n
        save()
        return reply(`✅ Syarat votekick diubah jadi *${n}* suara setuju.`)
    }

    if (sub === 'batal' || sub === 'cancel') {
        if (!isAdmin && !isOwner) return reply(global.mess.admin)
        if (!v) return reply('Tidak ada votekick yang berjalan.')
        delete cfg.active
        save()
        return reply('✅ Votekick dibatalkan oleh admin.')
    }

    if (['ya', 'setuju', 'yes', 'tidak', 'no', 'gak', 'ga'].includes(sub)) {
        if (!v) return reply('Tidak ada votekick yang berjalan.')
        if (me === v.num) return reply('Target votekick tidak boleh ikut voting.')
        const yes = ['ya', 'setuju', 'yes'].includes(sub)
        v.yes = v.yes.filter(x => x !== me)
        v.no = v.no.filter(x => x !== me)
        ;(yes ? v.yes : v.no).push(me)
        save()

        if (v.yes.length >= v.need && v.yes.length > v.no.length) {
            const meta = await getMeta(sock, jid, true).catch(() => null)
            const part = findPart(meta, v.jid)
            delete cfg.active
            save()
            if (!part) return reply(`@${v.num} sudah tidak ada di grup.`, { mentions: [v.jid] })
            if (!botIsAdmin(sock, meta)) return reply('Suara cukup, tapi bot bukan admin jadi tidak bisa mengeluarkan. Jadikan bot admin dulu.')
            await reply(`🗳️ Suara cukup (${v.yes.length}). @${v.num} dikeluarkan dari grup.`, { mentions: [v.jid] })
            return sock.groupParticipantsUpdate(jid, [part.id], 'remove').catch(() => reply('Gagal mengeluarkan member.'))
        }
        return reply(status(), { mentions: [v.jid] })
    }

    if (v) return reply(`Masih ada votekick berjalan.\n\n${status()}`, { mentions: [v.jid] })

    const target = pickTargetJid(m, text)
    if (!target) return reply(`Tag atau reply member yang mau di-votekick.\nContoh: ${p}votekick @user`)

    const meta = await getMeta(sock, jid, true).catch(() => null)
    if (!meta) return reply('Gagal mengambil data grup.')
    if (!botIsAdmin(sock, meta)) return reply('Bot harus jadi admin dulu supaya bisa mengeluarkan member.')

    const part = findPart(meta, target)
    if (!part) return reply('Target bukan member grup ini.')
    if (part.admin) return reply('Admin grup tidak bisa di-votekick.')
    const ids = idsOf(part).map(userOf)
    if (ids.includes(userOf(sock.user?.id)) || ids.includes(userOf(sock.user?.lid))) return reply('Tidak bisa votekick bot.')
    for (const id of ids) if (await isOwnerNumber(sock, id)) return reply('Owner bot tidak bisa di-votekick.')
    if (ids.includes(me)) return reply('Tidak bisa votekick diri sendiri.')

    const num = userOf(part.id)
    cfg.active = { jid: part.id, num, by: me, yes: [me], no: [], need: cfg.need || DEFAULT_NEED, exp: Date.now() + TTL }
    save()
    return reply(
        `🗳️ *VOTEKICK DIMULAI*\nTarget : @${num}\nSyarat : ${cfg.active.need} suara setuju\nBatas  : 10 menit\n\nSetuju: ${p}votekick ya\nTidak : ${p}votekick tidak\n\n_Suara pertama dari pengaju sudah dihitung._`,
        { mentions: [part.id] }
    )
}

handler.command = ['votekick', 'vk']
handler.help = ['votekick @user']
handler.tags = ['group']
handler.group = true

export default handler
