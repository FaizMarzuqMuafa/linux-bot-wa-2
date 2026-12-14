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
  const cmdStoryquest = rpgCmd(["storyquest"], async (A) => {
      const { initRpgUser, sender, rpgDb, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender)
                let user = rpgDb[sender]

                let story = user.story || 0
                let list = [
                  '🌄 Kamu terbangun di desa terpencil...',
                  '🧙 Seorang penyihir tua memanggilmu untuk misi suci...',
                  '🐉 Kamu mendengar rumor tentang naga di gunung utara...',
                  '🏰 Sebuah kerajaan membutuhkan pertolonganmu...',
                  '☠️ Sebuah makhluk gelap mengintai dunia ini...'
                ]
                let teks = `📜 *STORY QUEST*\n\n${list[story % list.length]}\n\nKetik *nextquest* untuk lanjut cerita.`
                return reply(teks)
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdStoryquest, 'storyquest')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/storyquest", feature)

let handler = (m, ctx) => rbRun("rpg/storyquest", m, ctx)

handler.command = ['storyquest']
handler.help = ['storyquest']
handler.tags = ['rpg']

export default handler
