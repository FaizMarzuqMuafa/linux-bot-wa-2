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
  const cmd = rpgCmd(["bet"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, saveRpg, prefix } = A
      initRpgUser(sender, pushname)
      if (!text) return reply(`Masukkan jumlah coin: contoh *${prefix}bet 500*`)
      const jumlah = parseInt(text, 10)
      if (!Number.isInteger(jumlah) || jumlah <= 0) return reply('Jumlah tidak valid.')
      const u = rpgDb[sender]
      if (u.coin < jumlah) return reply(`💸 Coin tidak cukup. Kamu punya ${fmt(u.coin)}.`)

      const menang = Math.random() < 0.45
      if (menang) u.coin += jumlah
      else u.coin -= jumlah
      saveRpg()
      return reply(menang
          ? `🎲 Kamu bertaruh ${fmt(jumlah)} coin di arena dan *MENANG*! 🎉\n+💰 ${fmt(jumlah)} (total ${fmt(u.coin)})`
          : `🎲 Kamu bertaruh ${fmt(jumlah)} coin di arena dan *KALAH*... 😢\n-💰 ${fmt(jumlah)} (sisa ${fmt(u.coin)})`)
  }, { tags: 'rpg', desc: 'Taruhan coin' })


  const rbPlugin = oneCommand(cmd, 'bet')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/bet", feature)

let handler = (m, ctx) => rbRun("rpg/bet", m, ctx)

handler.command = ['bet']
handler.help = ['bet']
handler.tags = ['rpg']
handler.description = 'Taruhan coin'

export default handler
