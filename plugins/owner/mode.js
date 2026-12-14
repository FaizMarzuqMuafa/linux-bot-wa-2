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
import { updateConfigField } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  const label = (isPublic) => (isPublic ? 'Public' : 'Self')
  const NAME = { whatsapp: 'WhatsApp', telegram: 'Telegram', discord: 'Discord' }

  const ALIAS = {
      wa: ['whatsapp'], whatsapp: ['whatsapp'],
      tg: ['telegram'], tele: ['telegram'], telegram: ['telegram'],
      dc: ['discord'], discord: ['discord'],
      all: ['whatsapp', 'telegram', 'discord'], semua: ['whatsapp', 'telegram', 'discord'], both: ['whatsapp', 'telegram', 'discord']
  }

  let handler = async (m, { sock, reply, command, prefix, text }) => {
      const here = sock?.platform === 'telegram' ? 'telegram' : sock?.platform === 'discord' ? 'discord' : 'whatsapp'
      const status = () =>
          `- WhatsApp : *${label(global.isPublic('whatsapp'))}*\n- Telegram : *${label(global.isPublic('telegram'))}*\n- Discord : *${label(global.isPublic('discord'))}*`

      if (command === 'mode') {
          return reply(
              `･ﾟ✦ Mode bot saat ini:\n${status()}\n\n` +
              `${prefix}public [wa|tg|dc|all] : semua orang bisa pakai bot\n` +
              `${prefix}self [wa|tg|dc|all] : hanya owner\n\n` +
              `Tanpa argumen, yang diubah ${NAME[here]} (platform ini).`
          )
      }

      const arg = String(text || '').trim().toLowerCase().split(/\s+/)[0]
      const targets = arg ? ALIAS[arg] : [here]
      if (!targets) return reply(`Platform tidak dikenal. Pilih: wa, tg, dc, atau all.\nContoh: ${prefix}${command} tg`)

      const wantPublic = command === 'public'
      const changed = []
      let unsaved = false

      for (const p of targets) {
          if (global.isPublic(p) === wantPublic) continue
          global.public = { ...global.public, [p]: wantPublic }
          if (!updateConfigField('public', p, wantPublic)) unsaved = true
          changed.push(p)
      }

      if (!changed.length) {
          return reply(`･ﾟ✦ ${targets.map(p => NAME[p]).join(' & ')} sudah dalam mode *${label(wantPublic)}*.\n\n${status()}`)
      }

      await reply(
          `･ﾟ✦ Mode ${changed.map(p => NAME[p]).join(' & ')} diubah ke *${label(wantPublic)}*.\n\n${status()}\n\n` +
          (wantPublic
              ? 'Semua orang di platform itu sekarang bisa memakai bot. Command owner/premium/admin tetap terkunci.'
              : 'Di platform itu sekarang hanya owner yang dilayani.') +
          (unsaved ? '\n\n_Gagal menyimpan ke config.js, mode akan kembali seperti semula setelah restart._' : '')
      )
  }

  handler.command = ['mode', 'public', 'self']
  handler.help = ['mode', 'public [wa|tg|all]', 'self [wa|tg|all]']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/mode", feature)

let handler = (m, ctx) => rbRun("owner/mode", m, ctx)

handler.command = ['mode', 'public', 'self']
handler.help = ['mode', 'public [wa|tg|all]', 'self [wa|tg|all]']
handler.tags = ['owner']
handler.owner = true

export default handler
