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
  let handler = async (m, { args }) => {
    let user = global.db.data.users[m.sender]
    if (!args[0] || !args[1]) {
      return m.reply(`Contoh:
.jual trash 10
.jual wood 5`)
    }

    const item = args[0].toLowerCase()
    const jumlah = parseInt(args[1])

    if (isNaN(jumlah) || jumlah <= 0) return m.reply('Jumlah tidak valid.')

    const harga = {
      trash: 50,
      wood: 200,
      rock: 150,
      iron: 500,
      string: 300,
      petfood: 250
    }

    if (!(item in harga)) {
      return m.reply(`Item tidak bisa dijual.

Yang bisa dijual:
trash, wood, rock, iron, string, petfood`)
    }

    if (user[item] < jumlah) {
      return m.reply(`Item kamu tidak cukup.`)
    }

    let total = harga[item] * jumlah
    user[item] -= jumlah
    user.money += total

    m.reply(`Berhasil menjual ${jumlah} ${item}
Mendapat uang: Rp${total.toLocaleString()}`)
  }

  handler.help = ['jual <item> <jumlah>']
  handler.tags = ['rpg']
  handler.command = /^jual$/i
  handler.rpg = true
  handler.limit = true

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/jual", feature)

let handler = (m, ctx) => rbRun("rpg/jual", m, ctx)

handler.command = ['jual']
handler.help = ['jual <item> <jumlah>']
handler.tags = ['rpg']

export default handler
