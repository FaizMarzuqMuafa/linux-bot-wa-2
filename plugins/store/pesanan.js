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
import { storeReply, sendBtn, quick, pick, row } from '../../lib/features/store/merchant/merchant.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { getDB, rp, tagOf, ACTIVE, STATUS, ago, expireOrders } from '../../lib/features/store/shop/shop.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const S = (sub, args = '') => `${p}${sub}${args ? ` ${args}` : ''}`
      const btn = (text, buttons, o = {}) => sendBtn(sock, m.chat, { text, buttons, ...o }, m)
      const katalogBtn = quick('🛍 Katalog', S('produk'))
      const riwayatBtn = quick('🧾 Riwayat', S('riwayat'))
      const cut = (str, n) => (String(str).length > n ? `${String(str).slice(0, n - 1)}…` : String(str))
      autoSeed()
      const d = getDB()
      expireOrders()
      const list = Object.values(d.orders).filter(o => ACTIVE.has(o.status)).sort((a, b) => (a.status === 'waiting' ? -1 : 1) - (b.status === 'waiting' ? -1 : 1) || a.createdAt - b.createdAt)
      if (!list.length) return btn('Tidak ada pesanan yang menunggu.', [quick('📊 Rekap', S('rekap')), katalogBtn])
      const lines = list.map(o => `🧾 *${o.id}* — ${o.name}\n   ${rp(o.total)}  |  ${STATUS[o.status]}  |  @${tagOf(o.buyer)}  |  ${ago(o.createdAt)}`)
      const orderRows = list.slice(0, 10).map(o => (sub) => row(cut(`${o.id} • ${o.name}`, 24), S(sub, o.id), cut(`${rp(o.total)} • ${STATUS[o.status]}`, 72)))
      return btn(
          `*Pesanan aktif (${list.length})*\n\n${lines.join('\n\n')}\n\nPilih pesanan lewat tombol di bawah.` +
          (list.length > 10 ? `\n_Tombol menampilkan 10 pertama. Lainnya: ${S('acc', '<id>')}_` : ''),
          [
              pick('✅ ACC Pesanan', [{ title: 'Setujui pesanan', rows: orderRows.map(f => f('acc')) }]),
              pick('❌ Tolak Pesanan', [{ title: 'Tolak pesanan', rows: orderRows.map(f => f('tolak')) }]),
              quick('📊 Rekap', S('rekap')),
              katalogBtn
          ],
          { mentions: list.map(o => o.buyer) }
      )
  }

  handler.command = ['pesanan']
  handler.tags = ['store']
  handler.help = ['pesanan']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/pesanan", feature)

let handler = (m, ctx) => rbRun("store/pesanan", m, ctx)

handler.command = ['pesanan']
handler.help = ['pesanan']
handler.tags = ['store']
handler.owner = true

export default handler
