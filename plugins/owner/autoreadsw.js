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
      const mode = onOff(String(text || '').trim().split(/\s+/)[0])
      if (mode === null) {
          return reply(`*▢ AUTO READ STORY*\nStatus : *${stateLabel(global.features?.autoStory === true)}*\nBot otomatis membuka + memberi reaksi ke semua story WhatsApp (satu saklar dengan ${prefix}autoreactsw).\n\n${prefix}autoreadsw on\n${prefix}autoreadsw off`)
      }
      if ((global.features?.autoStory === true) === mode) return reply(`･ﾟ✦ AUTO READ STORY sudah *${mode ? 'aktif' : 'nonaktif'}*.`)
      const saved = setFeature('autoStory', mode)
      return reply(`･ﾟ✦ AUTO READ STORY *${mode ? 'diaktifkan' : 'dimatikan'}*.${savedNote(saved)}`)
  }

  handler.command = ['autoreadsw', 'autoreadstory', 'readstory', 'bacasw']
  handler.help = ['autoreadsw on/off']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/autoreadsw", feature)

let handler = (m, ctx) => rbRun("owner/autoreadsw", m, ctx)

handler.command = ['autoreadsw', 'autoreadstory', 'readstory', 'bacasw']
handler.help = ['autoreadsw on/off']
handler.tags = ['owner']
handler.owner = true

export default handler
