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
import { delReminders, listReminders, userOf } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {
  const mine = (r, sender) => userOf(r.sender) === userOf(sender)

  let handler = async (m, { text, sender, reply, example }) => {
      const input = String(text || '').trim()
      const rows = listReminders().filter(r => mine(r, sender)).sort((a, b) => a.due - b.due)
      if (!rows.length) return reply('Kamu belum punya pengingat aktif.')
      if (/^(all|semua)$/i.test(input)) {
          const n = delReminders(r => mine(r, sender))
          return reply(`✅ ${n} pengingat dihapus.`)
      }
      const no = parseInt(input)
      if (!no || no < 1 || no > rows.length) return example('1  (nomor dari .listingat) atau all')
      delReminders(r => r.id === rows[no - 1].id)
      return reply(`✅ Pengingat no. ${no} dihapus.`)
  }

  handler.command = ['delingat']
  handler.help = ['delingat <no|all>']
  handler.tags = ['tools']

  handler.native = true
  return handler
}

rbRegister("tools/delingat", feature)

let handler = (m, ctx) => rbRun("tools/delingat", m, ctx)

handler.command = ['delingat']
handler.help = ['delingat <no|all>']
handler.tags = ['tools']

export default handler
