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


const feature = async ({ rbG, rbLib }) => {

  const jamNow = () => new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }) + ' WIB'
  const hariNow = () => new Date().toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })

  let handler = async (m, { sock, text, prefix, isOwner, reply: baseReply }) => {
      const p = prefix || '.'
      const body = String(text || '').trim()
      const at = body.indexOf('|')
      const barang = (at < 0 ? body : body.slice(0, at)).trim()
      const nominal = at < 0 ? '' : body.slice(at + 1).trim()

      if (!barang || !nominal) {
          return baseReply(`Format: ${p}proses barang | nominal\nContoh: ${p}proses Script Kaguya Premium | Rp 50.000`)
      }

      const teks =
          `🛠️ *TRANSAKSI PROSES*\n\n` +
          `🧾 ${barang}\n` +
          `🛍️ ${nominal}\n` +
          `🕐 ${jamNow()}\n` +
          `📅 ${hariNow()}\n\n` +
          `Ditunggu ya kak, pesanan sedang diproses 🙏`

      return sock.sendMessage(m.chat, { text: teks }, { quoted: m })
  }

  handler.command = ['proses']
  handler.tags = ['store']
  handler.help = ['proses']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/proses", feature)

let handler = (m, ctx) => rbRun("store/proses", m, ctx)

handler.command = ['proses']
handler.help = ['proses']
handler.tags = ['store']
handler.owner = true

export default handler
