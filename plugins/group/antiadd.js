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

import { getMeta, isAdminJid, memberId } from '../../lib/platform/whatsapp/client.js'
import { isOwnerNumber } from '../../lib/core/runtime.js'
import { gdata, save, onParticipants, partJid, userOf, wibParts, logMod } from '../../lib/features/group/admin-tools.js'

onParticipants('antiadd', async (sock, update) => {
    if (update?.action !== 'add' || !update.author) return
    const cfg = gdata(update.id, false)?.antiadd
    if (!cfg?.on) return

    const added = (update.participants || []).map(partJid).filter(Boolean)
    const authorKey = userOf(update.author)
    if (!added.length || added.some(j => userOf(j) === authorKey)) return

    const bots = [sock.user?.id, sock.user?.lid].filter(Boolean).map(id => userOf(sock.decodeJid(id)))
    if (bots.includes(authorKey)) return

    const meta = await getMeta(sock, update.id, true).catch(() => null)
    if (meta && isAdminJid(meta, update.author)) return
    if (await isOwnerNumber(sock, authorKey)) return

    const day = wibParts().ymd
    const counts = (cfg.counts ||= {})
    const c = (counts[authorKey] ||= { day, n: 0 })
    if (c.day !== day) { c.day = day; c.n = 0 }

    const allowed = Math.max(0, (Number(cfg.max) || 0) - c.n)
    const ok = added.slice(0, allowed)
    const bad = added.slice(allowed)
    c.n += ok.length
    save()
    if (!bad.length) return

    await sock.groupParticipantsUpdate(update.id, bad, 'remove').catch(() => null)
    await sock.sendMessage(update.id, {
        text: `🚫 @${authorKey} bukan admin, jadi ${bad.map(j => `@${userOf(j)}`).join(' ')} dikeluarkan lagi.\nMenambah member hanya boleh oleh admin${Number(cfg.max) ? ` (kuota member biasa ${cfg.max} per hari)` : ''}.`,
        mentions: [update.author, ...bad]
    }).catch(() => null)
    logMod(update.id, update.author, 'antiadd', bad.map(userOf).join(', '))
})

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const cfg = (g.antiadd ||= { on: false, max: 0 })
    const [sub, val] = String(text || '').trim().toLowerCase().split(/\s+/)

    if (sub === 'on' || sub === 'off') {
        cfg.on = sub === 'on'
        save()
        return reply(`Antiadd: *${sub.toUpperCase()}*\n${cfg.on ? 'Member yang ditambahkan oleh non-admin akan dikeluarkan lagi.' : ''}`.trim())
    }

    if (sub === 'max') {
        const n = parseInt(val)
        if (!Number.isFinite(n) || n < 0 || n > 50) return reply(`Contoh: ${prefix}antiadd max 3\n(0 = member biasa tidak boleh menambah sama sekali)`)
        cfg.max = n
        save()
        return reply(`Kuota member biasa menambah member: *${n}* per hari.${cfg.on ? '' : `\nAktifkan dengan ${prefix}antiadd on`}`)
    }

    return reply(
        `*▢ ANTIADD*\nStatus : *${cfg.on ? 'ON' : 'OFF'}*\nKuota  : ${cfg.max || 0} per hari untuk member biasa\n\n` +
        `${prefix}antiadd on / off\n${prefix}antiadd max <angka>\n\n_Admin dan owner bebas menambah member._`
    )
}

handler.command = ['antiadd']
handler.help = ['antiadd on/off', 'antiadd max <angka>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
