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
    const { rp, quick, isAvailable } = pk
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const id = parseInt(args[0])
    const qty = parseInt(args[1] || '1')

    return pk.guard(m, ui, async () => {
      if (!id) return ui.sendBtn(`Pilih produk lewat tombol dulu.\nFormat: *${p}pkbeli <id> <qty>*`, [quick('🛍️ Daftar Produk', `${p}pkproduk`), ui.menuBtn])
      if (!Number.isInteger(qty) || qty < 1 || qty > 1000) return m.reply('Qty harus 1 - 1000.')

      const x = (await pk.products(true)).find((v) => Number(v.id) === id)
      if (!x) return m.reply(`Produk ID ${id} tidak ditemukan.`)
      if (!isAvailable(x) || Number(x.stock) < qty) {
        return ui.sendBtn(`❌ *${x.name}* tidak bisa dibeli ${qty}x.\nStok: ${x.stock ?? 0}`, [quick('⬅️ Daftar Produk', `${p}pkproduk`), ui.menuBtn])
      }

      let saldo = ''
      try { saldo = `\n💳 Saldo : ${rp((await pk.api('profile')).data?.saldo)}` } catch {}
      const ref = `PK${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`
      const body = `*🧾 KONFIRMASI ORDER*\n\n📦 ${x.name}\n🔢 Qty : ${qty}\n💵 Harga : ${rp(x.price)}\n🧮 Estimasi : ${rp(Number(x.price) * qty)} _(sebelum diskon level)_${saldo}\n🔖 Ref : ${ref}\n\nSaldo akan langsung dipotong setelah konfirmasi.`
      return ui.sendBtn(body, [
        quick('✅ Konfirmasi Order', `${p}pkorder ${id} ${qty} ${ref}`),
        quick('❌ Batal', `${p}pkproduk`)
      ])
    })
  }

  handler.help = ['pkbeli <id> <qty>']
  handler.tags = ['reseller-premku']
  handler.command = ['pkbeli']
  handler.owner = true
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'reseller-premku' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("reseller-premku/pkbeli", feature)

let handler = (m, ctx) => rbRun("reseller-premku/pkbeli", m, ctx)

handler.command = ['pkbeli']
handler.help = ['pkbeli <id> <qty>']
handler.tags = ['reseller-premku']
handler.owner = true

export default handler
