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
import { saveDB } from '../../lib/core/runtime.js'
import { storeReply, sendBtn, storeDB } from '../../lib/features/store/merchant/merchant.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const d = storeDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      autoSeed()
      const [codeRaw, url] = body.split('|').map(s => s.trim())
      const pr = d.products[String(codeRaw || '').toLowerCase()]
      if (!pr || !url) return reply(`Format: ${p}setdemo kode|https://link-demo\nHapus dengan ${p}setdemo kode|-`)
      if (url === '-') {
          delete pr.demo
          saveDB(global.db)
          return reply(`🗑️ Link demo ${pr.code} dihapus.`)
      }
      if (!/^https?:\/\/\S+$/i.test(url)) return reply('Link demo harus diawali http:// atau https://')
      pr.demo = url
      saveDB(global.db)
      return reply(`✅ Link demo ${pr.code} diatur. Tombol "Lihat Demo" muncul di detail produk.`)
  }

  handler.command = ['setdemo']
  handler.tags = ['store']
  handler.help = ['setdemo']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/setdemo", feature)

let handler = (m, ctx) => rbRun("store/setdemo", m, ctx)

handler.command = ['setdemo']
handler.help = ['setdemo']
handler.tags = ['store']
handler.owner = true

export default handler
