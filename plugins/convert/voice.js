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
import { reactTo } from '../../lib/utils/file.js'
import { buildVoiceNote } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, reply }) => {
      const q = m.quoted
      if (!q) return reply('Reply MP3 / MP4 / audio dengan perintah ini.')

      const mime = q.mimetype || ''
      if (!mime.startsWith('audio/') && !mime.startsWith('video/')) {
          return reply('Media yang direply harus berupa audio atau video.')
      }

      try {
          await reactTo(sock, m, '⏳')

          const media = await q.download()
          if (!media?.length) throw new Error('Gagal download media.')

          const { audio, waveform } = await buildVoiceNote(media, mime)

          await sock.sendMessage(m.chat, {
              audio,
              mimetype: 'audio/ogg; codecs=opus',
              ptt: true,
              waveform
          }, { quoted: m })

          await reactTo(sock, m, '✅')
      } catch (e) {
          console.error('[VOICE WAVEFORM]', e)
          await reactTo(sock, m, '❌')
          reply(`Gagal membuat voice note:\n${e.message}`)
      }
  }

  handler.command = ['voice']
  handler.help = ['voice']
  handler.tags = ['convert']

  handler.native = true
  return handler
}

rbRegister("convert/voice", feature)

let handler = (m, ctx) => rbRun("convert/voice", m, ctx)

handler.command = ['voice']
handler.help = ['voice']
handler.tags = ['convert']

export default handler
