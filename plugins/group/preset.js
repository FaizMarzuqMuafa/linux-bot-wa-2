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

import { getMeta, botIsAdmin, waError } from '../../lib/platform/whatsapp/client.js'
import { applyPreset, PRESETS } from '../../lib/features/group/group-guard.js'

let handler = async (m, ctx) => {
    const { sock, text = '', jid, prefix, reply } = ctx
    const p = prefix || '.'
    const raw = text.trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()

    try {
    if (sub === 'off' || PRESETS[sub]) {
        applyPreset(jid, sub)
        const meta = await getMeta(sock, jid, true).catch(() => null)
        const warn = meta && !botIsAdmin(sock, meta) ? '\n\n⚠️ Bot belum jadi admin, penjaga tidak bisa menghapus pesan / mengeluarkan member.' : ''
        return reply(sub === 'off'
            ? '🛡️ Semua penjaga proteksi dimatikan.'
            : `🛡️ Preset *${sub}* diterapkan.\n${Object.keys(PRESETS[sub]).join(', ')}\n+ hukuman bertingkat (mute di warn ke-2, kick di batas warn).\n\nLihat hasilnya: ${p}gsetting${warn}`)
    }
    return reply(`🛡️ *PRESET KEAMANAN*\n${p}preset longgar → antilink, antitoxic, antivirtex\n${p}preset sedang → + antispam, antiphishing, antiswgc\n${p}preset ketat → + antilink semua, forward, tag massal, promosi, bot lain, anti-raid, tag status\n${p}preset off → matikan semua penjaga\n\n_Fitur seperti antimedia, slowmode, antiasing, antipromote tidak disentuh preset._`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['preset']
handler.help = ['preset <longgar|sedang|ketat|off>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
