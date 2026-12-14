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

import { gdata, save, onParticipants, idsOf, userOf, partJid, logMod } from '../../lib/features/group/admin-tools.js'
import { getMeta, isAdminJid } from '../../lib/platform/whatsapp/client.js'
import { isOwnerNumber } from '../../lib/core/runtime.js'
import { say } from '../../lib/features/group/group-shield.js'

onParticipants('jointrack', async (sock, update) => {
    if (update?.action !== 'add') return
    const jid = update.id
    const cfg = gdata(jid, false)?.jointrack
    if (!cfg?.on) return

    if (update.author) {
        const meta = await getMeta(sock, jid, true).catch(() => null)
        const authorSelf = (update.participants || []).some(p => userOf(partJid(p)) === userOf(update.author))
        if (!authorSelf && meta && isAdminJid(meta, update.author)) return
        if (!authorSelf && await isOwnerNumber(sock, userOf(update.author))) return
    }

    const log = (cfg.log ||= {})
    const blocked = (cfg.blocked ||= {})
    const now = Date.now()
    const windowMs = (Number(cfg.hours) || 24) * 3600e3
    const max = Number(cfg.max) || 3
    const kick = []

    for (const p of update.participants || []) {
        const keys = typeof p === 'string' ? [userOf(p)] : idsOf(p).map(userOf)
        const jidOfP = partJid(p)
        if (!jidOfP) continue
        const key = keys[0]
        const list = (log[key] || []).filter(t => now - t < windowMs)
        list.push(now)
        log[key] = list
        if (keys.some(k => blocked[k])) { kick.push(jidOfP); continue }
        if (list.length >= max) {
            for (const k of keys) blocked[k] = now
            kick.push(jidOfP)
        }
    }
    save()
    if (!kick.length) return
    await sock.groupParticipantsUpdate(jid, kick, 'remove').catch(() => null)
    logMod(jid, '', 'jointrack', kick.map(userOf).join(', '))
    await say(sock, jid, `🚫 ${kick.map(j => '@' + userOf(j)).join(' ')} dikeluarkan: keluar-masuk grup berulang kali (${max}x dalam ${cfg.hours || 24} jam) atau sudah diblokir.\n_Buka blokir: .jointrack unblock <nomor>_`, kick)
})

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const cfg = (g.jointrack ||= { on: false, max: 3, hours: 24, log: {}, blocked: {} })
    cfg.blocked ||= {}
    const [sub, val] = String(text || '').trim().toLowerCase().split(/\s+/)

    if (sub === 'on' || sub === 'off') {
        cfg.on = sub === 'on'
        save()
        return reply(`Jointrack: *${sub.toUpperCase()}*`)
    }
    if (sub === 'max') {
        const n = parseInt(val)
        if (!(n >= 2 && n <= 20)) return reply(`Contoh: ${prefix}jointrack max 3 (2-20)`)
        cfg.max = n
        save()
        return reply(`Batas masuk grup: *${n}x* dalam ${cfg.hours} jam.`)
    }
    if (sub === 'jam') {
        const n = parseInt(val)
        if (!(n >= 1 && n <= 720)) return reply(`Contoh: ${prefix}jointrack jam 24 (1-720)`)
        cfg.hours = n
        save()
        return reply(`Jendela pemantauan: *${n} jam*.`)
    }
    if (sub === 'unblock') {
        const num = String(val || '').replace(/\D/g, '')
        if (!num || !cfg.blocked[num]) return reply('Nomor itu tidak ada di daftar blokir.')
        delete cfg.blocked[num]
        delete cfg.log?.[num]
        save()
        return reply(`✅ Blokir @${num} dibuka.`, { mentions: [`${num}@s.whatsapp.net`] })
    }
    if (sub === 'list') {
        const keys = Object.keys(cfg.blocked)
        return reply(keys.length ? `*▢ DIBLOKIR JOINTRACK* (${keys.length})\n${keys.map(k => `-▢ ${k}`).join('\n')}` : 'Belum ada akun yang diblokir.')
    }
    return reply(
        `*▢ JOINTRACK*\nStatus : *${cfg.on ? 'ON' : 'OFF'}*\nBatas  : ${cfg.max}x masuk dalam ${cfg.hours} jam\nDiblokir: ${Object.keys(cfg.blocked).length} akun\n\n` +
        `${prefix}jointrack on / off\n${prefix}jointrack max <angka>\n${prefix}jointrack jam <jam>\n${prefix}jointrack list\n${prefix}jointrack unblock <nomor>\n\n_Yang ditambahkan oleh admin tidak dihitung._`
    )
}

handler.command = ['jointrack']
handler.help = ['jointrack on/off', 'jointrack max <angka>', 'jointrack list', 'jointrack unblock <nomor>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
