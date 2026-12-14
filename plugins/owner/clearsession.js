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
import { cleanSessionFiles } from '../../lib/system/session-backup.js'

const feature = async ({ rbG, rbLib }) => {
  const fmt = (bytes) => bytes > 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`

  let handler = async (m, { reply }) => {
      const { found, files, bytes, failed } = cleanSessionFiles()
      if (!found) return reply('Folder session tidak ditemukan.')

      return reply(
          `* CLEAR SESSION*\n` +
          `File dihapus : *${files}*\n` +
          `Ruang kosong : *${fmt(bytes)}*` +
          (failed ? `\nGagal hapus : ${failed} file` : '') +
          `\n\n_creds.json tetap aman, bot tidak logout. Sesi chat akan terbentuk ulang otomatis; kalau ada pesan sempat gagal terbaca sebentar, itu normal._`
      )
  }

  handler.command = ['clearsession', 'clean-session', 'cleansession']
  handler.help = ['clearsession']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/clearsession", feature)

let handler = (m, ctx) => rbRun("owner/clearsession", m, ctx)

handler.command = ['clearsession', 'clean-session', 'cleansession']
handler.help = ['clearsession']
handler.tags = ['owner']
handler.owner = true

export default handler
