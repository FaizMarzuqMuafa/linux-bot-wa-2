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
      if (!target) return reply(`*▢ BUKA BLOKIR*\n${prefix}unblock 628xxx\n${prefix}unblock @tag\n${prefix}unblock (reply pesan)\n${prefix}unblock (di private chat)`)
      try {
          await sock.updateBlockStatus(target, 'unblock')
          return reply(`✅ *BLOKIR DIBUKA*\n\nTarget : @${numOf(target)}`, { mentions: [target] })
      } catch (e) {
          return reply(`Gagal membuka blokir: ${e?.message || e}`)
      }
  }

  handler.command = ['unblock', 'unblocknomor']
  handler.help = ['unblock <nomor/reply/@tag>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/unblock", feature)

let handler = (m, ctx) => rbRun("owner/unblock", m, ctx)

handler.command = ['unblock', 'unblocknomor']
handler.help = ['unblock <nomor/reply/@tag>']
handler.tags = ['owner']
handler.owner = true

export default handler
