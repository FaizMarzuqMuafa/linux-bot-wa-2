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
import { setFeature, savedNote } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { command, reply }) => {
      const on = ['enableenergi', 'onenergi', 'onlimit'].includes(command)
      const saved = setFeature('useLimit', on)
      return reply(on ? `⚡ Sistem limit diaktifkan. Command berlimit kembali memotong limit.${savedNote(saved)}` : `🔌 Sistem limit dimatikan. Command tidak lagi memotong limit.${savedNote(saved)}`)
  }

  handler.command = ['enableenergi', 'disableenergi', 'onenergi', 'offenergi', 'onlimit', 'offlimit']
  handler.help = ['enableenergi', 'disableenergi']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/energitoggle", feature)

let handler = (m, ctx) => rbRun("owner/energitoggle", m, ctx)

handler.command = ['enableenergi', 'disableenergi', 'onenergi', 'offenergi', 'onlimit', 'offlimit']
handler.help = ['enableenergi', 'disableenergi']
handler.tags = ['owner']
handler.owner = true

export default handler
