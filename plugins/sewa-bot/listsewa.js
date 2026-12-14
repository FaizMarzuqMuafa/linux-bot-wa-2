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
import { storeReply } from '../../lib/features/store/merchant/merchant.js'
import { sewaData, listRentals } from '../../lib/security/access-control.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { PER_PAGE, expireOrders, rentalLine } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          const all = listRentals().sort((a, b) => (a.until ?? Infinity) - (b.until ?? Infinity))
          if (!all.length) return reply('Belum ada grup yang menyewa.')
          const pages = Math.ceil(all.length / PER_PAGE)
          const page = Math.min(Math.max(parseInt(body) || 1, 1), pages)
          const start = (page - 1) * PER_PAGE
          const aktif = all.filter(r => r.until === null || r.until > Date.now()).length
          return reply(
              `*▢ GRUP PENYEWA* (${all.length}, aktif ${aktif})\nHalaman ${page}/${pages}\n\n` +
              all.slice(start, start + PER_PAGE).map((r, i) => `${start + i + 1}. ${rentalLine(r)}`).join('\n') +
              (page < pages ? `\n\nHalaman berikutnya: ${p}listsewa ${page + 1}` : '')
          )
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['listsewa']
  handler.tags = ['sewa-bot']
  handler.help = ['listsewa']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("sewa-bot/listsewa", feature)

let handler = (m, ctx) => rbRun("sewa-bot/listsewa", m, ctx)

handler.command = ['listsewa']
handler.help = ['listsewa']
handler.tags = ['sewa-bot']
handler.owner = true

export default handler
