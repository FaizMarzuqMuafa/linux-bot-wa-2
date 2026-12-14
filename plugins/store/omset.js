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
import { storeReply, cfg, rp, quick, sendBtn, storeDB, merchantDB } from '../../lib/features/store/merchant/merchant.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { dayKey, homeBtn } from '../../lib/features/store/shop/order.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const c = cfg()
      const d = storeDB()
      autoSeed()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      if (!isOwner) return reply(global.mess?.owner || 'Khusus owner.')
      const sets = [
          { name: '🛍️ Toko', rows: Object.values(d.orders).filter(o => o.status === 'done') },
          { name: '🤖 Sewa', rows: Object.values(global.db?.sewa?.orders || {}).filter(o => o.status === 'done') },
          { name: '💝 Donasi', rows: Object.values(merchantDB().donations).filter(o => o.status === 'done') }
      ]
      const today = dayKey(Date.now())
      const month = today.slice(0, 7)
      const sum = (arr) => arr.reduce((a, o) => a + (o.total || 0), 0)
      const stamp = (o) => o.doneAt || o.paidAt || o.createdAt
      const all = sets.flatMap(s => s.rows)
      const dToday = all.filter(o => dayKey(stamp(o)) === today)
      const dMonth = all.filter(o => dayKey(stamp(o)).startsWith(month))
      const auto = all.filter(o => o.paidVia === 'gopay-auto')
      return send({
          text:
              `╭─▣「 *OMSET* 」▣─╮\n` +
              `┃ 📅 Hari ini  : ${dToday.length} trx • ${rp(sum(dToday))}\n` +
              `┃ 🗓️ Bulan ini : ${dMonth.length} trx • ${rp(sum(dMonth))}\n` +
              `┃ 📊 Semua     : ${all.length} trx • ${rp(sum(all))}\n` +
              `┃ ⚡ Otomatis  : ${auto.length} trx • ${rp(sum(auto))}\n` +
              `╰─────────────➤\n\n` +
              sets.map(s => `${s.name}: ${s.rows.length} trx • ${rp(sum(s.rows))}`).join('\n'),
          buttons: [quick('📋 Menunggu Bayar', `${p}orderaktif`), quick('📅 Ringkasan GoBiz', `${p}ringkasan`), homeBtn(p)]
      })
  }

  handler.command = ['omset']
  handler.tags = ['store']
  handler.help = ['omset']

  handler.native = true
  return handler
}

rbRegister("store/omset", feature)

let handler = (m, ctx) => rbRun("store/omset", m, ctx)

handler.command = ['omset']
handler.help = ['omset']
handler.tags = ['store']

export default handler
