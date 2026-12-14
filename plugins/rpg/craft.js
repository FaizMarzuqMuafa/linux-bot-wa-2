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
import { invCount, invTake } from '../../lib/data/database.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["craft"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
      initRpgUser(sender, pushname)
      const u = rpgDb[sender]
      const bahan = ['tulang', 'kulit']
      const hasil = 'armor'

      if (!bahan.every(b => invCount(u, b) > 0)) return reply(`🧪 Untuk membuat *${hasil}*, kamu butuh:\n- tulang\n- kulit`)
      for (const b of bahan) invTake(u, b, 1)
      u.inv.push(hasil)
      saveRpg()
      return reply(`🧪 Kamu berhasil membuat *${hasil}*!`)
  }, { tags: 'rpg', desc: 'Craft armor (tulang + kulit)' })


  const rbPlugin = oneCommand(cmd, 'craft')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/craft", feature)

let handler = (m, ctx) => rbRun("rpg/craft", m, ctx)

handler.command = ['craft']
handler.help = ['craft']
handler.tags = ['rpg']
handler.description = 'Craft armor (tulang + kulit)'

export default handler
