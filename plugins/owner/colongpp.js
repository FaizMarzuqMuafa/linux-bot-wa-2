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
import axios from 'axios'
import { targetJid, numOf } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const target = await targetJid(sock, m, text)
      if (!target) return reply(`*▢ COLONG PP*\n${prefix}colongpp (reply pesan target)\n${prefix}colongpp @tag\n\nFoto profil target dipasang jadi foto profil bot.`)
      try {
          const sharp = (mod => mod.default ?? mod)(await import('sharp'))
          const url = await sock.profilePictureUrl(target, 'image').catch(() => null)
          if (!url) return reply('Target tidak punya foto profil yang bisa diambil.')
          const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 })
          const image = await sharp(Buffer.from(res.data)).resize(640, 640, { fit: 'cover' }).jpeg({ quality: 90 }).toBuffer()
          await sock.updateProfilePicture(sock.user?.id, image)
          return reply(`✅ Foto profil bot diganti dengan foto @${numOf(target)}.`, { mentions: [target] })
      } catch (e) {
          return reply(`Gagal mengganti foto profil: ${e?.message || e}`)
      }
  }

  handler.command = ['colongpp', 'stealpp', 'malingpp', 'ambilpp']
  handler.help = ['colongpp (reply/@tag target)']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/colongpp", feature)

let handler = (m, ctx) => rbRun("owner/colongpp", m, ctx)

handler.command = ['colongpp', 'stealpp', 'malingpp', 'ambilpp']
handler.help = ['colongpp (reply/@tag target)']
handler.tags = ['owner']
handler.owner = true

export default handler
