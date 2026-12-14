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

import { gdata, save, onParticipants, partJid, userOf } from '../../lib/features/group/admin-tools.js'

onParticipants('rules', async (sock, update) => {
    if (update?.action !== 'add') return
    const rules = gdata(update.id, false)?.rules
    if (!rules?.text || rules.auto === false) return
    const bots = [sock.user?.id, sock.user?.lid].filter(Boolean).map(id => userOf(sock.decodeJid(id)))
    const targets = (update.participants || []).map(partJid).filter(j => j && !bots.includes(userOf(j)))
    if (!targets.length) return
    await new Promise(r => setTimeout(r, 4000))
    await sock.sendMessage(update.id, {
        text: `📜 *ATURAN GRUP*\n\n${targets.map(j => `@${userOf(j)}`).join(' ')} baca aturan berikut ya:\n\n${rules.text}`,
        mentions: targets
    }).catch(() => null)
})

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const raw = String(text || '').trim()

    const [sub, val] = raw.toLowerCase().split(/\s+/)
    if (sub === 'auto') {
        if (!g.rules) return reply(`Buat aturannya dulu dengan ${prefix}setrules`)
        if (!['on', 'off'].includes(val)) return reply(`Pakai: ${prefix}rules auto on atau ${prefix}rules auto off`)
        g.rules.auto = val === 'on'
        save()
        return reply(`Kiriman otomatis aturan ke member baru: *${val.toUpperCase()}*`)
    }

    if (!g.rules?.text) return reply(`Aturan grup belum dibuat.\nBuat dengan ${prefix}setrules <teks>`)
    return reply(`📜 *ATURAN GRUP*\n\n${g.rules.text}\n\n_Kiriman otomatis ke member baru: ${g.rules.auto === false ? 'OFF' : 'ON'}_`)
}

handler.command = ['rules']
handler.help = ['rules', 'rules auto on/off']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
