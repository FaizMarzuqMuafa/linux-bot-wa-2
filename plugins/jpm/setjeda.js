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
import { jpmCfg, jpmSetCfg } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const [target, raw] = String(text || '').trim().split(/\s+/)
      const cfg = jpmCfg()

      if (!target || !raw) {
          return reply(
              `*▢ SET JEDA*\n` +
              `• Jeda push : ${cfg.delayPushKontak}ms\n` +
              `• Jeda jpm : ${cfg.delayJpm}ms\n\n` +
              `Contoh:\n${prefix}setjeda push 5000\n${prefix}setjeda jpm 6000\n\n1 detik = 1000ms`
          )
      }

      const key = { push: 'delayPushKontak', jpm: 'delayJpm' }[target.toLowerCase()]
      if (!key) return reply('❌ Pilihan: *push* atau *jpm*')

      const ms = parseInt(raw)
      if (isNaN(ms) || ms < 1000) return reply('❌ Masukkan angka minimal 1000 (1 detik).')
      if (ms > 60000) return reply('❌ Maksimal 60000 (1 menit).')

      jpmSetCfg(key, ms)
      return reply(`*▢ JEDA ${target.toUpperCase()} DIUBAH*\n• Jeda : ${ms}ms (${ms / 1000} detik)`)
  }

  handler.command = ['setjeda', 'setdelay', 'jeda']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/setjeda", feature)

let handler = (m, ctx) => rbRun("jpm/setjeda", m, ctx)

handler.command = ['setjeda', 'setdelay', 'jeda']
handler.tags = ['jpm']
handler.owner = true

export default handler
