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
import { onOff, stateLabel, setFeature, savedNote } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const [first, second] = String(text || '').trim().toLowerCase().split(/\s+/)
      const mode = onOff(first)
      if (mode === null) {
          return reply(`*▢ AUTO TYPING*\nMengetik : *${stateLabel(global.features?.autoAction === true)}*\nMerekam  : *${stateLabel(global.features?.autoRecordVn === true)}*\nBot menampilkan indikator mengetik/merekam saat ada pesan masuk (mengetik satu saklar dengan ${prefix}autoread).\n\n${prefix}autotyping on\n${prefix}autotyping off\n${prefix}autotyping on record`)
      }
      const key = ['record', 'rekam', 'vn'].includes(second) ? 'autoRecordVn' : 'autoAction'
      const saved = setFeature(key, mode)
      return reply(`･ﾟ✦ Indikator ${key === 'autoRecordVn' ? 'merekam' : 'mengetik'} *${mode ? 'diaktifkan' : 'dimatikan'}*.${savedNote(saved)}`)
  }

  handler.command = ['autotyping', 'typing', 'autoketik']
  handler.help = ['autotyping on/off', 'autotyping on/off record']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/autotyping", feature)

let handler = (m, ctx) => rbRun("owner/autotyping", m, ctx)

handler.command = ['autotyping', 'typing', 'autoketik']
handler.help = ['autotyping on/off', 'autotyping on/off record']
handler.tags = ['owner']
handler.owner = true

export default handler
