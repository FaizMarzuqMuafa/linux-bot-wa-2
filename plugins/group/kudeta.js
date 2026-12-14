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

import { getMeta, botMember, memberId, waError } from '../../lib/platform/whatsapp/client.js'
import { isCreator, idsOf, userOf, logMod } from '../../lib/features/group/admin-tools.js'

let handler = async (m, { sock, text, prefix, jid, sender, reply }) => {
    try {
        const meta = await getMeta(sock, jid, true)
        if (!botMember(sock, meta)?.admin) return reply('Jadikan bot admin dulu supaya perintah ini bisa dipakai.')

        const me = meta.participants.find(p => idsOf(p).map(userOf).includes(userOf(sender)) || idsOf(p).map(userOf).includes(userOf(m.key?.participantAlt)) || idsOf(p).map(userOf).includes(userOf(m.key?.participantPn)))
        if (!me) return reply('Kamu harus ada di grup ini untuk memakai perintah ini.')

        const botKeys = [sock.user?.id, sock.user?.lid].filter(Boolean).map(memberId)
        const victims = meta.participants.filter(p => p.admin && p.id !== me.id && !idsOf(p).map(userOf).some(i => botKeys.includes(i)) && !isCreator(meta, [p.id, p.lid, p.phoneNumber]))
        const confirm = /^(ya|yes|y)$/i.test(String(text || '').trim().split(/\s+/).pop() || '')

        if (!victims.length && me.admin) return reply('Tidak ada admin lain yang bisa diturunkan. Kamu sudah satu-satunya admin selain bot dan pembuat grup.')

        if (!confirm) {
            return reply(
                `⚠️ *KUDETA*\nKamu ${me.admin ? 'sudah admin' : 'akan dijadikan admin'}, dan *${victims.length} admin lain* akan diturunkan:\n${victims.slice(0, 40).map(p => `-▢ @${memberId(p.id)}`).join('\n')}\n\n` +
                `Pembuat grup dan bot tidak terpengaruh.\nKetik *${prefix}kudeta ya* untuk melanjutkan.`,
                { mentions: victims.slice(0, 40).map(p => p.id) }
            )
        }

        if (!me.admin) await sock.groupParticipantsUpdate(jid, [me.id], 'promote')
        let ok = 0
        for (let i = 0; i < victims.length; i += 5) {
            const ids = victims.slice(i, i + 5).map(p => p.id)
            const res = await sock.groupParticipantsUpdate(jid, ids, 'demote')
            ok += (res || []).filter(r => String(r.status) === '200').length
        }
        logMod(jid, sender, 'kudeta', `${ok} admin diturunkan`)
        return reply(`👑 Kudeta selesai. ${ok} dari ${victims.length} admin diturunkan, @${memberId(me.id)} kini memegang kendali.`, { mentions: [me.id] })
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['kudeta']
handler.help = ['kudeta', 'kudeta ya']
handler.tags = ['group']
handler.group = true
handler.owner = true

export default handler
