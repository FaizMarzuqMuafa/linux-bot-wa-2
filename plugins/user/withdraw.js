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
import { kartu, gagal, contoh } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { args, usedPrefix, command }) => {
    const user = global.db.data.users[m.sender]
    const jumlah = Math.floor(Number(args[0]))

    if (!user.atm) return m.reply(gagal('Kamu belum punya ATM 💳'))
    if (!jumlah || jumlah < 1) return m.reply(contoh(`${usedPrefix + command} 5000`))
    if (user.bank < jumlah) return m.reply(gagal('Saldo bank tidak cukup 🏦'))

    user.bank -= jumlah
    user.money += jumlah

    m.reply(kartu('Penarikan berhasil', [
      ['Ditarik', jumlah],
      ['Sisa saldo bank', user.bank],
      ['Uang di dompet', user.money],
    ], 'Jangan boros ya~'))
  }

  handler.help = ['withdraw <jumlah>']
  handler.tags = ['economy']
  handler.command = /^withdraw$/i

  const rbPlugin = adapt(handler, { category: 'economy' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/withdraw", feature)

let handler = (m, ctx) => rbRun("user/withdraw", m, ctx)

handler.command = ['withdraw']
handler.help = ['withdraw <jumlah>']
handler.tags = ['economy']

export default handler
