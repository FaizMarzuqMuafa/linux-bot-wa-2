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
  const cmdLearnskill = rpgCmd(["learnskill"], async (A) => {
      const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                const skillList = ['fireball', 'heal', 'iceblast']
                if (!text || !skillList.includes(text)) return reply(`Skill tersedia: ${skillList.join(', ')}`)
                rpgDb[sender].skill = text
                saveRpg()
                reply(`🎓 Kamu mempelajari skill *${text}*`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdLearnskill, 'learnskill')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/learnskill", feature)

let handler = (m, ctx) => rbRun("rpg/learnskill", m, ctx)

handler.command = ['learnskill']
handler.help = ['learnskill']
handler.tags = ['rpg']

export default handler
