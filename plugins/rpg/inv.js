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
import { invSummary } from '../../lib/data/database.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["inv"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, fmt, prefix } = A
      initRpgUser(sender, pushname)
      const u = rpgDb[sender]
      const items = invSummary(u)
      const status = `💰 Coin: ${fmt(u.coin)} | 🏦 Bank: ${fmt(u.bank)}\n⚔️ Senjata: ${u.weapon || '-'} | 🛡️ Armor: ${u.armor || '-'}`
      if (!items.length) return reply(`🎒 *INVENTORY*\n\n${status}\n\nTas kamu kosong.`)
      return reply(`🎒 *INVENTORY*\n\n${status}\n\n${items.map(([n, c]) => `• ${n} x${c}`).join('\n')}\n\nGunakan: *${prefix}equip <item>* untuk memasang\nGunakan: *${prefix}sell <item>* untuk menjual`)
  }, { tags: 'rpg', desc: 'Lihat inventory' })


  const rbPlugin = oneCommand(cmd, 'inv')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/inv", feature)

let handler = (m, ctx) => rbRun("rpg/inv", m, ctx)

handler.command = ['inv']
handler.help = ['inv']
handler.tags = ['rpg']
handler.description = 'Lihat inventory'

export default handler
