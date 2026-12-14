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
      const [first, second] = String(text || '').trim().split(/\s+/)
      const mode = onOff(first)
      const emoji = global.features?.storyEmoji || '🥰'
      if (mode === null) {
          return reply(`*▢ AUTO REACT STORY*\nStatus : *${stateLabel(global.features?.autoStory === true)}*\nEmoji  : ${emoji}\nBot otomatis membuka + memberi reaksi ke semua story WhatsApp (satu saklar dengan ${prefix}autoreadsw).\n\n${prefix}autoreactsw on [emoji]\n${prefix}autoreactsw off`)
      }
      const saved = [setFeature('autoStory', mode)]
      if (mode && second) saved.push(setFeature('storyEmoji', second))
      return reply(`･ﾟ✦ Auto react story *${mode ? 'aktif' : 'nonaktif'}*${mode ? ` dengan emoji ${global.features?.storyEmoji || emoji}` : ''}.${savedNote(saved.every(Boolean))}`)
  }

  handler.command = ['autoreactsw', 'autoreaksi', 'reactsw', 'autoreactstory']
  handler.help = ['autoreactsw on [emoji]', 'autoreactsw off']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/autoreactsw", feature)

let handler = (m, ctx) => rbRun("owner/autoreactsw", m, ctx)

handler.command = ['autoreactsw', 'autoreaksi', 'reactsw', 'autoreactstory']
handler.help = ['autoreactsw on [emoji]', 'autoreactsw off']
handler.tags = ['owner']
handler.owner = true

export default handler
