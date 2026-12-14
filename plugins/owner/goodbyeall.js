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
import { updateGroupSetting } from '../../lib/platform/whatsapp/client.js'
import { onOff } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const mode = onOff(String(text || '').trim().split(/\s+/)[0])
      if (mode === null) return reply(`*▢ GOODBYE GLOBAL*\n${prefix}goodbyeall on\n${prefix}goodbyeall off\n\nMengubah Goodbye di semua grup tempat bot berada.`)
      const groups = Object.keys(await sock.groupFetchAllParticipating().catch(() => ({})))
      for (const g of groups) updateGroupSetting(g, 'goodbye', { on: mode })
      return reply(`･ﾟ✦ Goodbye *${mode ? 'diaktifkan' : 'dimatikan'}* di ${groups.length} grup.`)
  }

  handler.command = ['goodbyeall', 'gball', 'globalgoodbye']
  handler.help = ['goodbyeall on/off']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/goodbyeall", feature)

let handler = (m, ctx) => rbRun("owner/goodbyeall", m, ctx)

handler.command = ['goodbyeall', 'gball', 'globalgoodbye']
handler.help = ['goodbyeall on/off']
handler.tags = ['owner']
handler.owner = true

export default handler
