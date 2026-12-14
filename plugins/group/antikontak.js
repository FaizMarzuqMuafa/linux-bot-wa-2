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

const KONTAK_KINDS = ['kontak', 'lokasi', 'poll']

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const [sub] = String(text || '').trim().toLowerCase().split(/\s+/)

    const cfg = (g.antimedia ||= { on: false, kinds: [], warn: true })
    cfg.kinds ||= []
    const active = KONTAK_KINDS.every(k => cfg.kinds.includes(k)) && cfg.on
    if (sub === 'on') {
        for (const k of KONTAK_KINDS) if (!cfg.kinds.includes(k)) cfg.kinds.push(k)
        cfg.on = true
        if (cfg.warn === undefined) cfg.warn = true
        save()
        return reply('Antikontak: *ON*\nKiriman kontak, lokasi, dan polling dari non-admin akan dihapus.')
    }
    if (sub === 'off') {
        cfg.kinds = cfg.kinds.filter(k => !KONTAK_KINDS.includes(k))
        if (!cfg.kinds.length) cfg.on = false
        save()
        return reply('Antikontak: *OFF*')
    }
    return reply(`*▢ ANTIKONTAK*\nStatus : *${active ? 'ON' : 'OFF'}*\nJenis  : kontak, lokasi, polling\n\n${prefix}antikontak on / off\n\n_Memakai fitur antimedia di .guard, jenis media lain tidak terpengaruh._`)
}

handler.command = ['antikontak']
handler.help = ['antikontak on/off']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
