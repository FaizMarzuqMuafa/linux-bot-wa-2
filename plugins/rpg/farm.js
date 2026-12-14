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
  const cmd = rpgCmd(["farm"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg, msToTime } = A
      initRpgUser(sender, pushname)
      const u = rpgDb[sender]
      const now = Date.now()
      const remaining = 60000 - (now - (u.lastFarm || 0))
      if (remaining > 0) return reply(`🌱 Tanaman belum siap panen. Tunggu *${msToTime(remaining)}* lagi.`)
      const hasil = ['gandum', 'apel'][Math.floor(Math.random() * 2)]
      u.inv.push(hasil)
      u.lastFarm = now
      saveRpg()
      return reply(`🌾 Kamu memanen *${hasil}*!`)
  }, { tags: 'rpg', desc: 'Bertani, panen gandum/apel' })


  const rbPlugin = oneCommand(cmd, 'farm')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/farm", feature)

let handler = (m, ctx) => rbRun("rpg/farm", m, ctx)

handler.command = ['farm']
handler.help = ['farm']
handler.tags = ['rpg']
handler.description = 'Bertani, panen gandum/apel'

export default handler
