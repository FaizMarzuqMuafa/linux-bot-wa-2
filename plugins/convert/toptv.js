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
import { sendPtv } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, jid, reply, prefix, command }) => {
      const media = pickMedia(m)
      if (!media || !/webp|image|video|gif|viewOnce/.test(media.mime)) {
          return reply(`Reply Media dengan perintah\n\n${prefix}${command}`)
      }

      try {
          await sendPtv(sock, jid, await media.download(), m)
      } catch (e) {
          console.error('[TOPTV]', e)
          reply('Gagal mengirim video bulat.')
      }
  }

  handler.command = ['toptv']
  handler.help = ['toptv']
  handler.tags = ['convert']

  handler.native = true
  return handler
}

rbRegister("convert/toptv", feature)

let handler = (m, ctx) => rbRun("convert/toptv", m, ctx)

handler.command = ['toptv']
handler.help = ['toptv']
handler.tags = ['convert']

export default handler
