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
import { setFeature } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  const MODES = {
      off: 'Telepon dibiarkan (anti-call mati).',
      tolak: 'Telepon otomatis ditolak, penelepon diberi tahu.',
      block: 'Telepon ditolak dan penelepon diblokir.'
  }
  const ALIAS = { on: 'tolak', reject: 'tolak', nonaktif: 'off', mati: 'off', blokir: 'block' }

  let handler = async (m, { text, prefix, reply }) => {
      const current = MODES[global.features?.antiCall] ? global.features.antiCall : 'off'
      const arg = String(text || '').trim().toLowerCase().split(/\s+/)[0]
      const mode = ALIAS[arg] || arg

      if (!MODES[mode]) {
          return reply(
              `*▢ ANTI-CALL*\nStatus: *${current}*\n${MODES[current]}\n\n` +
              `${prefix}anticall off\n${prefix}anticall tolak\n${prefix}anticall block`
          )
      }
      if (mode === current) return reply(`･ﾟ✦ Anti-call sudah *${mode}*.`)

      const saved = setFeature('antiCall', mode)
      return reply(`･ﾟ✦ Anti-call: *${mode}*\n${MODES[mode]}${saved ? '' : '\n\n_Gagal menyimpan ke config.js, pengaturan kembali seperti semula setelah restart._'}`)
  }

  handler.command = ['anticall']
  handler.help = ['anticall off/tolak/block']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/anticall", feature)

let handler = (m, ctx) => rbRun("owner/anticall", m, ctx)

handler.command = ['anticall']
handler.help = ['anticall off/tolak/block']
handler.tags = ['owner']
handler.owner = true

export default handler
