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
  const cmd = rpgCmd(["npc"], async (A) => {
      const { text, reply, prefix } = A
      const npcList = {
          penjaga: '⚔️ Penjaga: Dunia ini berbahaya... simpan koinmu di bank!',
          penjual: `🛒 Penjual: Aku punya ramuan langka, coba *${prefix}shop*!`,
          tetua: `🧙 Tetua: Dengarkan kisah dunia ini lewat *${prefix}lore* dan kabar terbaru lewat *${prefix}rumor*.`,
          pandai: `🔨 Pandai Besi: Bawa tulang dan kulit, aku ajari kamu *${prefix}craft*.`,
          nelayan: `🎣 Nelayan: Ikan hari ini melimpah, coba *${prefix}fish* lalu *${prefix}cook supikan*.`
      }
      const key = String(text || '').trim().toLowerCase()
      if (!key || !npcList[key]) return reply(`NPC tidak ditemukan. Coba: ${Object.keys(npcList).join(', ')}`)
      return reply(npcList[key])
  }, { tags: 'rpg', desc: 'Bicara dengan NPC' })


  const rbPlugin = oneCommand(cmd, 'npc')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/npc", feature)

let handler = (m, ctx) => rbRun("rpg/npc", m, ctx)

handler.command = ['npc']
handler.help = ['npc']
handler.tags = ['rpg']
handler.description = 'Bicara dengan NPC'

export default handler
