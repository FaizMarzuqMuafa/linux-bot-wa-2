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

import { waError, updateGroupSetting } from '../../lib/platform/whatsapp/client.js'

const ON = ['on', 'aktif']
const OFF = ['off', 'mati', 'nonaktif']

let handler = async (m, ctx) => {
    const { text = '', jid, prefix, reply } = ctx
    const p = prefix || '.'
    const raw = text.trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const value = raw.slice(sub.length).trim()
    const g = () => global.db.groups?.[jid] || {}

    try {
    const cfg = g().hukuman || {}
    if (ON.includes(sub)) { updateGroupSetting(jid, 'hukuman', { on: true, muteAt: cfg.muteAt || 2, muteMin: cfg.muteMin || 10 }); return reply(`Hukuman bertingkat *ON*.\nPelanggar: warn → di warn ke-${cfg.muteAt || 2} di-mute ${cfg.muteMin || 10} menit → dikeluarkan di batas ${p}setwarn.`) }
    if (OFF.includes(sub)) { updateGroupSetting(jid, 'hukuman', { on: false }); return reply('Hukuman bertingkat *OFF*.') }
    if (sub === 'mute') {
        const [a, b] = value.split(/\s+/).map(Number)
        if (!Number.isInteger(a) || a < 1 || a > 19 || !Number.isInteger(b) || b < 1 || b > 1440) return reply(`Format: ${p}hukuman mute <warn ke 1-19> <menit 1-1440>\nContoh: ${p}hukuman mute 2 10`)
        updateGroupSetting(jid, 'hukuman', { on: true, muteAt: a, muteMin: b })
        return reply(`Di warn ke-*${a}* pelanggar di-mute *${b} menit*.`)
    }
    return reply(`⚖️ *HUKUMAN BERTINGKAT*: ${cfg.on ? 'ON' : 'OFF'}\nWarn ke-${cfg.muteAt || 2} → mute ${cfg.muteMin || 10} menit\nBatas warn → keluar (${p}setwarn)\n\n${p}hukuman on|off\n${p}hukuman mute <warn ke> <menit>\n_Berlaku untuk semua penjaga (antilink, antitoxic, antispam, dst), walau fitur itu belum memakai mode warn._`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['hukuman']
handler.help = ['hukuman on|off', 'hukuman mute <warn ke> <menit>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
