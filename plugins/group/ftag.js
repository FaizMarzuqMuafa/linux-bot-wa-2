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
import { generateMessageIDV2 } from '@whiskeysockets/baileys'
import { getMeta } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, jid, text, prefix, command, reply }) => {
      const input = String(text || '').trim()
      const match = input.match(/@(\S+)/)
      if (!match) return reply(`❌ Contoh: *${prefix || '.'}${command} @nanazx ganteng*`)

      const tag = match[1]
      const body = input.replace(match[0], `@${jid}`)

      const { participants } = await getMeta(sock, jid, true)

      await sock.relayMessage(
          jid,
          {
              extendedTextMessage: {
                  text: body,
                  contextInfo: {
                      mentionedJid: participants.map(p => p.id),
                      groupMentions: [{ groupJid: jid, groupSubject: tag }]
                  }
              }
          },
          { messageId: generateMessageIDV2(sock.user.id) }
      )
  }

  handler.command = ['ftag']
  handler.help = ['ftag @nama teks']
  handler.tags = ['group']
  handler.admin = true
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/ftag", feature)

let handler = (m, ctx) => rbRun("group/ftag", m, ctx)

handler.command = ['ftag']
handler.help = ['ftag @nama teks']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
