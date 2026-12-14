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
  const cmdTalent = rpgCmd(["talent"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let kelas = rpgDb[sender].class || 'belum memilih'
                let teks = {
                  knight: '⚔️ Damage +10 saat duel',
                  mage: '🔮 Skill cooldown -10%',
                  archer: '🏹 Critical +15%'
                }
                reply(`💡 *Talent Class ${kelas}:*\n${teks[kelas] || 'Belum tersedia'}`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdTalent, 'talent')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/talent", feature)

let handler = (m, ctx) => rbRun("rpg/talent", m, ctx)

handler.command = ['talent']
handler.help = ['talent']
handler.tags = ['rpg']

export default handler
