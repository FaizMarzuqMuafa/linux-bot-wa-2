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
import { updateConfigValue } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  const ON = /^(on|1|true|aktif|nyala|hidup)$/i
  const OFF = /^(off|0|false|mati|nonaktif)$/i
  const flag = (v) => (v === true ? '✅ ON' : '❌ OFF')
  const VALUE = { pconly: 'private', gconly: 'group' }
  const INFO = {
      pconly: 'hanya melayani *private chat* (di grup bot diam)',
      gconly: 'hanya melayani *grup* (di private chat bot diam)'
  }

  const status = (prefix) =>
      `*▢ MODE CHAT*\n\n` +
      `• PC Only : ${flag(global.chatOnly === VALUE.pconly)}\n` +
      `• GC Only : ${flag(global.chatOnly === VALUE.gconly)}\n\n` +
      `${prefix}pconly on/off\n${prefix}gconly on/off\n_Owner tetap dilayani di mana pun._`

  let handler = async (m, { command, text, prefix, reply }) => {
      if (command === 'chatmode') return reply(status(prefix))

      const other = command === 'pconly' ? 'gconly' : 'pconly'
      const arg = String(text || '').trim().split(/\s+/)[0] || ''

      if (!ON.test(arg) && !OFF.test(arg)) {
          return reply(`${status(prefix)}\n\nGunakan: *${prefix}${command} on* atau *${prefix}${command} off*`)
      }

      const on = ON.test(arg)
      if ((global.chatOnly === VALUE[command]) === on) return reply(`･ﾟ✦ ${command} sudah ${on ? 'aktif' : 'nonaktif'}.`)

      const note = on && global.chatOnly === VALUE[other] ? `\n${other} otomatis dimatikan.` : ''
      global.chatOnly = on ? VALUE[command] : 'all'
      const saved = updateConfigValue('chatOnly', global.chatOnly)

      return reply(
          `･ﾟ✦ *${command}* ${on ? 'diaktifkan' : 'dimatikan'}.` +
          (on ? `\nBot sekarang ${INFO[command]}.` : '\nBot kembali melayani semua tempat.') +
          note +
          (saved ? '' : '\n\n_Gagal menyimpan ke config.js, pengaturan kembali seperti semula setelah restart._')
      )
  }

  handler.command = ['chatmode', 'gconly', 'pconly']
  handler.help = ['chatmode pconly on/off', 'chatmode gconly on/off', 'chatmode']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/chatmode", feature)

let handler = (m, ctx) => rbRun("owner/chatmode", m, ctx)

handler.command = ['chatmode', 'gconly', 'pconly']
handler.help = ['chatmode pconly on/off', 'chatmode gconly on/off', 'chatmode']
handler.tags = ['owner']
handler.owner = true

export default handler
