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
import { adapt } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn }) => {
    let user = global.db.data.users[m.sender]

    if (user.atm) {
      return conn.reply(
        m.chat,
        'Kamu sudah memiliki ATM.',
        m
      )
    }

    const harga = 50000

    if (user.money < harga) {
      return conn.reply(
        m.chat,
        `Uang kamu kurang.\n\n💰 Harga ATM: ${harga}`,
        m
      )
    }

    user.money -= harga
    user.atm = true
    user.bank = 0
    user.fullatm = 1000

    conn.reply(
      m.chat,
      `
*${(global.namebot || 'BOT').toUpperCase()} ATM PURCHASE* ❀

╭──〔 ATM BERHASIL DIBELI 〕──╮
│ 💳 ATM : Aktif
│ 💰 Harga : ${harga}
│ 🏦 Kapasitas : 1000
╰────────────────────╯
`.trim(),
      m
    )
  }

  handler.help = ['rpg-buyatm']
  handler.tags = ['rpg']
  handler.command = ['rpg-buyatm']

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-buyatm", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-buyatm", m, ctx)

handler.command = ['rpg-buyatm']
handler.help = ['rpg-buyatm']
handler.tags = ['rpg']

export default handler
