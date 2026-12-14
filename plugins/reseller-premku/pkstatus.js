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
  let handler = async (m, { conn, text, usedPrefix: p, isOwner }) => {
    if (!isOwner) return m.reply(global.mess.owner)
    const ui = pk.ui(m, conn, p)
    const invoice = String(text || '').trim().split(/\s+/)[0]

    return pk.guard(m, ui, async () => {
      if (!invoice) return ui.sendBtn('Pilih invoice dari riwayat dulu.', [pk.quick('🧾 Riwayat Order', `${p}pkriwayat`), ui.menuBtn])
      const d = await pk.api('status', { invoice })
      return pk.sendOrder(m, conn, ui, p, d.data || { invoice }, d.message || 'Status order')
    })
  }

  handler.help = ['pkstatus <invoice>']
  handler.tags = ['reseller-premku']
  handler.command = ['pkstatus']
  handler.owner = true
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'reseller-premku' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("reseller-premku/pkstatus", feature)

let handler = (m, ctx) => rbRun("reseller-premku/pkstatus", m, ctx)

handler.command = ['pkstatus']
handler.help = ['pkstatus <invoice>']
handler.tags = ['reseller-premku']
handler.owner = true

export default handler
