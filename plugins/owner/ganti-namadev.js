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
import { setConfig, savedNote } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const name = String(text || '').trim()
      if (!name) return reply(`Contoh: ${prefix}setnamadev Nama Developer\n\nNama developer saat ini: *${global.creator || '-'}*`)
      if (name.length > 60) return reply('Nama developer maksimal 60 karakter.')
      const saved = setConfig('creator', name)
      return reply(`･ﾟ✦ Nama developer diubah jadi *${name}*.${savedNote(saved)}`)
  }

  handler.command = ['ganti-namadev', 'setnamadev', 'setnamedev', 'gantideveloper']
  handler.help = ['setnamadev <nama>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/ganti-namadev", feature)

let handler = (m, ctx) => rbRun("owner/ganti-namadev", m, ctx)

handler.command = ['ganti-namadev', 'setnamadev', 'setnamedev', 'gantideveloper']
handler.help = ['setnamadev <nama>']
handler.tags = ['owner']
handler.owner = true

export default handler
