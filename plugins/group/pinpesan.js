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

import { waError } from '../../lib/platform/whatsapp/client.js'

const DURATION = { '24h': 86400, '1d': 86400, '7d': 604800, '30d': 2592000 }

let handler = async (m, { sock, text, prefix, jid, reply }) => {
    if (!m.quoted?.id) return reply('Reply pesan yang mau disematkan.')

    try {
        const key = String(text || '').trim().toLowerCase() || '7d'
        const time = DURATION[key]
        if (!time) return reply(`Durasi pilihan: 24h, 7d, atau 30d.\nContoh: ${prefix}pinpesan 7d`)

        await sock.sendMessage(jid, { pin: m.quoted.fakeKey, type: 1, time })
        return reply(`📌 Pesan disematkan selama *${key === '1d' ? '24h' : key}*.`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['pinpesan']
handler.help = ['pinpesan [24h/7d/30d]']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
