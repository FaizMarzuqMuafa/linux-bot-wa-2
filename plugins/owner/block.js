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
import { chatTarget, numOf } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const target = await chatTarget(sock, m, text)
      if (!target) return reply(`*▢ BLOKIR NOMOR*\n${prefix}block 628xxx\n${prefix}block @tag\n${prefix}block (reply pesan)\n${prefix}block (di private chat)`)
      if (numOf(target) === numOf(sock.user?.id)) return reply('Tidak bisa memblokir nomor bot sendiri.')
      try {
          await sock.updateBlockStatus(target, 'block')
          return reply(`🚫 *NOMOR DIBLOKIR*\n\nTarget : @${numOf(target)}\nBuka blokir dengan ${prefix}unblock`, { mentions: [target] })
      } catch (e) {
          return reply(`Gagal memblokir: ${e?.message || e}`)
      }
  }

  handler.command = ['block', 'blokir']
  handler.help = ['block <nomor/reply/@tag>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/block", feature)

let handler = (m, ctx) => rbRun("owner/block", m, ctx)

handler.command = ['block', 'blokir']
handler.help = ['block <nomor/reply/@tag>']
handler.tags = ['owner']
handler.owner = true

export default handler
