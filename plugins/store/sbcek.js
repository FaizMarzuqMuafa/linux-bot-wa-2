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
import { rp, db, wib } from '../../lib/features/store/payment/sociabuzz.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, reply }) => {
      const p = prefix || '.'
      const body = (text || '').trim()
      const list = Object.values(db().trx)
      const trx = body
          ? db().trx[body.toUpperCase()]
          : list.filter(t => t.sender === m.sender).sort((a, b) => new Date(b.created) - new Date(a.created))[0]
      if (!trx) return reply('Transaksi tidak ditemukan.')
      const expired = Date.now() > new Date(trx.expired).getTime()
      return reply(
          `🧾 *${trx.id}*\n\n` +
          `Metode : ${trx.method.toUpperCase()}\n` +
          `Total  : ${rp(trx.total)}\n` +
          `Dibuat : ${wib(trx.created)} WIB\n` +
          `Batas  : ${wib(trx.expired)} WIB\n` +
          `Status : ${expired ? '⌛ Kedaluwarsa' : '⏳ Menunggu pembayaran'}\n\n` +
          `_Status pembayaran dicek manual lewat link/aplikasi pembayaranmu._`
      )
  }

  handler.command = ['sbcek']
  handler.tags = ['store']
  handler.help = ['sbcek']

  handler.native = true
  return handler
}

rbRegister("store/sbcek", feature)

let handler = (m, ctx) => rbRun("store/sbcek", m, ctx)

handler.command = ['sbcek']
handler.help = ['sbcek']
handler.tags = ['store']

export default handler
