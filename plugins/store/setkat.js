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
import { CATS, autoSeed } from '../../lib/features/store/shop/catalog.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const d = storeDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      autoSeed()
      const [codeRaw, keyRaw] = body.split('|').map(s => s.trim())
      const pr = d.products[String(codeRaw || '').toLowerCase()]
      const key = String(keyRaw || '').toLowerCase()
      if (!pr || !CATS[key]) {
          return reply(`Format: ${p}setkat kode|kategori\nKategori: ${Object.entries(CATS).map(([k, c]) => `${c.emoji} ${k}`).join('  ')}\nContoh: ${p}setkat kode|web`)
      }
      pr.cat = key
      saveDB(global.db)
      return reply(`✅ ${pr.code} dipindah ke kategori ${CATS[key].emoji} ${CATS[key].name}.`)
  }

  handler.command = ['setkat']
  handler.tags = ['store']
  handler.help = ['setkat']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/setkat", feature)

let handler = (m, ctx) => rbRun("store/setkat", m, ctx)

handler.command = ['setkat']
handler.help = ['setkat']
handler.tags = ['store']
handler.owner = true

export default handler
