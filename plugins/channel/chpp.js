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
import { pickImage } from '../../lib/utils/file.js'
import { need, pickTarget, assertCanPost, explain } from './setch.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const p = prefix || '.'
      try {
          const t = await pickTarget(sock, String(text || ''), p)
          assertCanPost(t)
          need(sock, 'newsletterUpdatePicture')
          const img = pickImage(m)
          if (!img) return reply(`Kirim atau reply sebuah gambar dengan ${p}chpp.`)
          const buffer = await img.download()
          if (!Buffer.isBuffer(buffer)) return reply('Gagal mengunduh gambar. Coba kirim ulang.')
          await sock.newsletterUpdatePicture(t.id, buffer)
          return reply(`✅ Foto saluran *${t.name}* diperbarui.`)
      } catch (err) {
          console.log('[CH] chpp:', err.message)
          return reply(`❌ ${explain(err)}`)
      }
  }

  handler.command = ['chpp']
  handler.help = ['chpp (reply foto)']
  handler.tags = ['channel']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("channel/chpp", feature)

let handler = (m, ctx) => rbRun("channel/chpp", m, ctx)

handler.command = ['chpp']
handler.help = ['chpp (reply foto)']
handler.tags = ['channel']
handler.owner = true

export default handler
