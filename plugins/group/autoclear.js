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
    const g = () => global.db.groups?.[jid] || {}

    try {
    const cfg = g().autoclear || {}
    const n = parseInt(sub, 10)
    if (Number.isInteger(n)) {
        if (n < 5 || n > 3600) return reply('Durasi 5-3600 detik.')
        updateGroupSetting(jid, 'autoclear', { on: true, sec: n })
        return reply(`🧹 Pesan welcome / goodbye / promote / demote dari bot dihapus otomatis setelah *${n} detik*.`)
    }
    if (ON.includes(sub)) { updateGroupSetting(jid, 'autoclear', { on: true, sec: cfg.sec || 60 }); return reply(`🧹 Autoclear *ON* (${cfg.sec || 60} detik).`) }
    if (OFF.includes(sub)) { updateGroupSetting(jid, 'autoclear', { on: false }); return reply('🧹 Autoclear *OFF*.') }
    return reply(`🧹 *AUTOCLEAR*: ${cfg.on ? `ON (${cfg.sec || 60} detik)` : 'OFF'}\nMenghapus otomatis pesan welcome, goodbye, promote, dan demote dari bot supaya grup tidak penuh.\n\n${p}autoclear on|off\n${p}autoclear <detik>  (5-3600)\n_Notifikasi sistem WhatsApp sendiri ("X bergabung") tidak bisa dihapus bot._`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['autoclear']
handler.help = ['autoclear on|off', 'autoclear <detik>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
