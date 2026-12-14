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
import { sewaData, removeRental } from '../../lib/security/access-control.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { GROUP_JID, expireOrders } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          const tokens = body.split(/\s+/).filter(Boolean)
          const target = tokens.find(t => GROUP_JID.test(t)) || (m.isGroup ? jid : null)
          if (!target) return reply(`Pakai di dalam grup, atau sertakan id grup.\nContoh: ${p}delsewa 1203xxxx@g.us leave`)
          if (!removeRental(target)) return reply('Grup itu tidak terdaftar menyewa.')
          const leave = tokens.some(t => /^leave$/i.test(t))
          if (leave) {
              await sendThumb(sock, target, { text: '👋 Sewa dihentikan oleh owner. Bot keluar dari grup.' }).catch(() => null)
              await sock.groupLeave(target).catch(() => null)
          }
          return reply(`✅ Sewa ${target} dihapus${leave ? ' dan bot keluar dari grup' : ''}.`)
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['delsewa']
  handler.tags = ['sewa-bot']
  handler.help = ['delsewa']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("sewa-bot/delsewa", feature)

let handler = (m, ctx) => rbRun("sewa-bot/delsewa", m, ctx)

handler.command = ['delsewa']
handler.help = ['delsewa']
handler.tags = ['sewa-bot']
handler.owner = true

export default handler
