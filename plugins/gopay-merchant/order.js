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
import { storeReply, cfg, ACTIVE, rp, quick, sendBtn, storeDB, available, stockLabel } from '../../lib/features/store/merchant/merchant.js'
import { startStoreOrder, expireOrders } from '../../lib/features/store/shop/shop.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { catOf, deliveryLabel, autoSeed } from '../../lib/features/store/shop/catalog.js'
import { MIN_PRICE, homeBtn, productPicker } from '../../lib/features/store/shop/order.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const c = cfg()
      const d = storeDB()
      autoSeed()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      expireOrders()
      const [codeRaw, confirm] = body.split(/\s+/)

      if (!codeRaw) return send(productPicker(p))

      const pr = d.products[codeRaw.toLowerCase()]
      if (!pr) return send({ text: `Produk "${codeRaw}" tidak ditemukan.`, buttons: [quick('🛍️ Katalog Produk', `${p}order`), homeBtn(p)] })
      if (pr.price < MIN_PRICE) return reply('Harga produk ini belum valid, hubungi owner.')
      if (available(pr) <= 0) return send({ text: `Maaf, *${pr.name}* sedang habis.`, buttons: [quick('🛍️ Produk Lain', `${p}order`), homeBtn(p)] })

      const buyer = await toPN(sock, m.sender)
      const running = Object.values(d.orders).find(o => o.buyer === buyer && ACTIVE.has(o.status))
      if (running) {
          return send({
              text: `Kamu masih punya order *${running.id}* (${running.name}).\n${running.status === 'pending' ? 'Selesaikan pembayarannya atau batalkan dulu.' : 'Tunggu konfirmasi owner ya.'}`,
              buttons: running.status === 'pending'
                  ? (running.gw
                      ? [quick('🔄 Cek Pembayaran', `${p}cekorder ${running.id}`), quick('🚫 Batalkan Order', `${p}batalbayar`)]
                      : [quick('📸 Cara Kirim Bukti', `${p}bukti`), quick('🚫 Batalkan Order', `${p}batalorder`)])
                  : [quick('🧾 Cek Order', `${p}cekorder`), homeBtn(p)]
          })
      }

      if (String(confirm || '').toLowerCase() !== 'ok') {
          return send({
              text:
                  `╭─▣「 *${pr.name}* 」▣─╮\n` +
                  `┃ ${catOf(pr).emoji} Kategori : ${catOf(pr).name}\n` +
                  `┃ 🔖 Kode  : ${pr.code}\n` +
                  `┃ 💰 Harga : ${rp(pr.price)}\n` +
                  `┃ 📦 Stok  : ${stockLabel(pr)}\n` +
                  `┃ 🚚 Kirim : ${deliveryLabel(pr)}\n` +
                  `╰─────────────➤\n` +
                  `${pr.desc ? `\n${pr.desc}\n` : ''}\nTap *Beli Sekarang* untuk membuat invoice QRIS.`,
              buttons: [
                  quick('✅ Beli Sekarang', `${p}order ${pr.code} ok`),
                  ...(pr.demo ? [{ type: 'url', text: '🔗 Lihat Demo', url: pr.demo }] : []),
                  quick('Kategori Lain', `${p}store`),
                  homeBtn(p)
              ]
          })
      }

      return startStoreOrder({ sock, m, pr, buyer, p, isOwner })
  }

  handler.command = ['order']
  handler.tags = ['gopay-merchant']
  handler.help = ['order']

  handler.native = true
  return handler
}

rbRegister("gopay-merchant/order", feature)

let handler = (m, ctx) => rbRun("gopay-merchant/order", m, ctx)

handler.command = ['order']
handler.help = ['order']
handler.tags = ['gopay-merchant']

export default handler
