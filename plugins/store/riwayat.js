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
import { storeReply, sendBtn, quick } from '../../lib/features/store/merchant/merchant.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { syncLedger } from '../../lib/features/store/payment/ledger.js'
import { HISTORY_LIMIT, getDB, rp, STATUS, ago, expireOrders } from '../../lib/features/store/shop/shop.js'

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
      const buyer = await toPN(sock, m.sender)
      syncLedger(global.db)
      const num = String(buyer || '').split('@')[0].split(':')[0]
      const KIND = { store: '🛍️', sewa: '🤖', donate: '💝', sociabuzz: '💳', panel: '🖥️' }
      const mine = Object.values(global.db.ledger?.transactions || {})
          .filter(t => String(t.buyer || '').split('@')[0].split(':')[0] === num)
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, HISTORY_LIMIT)
      if (!mine.length) return btn('Kamu belum punya riwayat pembelian.', [katalogBtn])
      const lines = mine.map(t => `${KIND[t.kind] || '🧾'} *${t.ref}* — ${t.name}\n   ${rp(t.total || 0)}  |  ${STATUS[t.status] || t.status}  |  ${ago(t.createdAt)}`)
      const hasPending = mine.some(t => t.kind === 'store' && t.status === 'pending')
      return btn(`*Riwayat pembelian kamu*\n\n${lines.join('\n\n')}`, [katalogBtn, ...(hasPending ? [quick('🚫 Batalkan Order', S('batalorder'))] : [])])
  }

  handler.command = ['riwayat']
  handler.tags = ['store']
  handler.help = ['riwayat']

  handler.native = true
  return handler
}

rbRegister("store/riwayat", feature)

let handler = (m, ctx) => rbRun("store/riwayat", m, ctx)

handler.command = ['riwayat']
handler.help = ['riwayat']
handler.tags = ['store']

export default handler
