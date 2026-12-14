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
import { setAfk, afkCleanReason } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, text }) => {
      const reason = afkCleanReason(text)
      await setAfk(sock, m, reason)

      return sock.sendMessage(m.chat, {
          text: `╭─▣「 *SEDANG AFK* 」▣─╮\n` +
              `┃ 👤 @${String(m.sender).split('@')[0].split(':')[0]}\n` +
              `┃ 📝 Alasan   : ${reason || 'Tanpa alasan'}\n` +
              `╰─────────────➤`,
          mentions: [m.sender]
      }, { quoted: m })
  }

  handler.command = ['afk']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/afk", feature)

let handler = (m, ctx) => rbRun("group/afk", m, ctx)

handler.command = ['afk']
handler.tags = ['group']
handler.group = true

export default handler
