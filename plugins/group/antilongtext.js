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

import { gdata, save, onMessage } from '../../lib/features/group/admin-tools.js'
import { isExempt, punish } from '../../lib/features/group/group-shield.js'

const emojiRun = (n) => new RegExp(`(?:\\p{Extended_Pictographic}[\\uFE0F\\u200D\\u{1F3FB}-\\u{1F3FF}]*){${n},}`, 'u')

onMessage('antilongtext', async (sock, m, ctx = {}) => {
    const jid = m.chat || m.key?.remoteJid
    if (!jid?.endsWith('@g.us') || m.key?.fromMe) return false
    const cfg = gdata(jid, false)?.antilongtext
    if (!cfg?.on) return false
    const body = m.body || m.text || ''
    if (!body) return false

    const max = Number(cfg.max) || 1500
    const emoji = Number(cfg.emoji) || 15
    let reason = ''
    if (body.length > max) reason = `dilarang mengirim teks lebih dari ${max} karakter.`
    else if (emojiRun(emoji).test(body)) reason = `dilarang mengirim ${emoji} emoji beruntun atau lebih.`
    if (!reason) return false
    if (await isExempt(sock, jid, m, ctx)) return false

    await punish(sock, m, jid, reason, { warn: cfg.warn !== false, kick: !!cfg.kick }, ctx.sender)
    return true
})

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const cfg = (g.antilongtext ||= { on: false, max: 1500, emoji: 15, warn: true, kick: false })
    const [sub, a] = String(text || '').trim().toLowerCase().split(/\s+/)

    if (sub === 'on' || sub === 'off') {
        cfg.on = sub === 'on'
        save()
        return reply(`Antilongtext: *${sub.toUpperCase()}*`)
    }
    if (sub === 'max') {
        const n = parseInt(a)
        if (!(n >= 200 && n <= 4000)) return reply(`Contoh: ${prefix}antilongtext max 1500 (200-4000 karakter)`)
        cfg.max = n
        save()
        return reply(`Batas panjang teks: *${n}* karakter.`)
    }
    if (sub === 'emoji') {
        const n = parseInt(a)
        if (!(n >= 5 && n <= 100)) return reply(`Contoh: ${prefix}antilongtext emoji 15 (5-100)`)
        cfg.emoji = n
        save()
        return reply(`Batas emoji beruntun: *${n}*.`)
    }
    if (sub === 'warn' || sub === 'kick') {
        if (!['on', 'off'].includes(a)) return reply(`Pakai: ${prefix}antilongtext ${sub} on / off`)
        cfg[sub] = a === 'on'
        save()
        return reply(`Antilongtext ${sub}: *${a.toUpperCase()}*`)
    }
    return reply(
        `*▢ ANTILONGTEXT*\nStatus : *${cfg.on ? 'ON' : 'OFF'}*\nMaks teks : ${cfg.max} karakter\nMaks emoji beruntun : ${cfg.emoji}\nWarn : ${cfg.warn !== false ? 'ON' : 'OFF'}   Kick: ${cfg.kick ? 'ON' : 'OFF'}\n\n` +
        `${prefix}antilongtext on / off\n${prefix}antilongtext max <karakter>\n${prefix}antilongtext emoji <jumlah>\n${prefix}antilongtext warn on / off\n${prefix}antilongtext kick on / off`
    )
}

handler.command = ['antilongtext']
handler.help = ['antilongtext on/off', 'antilongtext max <karakter>', 'antilongtext emoji <jumlah>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
