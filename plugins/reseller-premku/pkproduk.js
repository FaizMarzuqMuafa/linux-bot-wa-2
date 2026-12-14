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
import { premku as pk } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, text, usedPrefix: p }) => {
    const ui = pk.ui(m, conn, p)
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const mode = (args[1] || '').toLowerCase() === 'stok' ? 'stok' : 'detail'
    return pk.guard(m, ui, () => pk.sendProductList(m, ui, p, args[0], mode))
  }

  handler.help = ['pkproduk']
  handler.tags = ['reseller-premku']
  handler.command = ['pkproduk']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'reseller-premku' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("reseller-premku/pkproduk", feature)

let handler = (m, ctx) => rbRun("reseller-premku/pkproduk", m, ctx)

handler.command = ['pkproduk']
handler.help = ['pkproduk']
handler.tags = ['reseller-premku']

export default handler
