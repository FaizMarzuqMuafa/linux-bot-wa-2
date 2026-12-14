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
  const cmd = rpgCmd(["hunt"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg, msToTime, giveExp } = A
      initRpgUser(sender, pushname)
      const u = rpgDb[sender]
      const now = Date.now()
      const cooldown = 1000 * 60 * 60
      const remaining = cooldown - (now - (u.huntCooldown || 0))
      if (remaining > 0) return reply(`🕒 Kamu butuh istirahat.\nTunggu *${msToTime(remaining)}* lagi.`)

      const drops = ['daging', 'kulit', 'tulang']
      const drop = drops[Math.floor(Math.random() * drops.length)]
      u.inv.push(drop)
      u.huntCooldown = now
      saveRpg()
      await giveExp(50)
      return reply(`🏹 Kamu berburu dan mendapat:\n+🎒 ${drop}\n+⭐ 50 exp`)
  }, { tags: 'rpg', desc: 'Berburu, dapat drop + exp' })


  const rbPlugin = oneCommand(cmd, 'hunt')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/hunt", feature)

let handler = (m, ctx) => rbRun("rpg/hunt", m, ctx)

handler.command = ['hunt']
handler.help = ['hunt']
handler.tags = ['rpg']
handler.description = 'Berburu, dapat drop + exp'

export default handler
