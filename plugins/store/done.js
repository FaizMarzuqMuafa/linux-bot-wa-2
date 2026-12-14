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
          return baseReply(`Format: ${p}done barang | nominal\nContoh: ${p}done Script Kaguya Premium | Rp 50.000`)
      }

      const teks =
          `✅ *TRANSAKSI DONE*\n\n` +
          `🧾 ${barang}\n` +
          `🛍️ ${nominal}\n` +
          `🕐 ${jamNow()}\n` +
          `📅 ${hariNow()}\n\n` +
          `Terima kasih sudah Order! 🙏`

      return sock.sendMessage(m.chat, { text: teks }, { quoted: m })
  }

  handler.command = ['done']
  handler.tags = ['store']
  handler.help = ['done']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/done", feature)

let handler = (m, ctx) => rbRun("store/done", m, ctx)

handler.command = ['done']
handler.help = ['done']
handler.tags = ['store']
handler.owner = true

export default handler
