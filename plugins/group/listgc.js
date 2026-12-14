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
import { getList } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { jid, prefix, reply }) => {
      const p = prefix || '.'
      const list = getList(jid)
      const names = Object.keys(list).sort()

      if (!names.length) {
          return reply(`Belum ada command custom di grup ini.\n\nAdmin bisa membuatnya:\n*${p}addlistgc rules Teks rules grup*`)
      }
      const rows = names.map((n, i) => `${i + 1}. *${p}${n}*${list[n].image ? ' 📷' : ''}`)
      return reply(`📋 *COMMAND CUSTOM GRUP* (${names.length})\n\n${rows.join('\n')}\n\n_📷 = ada foto_`)
  }

  handler.help = ['listgc']
  handler.tags = ['group']
  handler.command = ['listgc']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/listgc", feature)

let handler = (m, ctx) => rbRun("group/listgc", m, ctx)

handler.command = ['listgc']
handler.help = ['listgc']
handler.tags = ['group']
handler.group = true

export default handler
