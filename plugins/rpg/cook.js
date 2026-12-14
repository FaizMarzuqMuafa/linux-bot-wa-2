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
import { RECIPES } from '../../lib/data/database.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["cook"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, text, reply, saveRpg, prefix } = A
      initRpgUser(sender, pushname)
      const key = String(text || '').trim().toLowerCase()
      if (!key) return reply(`Masukkan nama resep: contoh *${prefix}cook supikan*\nLihat resep: *${prefix}cookbook*`)
      const r = RECIPES[key]
      if (!r) return reply(`Resep *${key}* tidak dikenal.\nLihat resep: *${prefix}cookbook*`)

      const u = rpgDb[sender]
      const pick = []
      for (const n of r.need) {
          const idx = u.inv.findIndex((it, i) => !pick.includes(i) && (n.prefix ? String(it).toLowerCase().startsWith(n.match) : String(it).toLowerCase() === n.match))
          if (idx === -1) return reply(`🍲 Bahan kurang untuk *${key}*.\nButuh: ${r.label}`)
          pick.push(idx)
      }
      u.inv = u.inv.filter((_, i) => !pick.includes(i))
      u.inv.push(`masakan:${key}`)
      saveRpg()
      return reply(`🍲 Kamu memasak *${key}*!`)
  }, { tags: 'rpg', desc: 'Masak makanan dari resep' })


  const rbPlugin = oneCommand(cmd, 'cook')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/cook", feature)

let handler = (m, ctx) => rbRun("rpg/cook", m, ctx)

handler.command = ['cook']
handler.help = ['cook']
handler.tags = ['rpg']
handler.description = 'Masak makanan dari resep'

export default handler
