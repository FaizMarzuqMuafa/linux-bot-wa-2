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

import { groupData, formatDuration, rememberSock } from '../../lib/features/group/group-social.js'

let handler = async (m, { sock, prefix, jid, reply, isAdmin }) => {
    rememberSock(sock)
    const g = groupData(jid).giveaway
    const active = g && !g.done

    if (!active) return reply(`Tidak ada giveaway aktif.${isAdmin ? ` Mulai: ${prefix}giveaway Hadiah | 10m | 1` : ''}`)

    const ids = Object.keys(g.users)
    return reply(`🎁 *${g.prize}*\n⏳ Sisa ${formatDuration(g.until - Date.now())}\n👥 Peserta: ${ids.length}${ids.length ? '\n\n' + ids.slice(0, 40).map(i => `• @${i}`).join('\n') : ''}`, { mentions: ids.slice(0, 40).map(i => g.users[i].jid) })
}

handler.command = ['gapeserta']
handler.help = ['gapeserta']
handler.tags = ['group']
handler.group = true

export default handler
