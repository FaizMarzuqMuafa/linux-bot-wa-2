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
      const mode = onOff(String(text || '').trim().toLowerCase().split(/\s+/)[0])
      if (mode === null) {
          return reply(`*▢ AUTO READ CHAT*\nStatus : *${stateLabel(global.features?.autoAction === true)}*\nBot otomatis menandai pesan masuk (grup & private) sebagai terbaca + menampilkan indikator mengetik (satu saklar dengan ${prefix}autotyping).\n\n${prefix}autoread on\n${prefix}autoread off`)
      }
      const saved = setFeature('autoAction', mode)
      return reply(`･ﾟ✦ Auto read *${mode ? 'diaktifkan' : 'dimatikan'}*.${savedNote(saved)}`)
  }

  handler.command = ['autoread', 'readchat', 'autobaca']
  handler.help = ['autoread on/off']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/autoread", feature)

let handler = (m, ctx) => rbRun("owner/autoread", m, ctx)

handler.command = ['autoread', 'readchat', 'autobaca']
handler.help = ['autoread on/off']
handler.tags = ['owner']
handler.owner = true

export default handler
