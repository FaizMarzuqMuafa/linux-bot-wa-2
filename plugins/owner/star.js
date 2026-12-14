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
  let handler = async (m, { sock, text, prefix, reply }) => {
      if (!m.quoted) return reply(`*▢ STAR PESAN*\n${prefix}star (reply pesan) : beri bintang\n${prefix}star hapus (reply pesan) : hapus bintang`)
      const unstar = /^(hapus|unstar)$/i.test(String(text || '').trim())
      try {
          await sock.chatModify({ star: { messages: [{ id: m.quoted.id, fromMe: !!m.quoted.fromMe }], star: !unstar } }, m.chat)
          return reply(unstar ? '☆ Bintang pada pesan dihapus.' : '⭐ Pesan diberi bintang.')
      } catch (e) {
          return reply(`Gagal: ${e?.message || e}`)
      }
  }

  handler.command = ['star']
  handler.help = ['star (reply pesan)', 'star hapus (reply pesan)']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/star", feature)

let handler = (m, ctx) => rbRun("owner/star", m, ctx)

handler.command = ['star']
handler.help = ['star (reply pesan)', 'star hapus (reply pesan)']
handler.tags = ['owner']
handler.owner = true

export default handler
