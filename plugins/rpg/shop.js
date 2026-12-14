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
import { SHOP, SHOP_ALIAS } from '../../lib/data/database.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["shop"], async (A) => {
      const { initRpgUser, sender, pushname, text, reply, fmt, prefix } = A
      initRpgUser(sender, pushname)
      const key = SHOP_ALIAS[String(text || '').trim().toLowerCase().replace(/\s+/g, '')]
      if (!key) {
          const cats = Object.entries(SHOP).map(([k, c], i) => `${i + 1}. *${c.title}* → ${prefix}shop ${k}`).join('\n')
          return reply(`🛒 *TOKO RPG UTAMA*\n\n📦 *Kategori Tersedia:*\n${cats}\n\nContoh: *${prefix}shop weapon*\nBeli item: *${prefix}buy <nama item>*`)
      }
      const cat = SHOP[key]
      const list = Object.entries(cat.items).map(([n, p]) => `• ${n} — ${fmt(p)} coin`).join('\n')
      return reply(`🛒 *${cat.title}*\n\n${list}\n\nBeli: *${prefix}buy <nama item>* (contoh: ${prefix}buy ${Object.keys(cat.items)[0]})`)
  }, { tags: 'rpg', desc: 'Toko utama RPG' })


  const rbPlugin = oneCommand(cmd, 'shop')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/shop", feature)

let handler = (m, ctx) => rbRun("rpg/shop", m, ctx)

handler.command = ['shop']
handler.help = ['shop']
handler.tags = ['rpg']
handler.description = 'Toko utama RPG'

export default handler
