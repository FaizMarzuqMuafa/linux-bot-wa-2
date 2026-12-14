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
import { sellPrice, invTake, invCount } from '../../lib/data/database.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["sell"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, saveRpg, prefix } = A
      initRpgUser(sender, pushname)
      if (!text) return reply(`Ketik nama item yang ingin dijual. Contoh: *${prefix}sell ramuan*\nJual banyak: *${prefix}sell daging 3* / *${prefix}sell daging all*`)

      const u = rpgDb[sender]
      const mt = text.trim().toLowerCase().match(/^(.*?)(?:\s+(\d{1,3}|all))?$/)
      const name = (mt[1] || '').trim()
      const have = invCount(u, name)
      if (!have) return reply(`Kamu tidak punya item *${name}* untuk dijual.`)

      const qty = mt[2] === 'all' ? have : Math.min(have, Math.max(1, parseInt(mt[2] || '1', 10)))
      const harga = sellPrice(name) * qty
      invTake(u, name, qty)
      u.coin += harga
      saveRpg()
      return reply(`💸 Kamu menjual *${name}*${qty > 1 ? ` x${qty}` : ''}\n+💰 ${fmt(harga)} koin`)
  }, { tags: 'rpg', desc: 'Jual item ke sistem' })


  const rbPlugin = oneCommand(cmd, 'sell')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/sell", feature)

let handler = (m, ctx) => rbRun("rpg/sell", m, ctx)

handler.command = ['sell']
handler.help = ['sell']
handler.tags = ['rpg']
handler.description = 'Jual item ke sistem'

export default handler
