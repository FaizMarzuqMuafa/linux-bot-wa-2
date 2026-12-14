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
import { storeReply, cfg, ACTIVE, STATUS, rp, tagOf, quick, sendBtn, storeDB, merchantDB } from '../../lib/features/store/merchant/merchant.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { homeBtn } from '../../lib/features/store/shop/order.js'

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
      const all = [
          ...Object.values(d.orders).map(o => ({ ...o, label: o.name })),
          ...Object.values(global.db?.sewa?.orders || {}).map(o => ({ ...o, label: `Sewa ${o.planName}` })),
          ...Object.values(merchantDB().donations).map(o => ({ ...o, label: 'Donasi' }))
      ].filter(o => ACTIVE.has(o.status)).sort((a, b) => a.createdAt - b.createdAt)
      const lines = all.map(o => `🧾 *${o.id}* — ${o.label}\n   ${rp(o.total)}  |  ${STATUS[o.status]}  |  @${tagOf(o.buyer)}${o.gw ? '  |  ⚡auto' : ''}`)
      return send({
          text: all.length ? `*Menunggu pembayaran (${all.length})*\n\n${lines.join('\n\n')}` : 'Tidak ada yang menunggu.',
          mentions: all.map(o => o.buyer),
          buttons: [quick('🔄 Refresh', `${p}orderaktif`), quick('🩺 Cek Gateway', `${p}merchantcek`), homeBtn(p)]
      })
  }

  handler.command = ['orderaktif']
  handler.tags = ['store']
  handler.help = ['orderaktif']

  handler.native = true
  return handler
}

rbRegister("store/orderaktif", feature)

let handler = (m, ctx) => rbRun("store/orderaktif", m, ctx)

handler.command = ['orderaktif']
handler.help = ['orderaktif']
handler.tags = ['store']

export default handler
