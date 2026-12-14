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
      let id = String(text || '').trim().split(/\s+/)[0]
      if (!id) return reply(`*▢ HAPUS SALURAN*\n${prefix}hapussaluran 120363xxxxxxxxxx@newsletter\n\nSaluran dihapus permanen, tidak bisa dikembalikan.`)
      if (!id.endsWith('@newsletter')) id += '@newsletter'
      try {
          await sock.newsletterDelete(id)
          return reply(`🗑️ Saluran dihapus.\nID : ${id}`)
      } catch (e) {
          return reply(`Gagal menghapus saluran: ${e?.message || e}`)
      }
  }

  handler.command = ['hapussaluran', 'deletesaluran', 'deletenewsletter']
  handler.help = ['hapussaluran <id saluran>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/hapussaluran", feature)

let handler = (m, ctx) => rbRun("owner/hapussaluran", m, ctx)

handler.command = ['hapussaluran', 'deletesaluran', 'deletenewsletter']
handler.help = ['hapussaluran <id saluran>']
handler.tags = ['owner']
handler.owner = true

export default handler
