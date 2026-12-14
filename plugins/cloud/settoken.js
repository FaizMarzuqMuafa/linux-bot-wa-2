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
import { applyConfigChanges } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, command, reply }) => {
      if (!text) {
          const t = global.token?.github
          const masked = t ? `${t.slice(0, 8)}...${t.slice(-4)}` : 'Belum diset'
          return reply(`🔑 *GITHUB TOKEN SETTING*\n\n• Token saat ini: \`${masked}\`\n\nContoh:\n*${prefix}${command} ghp_xxxx...*`)
      }

      const token = text.trim().split(/\s+/)[0]
      global.token.github = token
      const saved = applyConfigChanges([{ op: 'nested', path: 'token.github', value: token }]).ok
      return reply(saved
          ? '✅ *Token GitHub berhasil disimpan* ke config.js dan siap dipakai.\n\n⚠️ Hapus pesan yang berisi token tadi supaya tidak terbaca orang lain.'
          : '✅ Token aktif di memory, tetapi gagal menyimpan ke config.js.')
  }

  handler.command = ['settoken']
  handler.help = ['settoken']
  handler.tags = ['cloud']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("cloud/settoken", feature)

let handler = (m, ctx) => rbRun("cloud/settoken", m, ctx)

handler.command = ['settoken']
handler.help = ['settoken']
handler.tags = ['cloud']
handler.owner = true

export default handler
