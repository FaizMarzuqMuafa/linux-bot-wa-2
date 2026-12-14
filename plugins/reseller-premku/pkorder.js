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
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const id = parseInt(args[0])
    const qty = parseInt(args[1])
    const ref = args[2] || ''

    return pk.guard(m, ui, async () => {
      if (!id || !Number.isInteger(qty) || qty < 1 || qty > 1000 || !/^[\w-]{6,64}$/.test(ref)) {
        return ui.sendBtn('Order harus lewat tombol konfirmasi.', [pk.quick('🛍️ Daftar Produk', `${p}pkproduk`), ui.menuBtn])
      }
      await m.react?.('🕒')
      const d = await pk.api('order', { product_id: id, qty, ref_id: ref })
      const o = d.data || {}

      if (o.invoice) {
        const db = pk.loadDb()
        if (!db.history.some((h) => h.invoice === o.invoice)) {
          db.history.unshift({ invoice: o.invoice, product: o.product, qty: o.qty, total: o.total, time: Date.now() })
          db.history = db.history.slice(0, 30)
          pk.saveDb(db)
        }
      }
      await m.react?.('✅')
      return pk.sendOrder(m, conn, ui, p, o, d.message || 'Order sukses.')
    })
  }

  handler.help = ['pkorder <id> <qty> <ref>']
  handler.tags = ['reseller-premku']
  handler.command = ['pkorder']
  handler.owner = true
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'reseller-premku' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("reseller-premku/pkorder", feature)

let handler = (m, ctx) => rbRun("reseller-premku/pkorder", m, ctx)

handler.command = ['pkorder']
handler.help = ['pkorder <id> <qty> <ref>']
handler.tags = ['reseller-premku']
handler.owner = true

export default handler
