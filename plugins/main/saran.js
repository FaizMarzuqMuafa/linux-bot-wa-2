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
import { toPN } from '../../lib/core/plugin-engine.js'
import { saranKirim, saranNotifOwner, saranMilik, STATUS_SARAN } from '../../lib/features/games/rpg/rpg-extras.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, reply, sender, command, example }) => {
      const jid = await toPN(sock, sender)

      if (/^(saranku|statussaran|cekrequest)$/.test(command)) {
          const list = saranMilik(jid)
          if (!list.length) return reply('Kamu belum pernah mengirim saran.')
          const baris = list.map((x) => `*#${x.id}* ${STATUS_SARAN[x.status]}\n${x.teks.slice(0, 120)}${x.teks.length > 120 ? '…' : ''}${x.catatan ? `\n💬 Owner: ${x.catatan}` : ''}`)
          return reply(`📋 *SARANMU*\n\n${baris.join('\n\n')}`)
      }

      if (!text) return example('tambahkan fitur cek zodiak harian')
      const r = saranKirim(jid, m.pushName, text)
      if (!r.ok) return reply(`⚠️ ${r.msg}`)
      await saranNotifOwner(sock, r.item).catch(() => null)
      await reply(`✅ Saran terkirim dengan nomor *#${r.item.id}*.\nCek statusnya kapan saja dengan *saranku*.`)
  }

  handler.help = ['saran <teks>', 'saran saranku']
  handler.tags = ['main']
  handler.command = ['saran', 'cekrequest', 'feedback', 'request', 'saranku', 'statussaran', 'usul']

  handler.native = true
  return handler
}

rbRegister("main/saran", feature)

let handler = (m, ctx) => rbRun("main/saran", m, ctx)

handler.command = ['saran', 'cekrequest', 'feedback', 'request', 'saranku', 'statussaran', 'usul']
handler.help = ['saran <teks>', 'saran saranku']
handler.tags = ['main']

export default handler
