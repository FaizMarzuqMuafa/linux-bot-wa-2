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
import { store, menfessCari } from '../../lib/core/global-features.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, usedPrefix }) => {
      const k = store()
      const id = String(text || '').trim().toUpperCase().slice(0, 5)
      const t = menfessCari(k, m.sender, { id: /^[A-Z0-9]{5}$/.test(id) ? id : '', quotedId: m.quoted?.id })
      if (!t || t.d.to !== m.sender) return m.reply(`Pakai: *reply* pesan menfess lalu ketik *${usedPrefix}blokmenfess*, atau *${usedPrefix}blokmenfess ID*.`)
      const key = `${t.d.to}|${t.d.from}`
      const baru = !k.menfessPair[key]
      if (baru) k.menfessPair[key] = true
      else delete k.menfessPair[key]
      global.db.kaguya = k
      return m.reply(baru
          ? `🚫 Pengirim menfess #${t.id} diblok. Dia tidak bisa mengirim menfess lagi padamu (dia tidak diberi tahu).\nKetik perintah yang sama untuk membuka blokirnya.`
          : `✅ Blokir pengirim menfess #${t.id} dibuka.`)
  }

  handler.help = ['blokmenfess [ID]']
  handler.tags = ['menfess']
  handler.command = ['blokmenfess']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'menfess' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("menfess/blokmenfess", feature)

let handler = (m, ctx) => rbRun("menfess/blokmenfess", m, ctx)

handler.command = ['blokmenfess']
handler.help = ['blokmenfess [ID]']
handler.tags = ['menfess']

export default handler
