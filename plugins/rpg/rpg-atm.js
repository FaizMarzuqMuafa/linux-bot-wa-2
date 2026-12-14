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
    let e = global.rpg.emoticon

    let who = m.mentionedJid[0] || m.quoted?.sender || m.sender
    let tag = '@' + who.split('@')[0]

    if (!user.atm) {
      return conn.reply(
        m.chat,
        `💳 Kamu belum memiliki ATM\nGunakan *.buyatm* untuk membeli ATM.`,
        global.fstatus
      )
    }

    let text = `
*${(global.namebot || 'BOT').toUpperCase()} ATM INFO* ❀

╭──〔 ATM STATUS 〕──╮
│ 👤 Nama : ${tag}
│
│ 💳 ATM   : ✔️ Aktif
│ ${e('bank')} Bank Limit : ${user.fullatm || 1000}
│ ${e('money')} Money : ${user.money}
│ ${e('bank')} Bank  : ${user.bank}
╰────────────────╯
`.trim()

    conn.sendMessage(
      m.chat,
      {
        text,
        mentions: [who]
      },
      { quoted: global.fstatus }
    )
  }

  handler.help = ['rpg-atm']
  handler.tags = ['rpg']
  handler.command = ['rpg-atm']
  handler.group = true

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-atm", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-atm", m, ctx)

handler.command = ['rpg-atm']
handler.help = ['rpg-atm']
handler.tags = ['rpg']
handler.group = true

export default handler
