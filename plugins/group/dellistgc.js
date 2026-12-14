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
import { normName, getList, delEntry } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { jid, text = '', prefix, reply, example, isAdmin, isOwner }) => {
      const p = prefix || '.'
      const list = getList(jid)
      const names = Object.keys(list).sort()

      if (!isAdmin && !isOwner) return reply(global.mess?.admin || 'Fitur ini khusus admin grup.')

      const name = normName(text.split(/\s+/)[0])
      if (!name) {
          return example(`rules${names.length ? `\n\nYang ada: ${names.join(', ')}` : ''}`)
      }
      if (!delEntry(jid, name)) return reply(`Command *${p}${name}* tidak ada di grup ini. Cek daftarnya dengan *${p}listgc*.`)
      return reply(`🗑️ Command *${p}${name}* dihapus.`)
  }

  handler.help = ['dellistgc <nama>']
  handler.tags = ['group']
  handler.command = ['dellistgc']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/dellistgc", feature)

let handler = (m, ctx) => rbRun("group/dellistgc", m, ctx)

handler.command = ['dellistgc']
handler.help = ['dellistgc <nama>']
handler.tags = ['group']
handler.group = true

export default handler
