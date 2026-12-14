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

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { reply }) => {
      const template = [
          "import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'",
          '',
          'const feature = async ({ rbG, rbLib }) => {',
          '  let handler = async (m, { sock, text, prefix, reply }) => {',
          "    return reply('Halo dari plugin baru!')",
          '  }',
          '',
          "  handler.command = ['contoh']",
          "  handler.help = ['contoh']",
          "  handler.tags = ['main']",
          '',
          '  handler.native = true',
          '  return handler',
          '}',
          '',
          'rbRegister("main/contoh", feature)',
          '',
          'let handler = (m, ctx) => rbRun("main/contoh", m, ctx)',
          '',
          "handler.command = ['contoh']",
          "handler.help = ['contoh']",
          "handler.tags = ['main']",
          '',
          'export default handler'
      ].join('\n')
      return reply('```' + template + '```')
  }

  handler.command = ['templateplugin', 'tplplugin', 'plugin-template']
  handler.help = ['templateplugin']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/templateplugin", feature)

let handler = (m, ctx) => rbRun("owner/templateplugin", m, ctx)

handler.command = ['templateplugin', 'tplplugin', 'plugin-template']
handler.help = ['templateplugin']
handler.tags = ['owner']
handler.owner = true

export default handler
