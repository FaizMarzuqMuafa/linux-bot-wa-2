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
import { storeReply, sendThumb } from '../../lib/features/store/merchant/merchant.js'
import { sewaData } from '../../lib/security/access-control.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { rp, tagOf, ACTIVE, STATUS, expireOrders } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          const active = Object.values(d.orders).filter(o => ACTIVE.has(o.status)).sort((a, b) => a.createdAt - b.createdAt)
          const recent = Object.values(d.orders).filter(o => o.status === 'done').sort((a, b) => b.createdAt - a.createdAt).slice(0, 5)
          if (!active.length && !recent.length) return reply('Belum ada order sewa.')
          const fmt = (o) => `🧾 *${o.id}* — ${o.planName}\n   👥 ${o.groupName || o.group}\n   ${rp(o.total)} | ${STATUS[o.status]} | @${tagOf(o.buyer)}`
          return sendThumb(sock, m.chat, {
              text: `*▢ PESANAN SEWA*\n\n*Berjalan* (${active.length})\n${active.map(fmt).join('\n\n') || '-'}\n\n*Selesai terakhir*\n${recent.map(fmt).join('\n\n') || '-'}\n\nSetujui: ${p}accsewa <id>   Tolak: ${p}tolaksewa <id> <alasan>`,
              mentions: [...active, ...recent].map(o => o.buyer)
          }, { quoted: m })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['pesanansewa']
  handler.tags = ['sewa-bot']
  handler.help = ['pesanansewa']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("sewa-bot/pesanansewa", feature)

let handler = (m, ctx) => rbRun("sewa-bot/pesanansewa", m, ctx)

handler.command = ['pesanansewa']
handler.help = ['pesanansewa']
handler.tags = ['sewa-bot']
handler.owner = true

export default handler
