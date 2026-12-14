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

import { gdata, save } from '../../lib/features/group/admin-tools.js'

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const [sub, val] = String(text || '').trim().toLowerCase().split(/\s+/)

    const cfg = (g.antitag ||= { on: false, max: 5, warn: true })
    if (sub === 'on' || sub === 'off') {
        cfg.on = sub === 'on'
        if (cfg.on && cfg.warn === undefined) cfg.warn = true
        save()
        return reply(`Antimention: *${sub.toUpperCase()}*\nPesan yang me-mention ${cfg.max || 5} orang atau lebih sekaligus akan dihapus.`)
    }
    if (sub === 'max') {
        const n = parseInt(val)
        if (!(n >= 2 && n <= 50)) return reply(`Contoh: ${prefix}antimention max 5 (2-50)`)
        cfg.max = n
        save()
        return reply(`Batas mention: *${n}* orang per pesan.`)
    }
    return reply(`*▢ ANTIMENTION*\nStatus : *${cfg.on ? 'ON' : 'OFF'}*\nBatas  : ${cfg.max || 5} mention per pesan\n\n${prefix}antimention on / off\n${prefix}antimention max <jumlah>\n\n_Sama dengan fitur antitag di .guard._`)
}

handler.command = ['antimention']
handler.help = ['antimention on/off', 'antimention max <jumlah>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
