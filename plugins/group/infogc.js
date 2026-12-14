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

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { getMeta, memberId } from '../../lib/platform/whatsapp/client.js'
import { formatWib } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, jid, reply }) => {
      const meta = await getMeta(sock, jid, true)

      const admins = meta.participants.filter(p => p.admin)
      return reply(
  `╭─▣「 *INFO GRUP* 」▣─╮
┃ ✦ Nama      : ${meta.subject}
┃ ✦ ID        : ${meta.id}
┃ ✦ Dibuat    : ${formatWib(meta.creation * 1000)}
┃ ✦ Pembuat   : ${meta.owner ? `@${memberId(meta.owner)}` : '-'}
┃ ✦ Member    : ${meta.participants.length}
┃ ✦ Admin     : ${admins.length}
┃ ✦ Chat      : ${meta.announce ? 'hanya admin' : 'semua member'}
┃ ✦ Edit info : ${meta.restrict ? 'hanya admin' : 'semua member'}
┃ ✦ Pesan sementara : ${meta.ephemeralDuration ? `${meta.ephemeralDuration / 86400} hari` : 'mati'}
╰─────────────➤

*Deskripsi*
${meta.desc || '-'}`,
          { mentions: meta.owner ? [meta.owner] : [] }
      )
  }

  handler.command = ['infogc', 'groupinfo']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/infogc", feature)

let handler = (m, ctx) => rbRun("group/infogc", m, ctx)

handler.command = ['infogc', 'groupinfo']
handler.tags = ['group']
handler.group = true

export default handler
