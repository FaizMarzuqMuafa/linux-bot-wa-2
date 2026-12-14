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

import { getMeta, resolveTargets, botMember, memberId, waError } from '../../../platform/whatsapp/client.js'

const ACTION = { kick: 'remove', promote: 'promote', demote: 'demote' }
const DONE = { remove: 'dikeluarkan dari grup', promote: 'dijadikan admin', demote: 'diturunkan dari admin' }

// Dipakai bersama oleh "kick", "promote", dan "demote".
export async function memberAction(command, m, ctx) {
    if (!ctx.isAdmin && !ctx.isOwner) return ctx.reply(global.mess.admin)
    const { sock, text, jid, reply, example } = ctx

    try {
        const action = ACTION[command]
        const meta = await getMeta(sock, jid, true)
        const me = botMember(sock, meta)

        const targets = resolveTargets(m, text, meta).filter(p => p.id !== me?.id && !(action === 'remove' && p.admin === 'superadmin'))
        if (!targets.length) return example('@user  (atau reply pesannya)')

        await sock.groupParticipantsUpdate(jid, targets.map(p => p.id), action)
        return reply(
            targets.map(p => `-▢ @${memberId(p.id)} ${DONE[action]}`).join('\n'),
            { mentions: targets.map(p => p.id) }
        )
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}
