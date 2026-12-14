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
import { ownerSet, commit, onOff, stateLabel, fmtSpan } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const set = ownerSet()
      const mode = onOff(String(text || '').trim().split(/\s+/)[0])
      if (mode === null) return reply(`*▢ AUTO JOIN GRUP*\nStatus : *${stateLabel(set.autojoingc === true)}*\nBot otomatis masuk ke grup dari tautan undangan yang dikirim ke chat.\n\n${prefix}autojoingc on\n${prefix}autojoingc off`)
      set.autojoingc = mode
      commit()
      return reply(`･ﾟ✦ Auto join grup *${mode ? 'diaktifkan' : 'dimatikan'}*.`)
  }

  handler.command = ['autojoingc', 'autojoin', 'autojoingroup']
  handler.help = ['autojoingc on/off']
  handler.tags = ['owner']
  handler.owner = true
  handler.native = true
  return handler
}

rbRegister("owner/autojoingc", feature)

let handler = (m, ctx) => rbRun("owner/autojoingc", m, ctx)

handler.command = ['autojoingc', 'autojoin', 'autojoingroup']
handler.help = ['autojoingc on/off']
handler.tags = ['owner']
handler.owner = true

export default handler
