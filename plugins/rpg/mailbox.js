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
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmdMailbox = rpgCmd(["mailbox"], async (A) => {
      const { initRpgUser, sender, pushname, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                global.mailbox ||= {}
                global.mailbox[sender] ||= []

                let mails = global.mailbox[sender]
                if (!mails.length) return reply(`📭 Kotak suratmu kosong.`)

                let teks = `💌 *MAILBOX:*\n` + mails.map((m, i) => `${i + 1}. Dari: ${m.from}\n📦: ${m.item}`).join('\n\n')
                reply(teks)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdMailbox, 'mailbox')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/mailbox", feature)

let handler = (m, ctx) => rbRun("rpg/mailbox", m, ctx)

handler.command = ['mailbox']
handler.help = ['mailbox']
handler.tags = ['rpg']

export default handler
