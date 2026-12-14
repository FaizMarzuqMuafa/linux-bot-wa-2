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
import { wrapPlugin } from '../../lib/core/plugin-engine.js'
import { runtime } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'runtime',
      alias: ['rt'],
      category: 'main',
      description: 'Tampilkan lama bot sudah berjalan',
      usage: '.runtime',
      example: '.runtime',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }

  async function handler(m, { reply }) {
      await reply(`*Runtime Bot:* ${runtime(process.uptime())}`)
  }

  const rbPlugin = wrapPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("main/runtime", feature)

let handler = (m, ctx) => rbRun("main/runtime", m, ctx)

handler.command = ['runtime', 'rt']
handler.help = ['.runtime']
handler.tags = ['main']
handler.description = 'Tampilkan lama bot sudah berjalan'
handler.example = '.runtime'

export default handler
