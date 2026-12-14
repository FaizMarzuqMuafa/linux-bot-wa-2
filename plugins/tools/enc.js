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
import { obfuscateJs } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, reply }) => {
      if (!text) return reply('Masukkan kode JavaScript yang ingin di-obfuscate')

      try {
          const code = await obfuscateJs(text)

          await sock.sendMessage(m.chat, {
              document: Buffer.from(code),
              fileName: `obfuscated-${Date.now()}.js`,
              mimetype: 'application/javascript'
          }, { quoted: m })
      } catch (e) {
          console.error(e)
          reply(e.friendly ? e.message : 'Gagal meng-obfuscate kode')
      }
  }

  handler.command = ['enc']
  handler.help = ['enc <code>']
  handler.tags = ['tools']

  handler.native = true
  return handler
}

rbRegister("tools/enc", feature)

let handler = (m, ctx) => rbRun("tools/enc", m, ctx)

handler.command = ['enc']
handler.help = ['enc <code>']
handler.tags = ['tools']

export default handler
