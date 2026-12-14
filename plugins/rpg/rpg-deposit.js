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
  let handler = async (m, { conn, args }) => {
    let user = global.db.data.users[m.sender]

    if (!user.atm) {
      return conn.reply(m.chat, '💳 Kamu belum memiliki ATM.', m)
    }

    let count = Math.floor(Number(args[0]))

    if (!count || count < 1) {
      return conn.reply(
        m.chat,
        'Contoh:\n.deposit 5000',
        m
      )
    }

    if (user.money < count) {
      return conn.reply(
        m.chat,
        '💸 Uang kamu tidak cukup.',
        m
      )
    }

    if ((user.bank + count) > user.fullatm) {
      return conn.reply(
        m.chat,
        `🏦 Bank penuh!\n\nLimit ATM: ${user.fullatm}`,
        m
      )
    }

    user.money -= count
    user.bank += count

    conn.reply(
      m.chat,
      `
*${(global.namebot || 'BOT').toUpperCase()} DEPOSIT* ❀

╭──〔 DEPOSIT BERHASIL 〕──╮
│ 💰 Deposit : ${count}
│ 🏦 Saldo : ${user.bank}
╰──────────────────╯
`.trim(),
      m
    )
  }

  handler.help = ['rpg-deposit']
  handler.tags = ['rpg']
  handler.command = ['rpg-deposit']

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-deposit", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-deposit", m, ctx)

handler.command = ['rpg-deposit']
handler.help = ['rpg-deposit']
handler.tags = ['rpg']

export default handler
