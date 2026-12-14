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
import { pickMedia } from '../../lib/utils/file.js'
import { pickTarget, assertCanPost, getCurrent, explain } from './setch.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const p = prefix || '.'
      try {
          const t = await pickTarget(sock, text, p)

          let media = null
          const pm = pickMedia(m)
          if (pm && ['imageMessage', 'videoMessage', 'audioMessage'].includes(pm.mtype)) {
              try {
                  const buffer = await pm.download()
                  if (!Buffer.isBuffer(buffer)) throw new Error('buffer kosong')
                  media = { ...pm, buffer }
              } catch (err) {
                  console.log('[CH] swch unduh media:', err.message)
                  return reply('Gagal mengunduh media. Coba kirim ulang gambar/videonya.')
              }
          }

          let content, kind
          if (media) {
              if (media.mtype === 'imageMessage') [content, kind] = [{ image: media.buffer, caption: t.rest }, 'gambar']
              else if (media.mtype === 'videoMessage') [content, kind] = [{ video: media.buffer, caption: t.rest }, 'video']
              else [content, kind] = [{ audio: media.buffer, mimetype: media.mime || 'audio/mpeg', ptt: !!media.node?.ptt }, 'audio']
          } else {
              const body = t.rest || m.quoted?.text || m.quoted?.caption || ''
              if (!body) {
                  return reply(
                      `📣 *POSTING SALURAN*\n\n` +
                      `${p}swch <teks> → posting teks\n` +
                      `Kirim/reply gambar atau video + ${p}swch <caption>\n` +
                      `Reply audio + ${p}swch → posting audio\n` +
                      `${p}swch <link saluran> <teks> → ke saluran lain\n\n` +
                      (getCurrent() ? `💡 Tujuan saat ini: ${getCurrent().name}` : `💡 Atur tujuan dulu: ${p}setch <link saluran>`)
                  )
              }
              if (body.length > 2000) return reply('Teks terlalu panjang (maks 2000 karakter).')
              ;[content, kind] = [{ text: body }, 'teks']
          }

          assertCanPost(t)
          await sock.sendMessage(t.id, content)
          return reply(`✅ Pembaruan (${kind}) terkirim ke saluran *${t.name}*.`)
      } catch (err) {
          console.log('[CH] swch:', err.message)
          return reply(`❌ ${explain(err)}`)
      }
  }

  handler.command = ['swch']
  handler.help = ['swch <teks> / reply media']
  handler.tags = ['channel']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("channel/swch", feature)

let handler = (m, ctx) => rbRun("channel/swch", m, ctx)

handler.command = ['swch']
handler.help = ['swch <teks> / reply media']
handler.tags = ['channel']
handler.owner = true

export default handler
