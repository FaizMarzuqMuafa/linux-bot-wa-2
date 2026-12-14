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
    const ui = pk.ui(m, conn, p)
    const { quick } = pk
    const id = parseInt(String(text || '').trim().split(/\s+/)[0])

    return pk.guard(m, ui, async () => {
      if (!id) return pk.sendProductList(m, ui, p, 1, 'stok')
      const d = await pk.api('stock', { product_id: id })
      const buttons = []
      if (isOwner && Number(d.stock) > 0) buttons.push(quick('🛒 Beli x1', `${p}pkbeli ${id} 1`))
      buttons.push(quick('📄 Detail Produk', `${p}pkdetail ${id}`), quick('⬅️ Daftar Produk', `${p}pkproduk`), ui.menuBtn)
      return ui.sendBtn(`*📊 STOK REALTIME*\n\n📦 ${d.product || 'Produk ' + id}\n🔢 Stok : *${d.stock}*`, buttons)
    })
  }

  handler.help = ['pkstok <id>']
  handler.tags = ['reseller-premku']
  handler.command = ['pkstok']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'reseller-premku' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("reseller-premku/pkstok", feature)

let handler = (m, ctx) => rbRun("reseller-premku/pkstok", m, ctx)

handler.command = ['pkstok']
handler.help = ['pkstok <id>']
handler.tags = ['reseller-premku']

export default handler
