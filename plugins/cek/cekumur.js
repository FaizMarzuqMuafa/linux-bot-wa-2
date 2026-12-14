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

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'cekumur',
      alias: ['umur', 'age'],
      category: 'cek',
      description: 'Cek umur mental kamu',
      usage: '.cekumur <nama>',
      example: '.cekumur Budi',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }

  async function handler(m) {
          const percent = Math.floor(Math.random() * 80) + 5
      const mentioned = m.mentionedJid[0] || m.sender
                      
      let desc = ''
      if (percent >= 60) desc = 'Bijaksana seperti orang tua! 🧓'
      else if (percent >= 40) desc = 'Dewasa dan matang~ 🧑'
      else if (percent >= 20) desc = 'Jiwa muda! 🧒'
      else desc = 'Masih seperti anak kecil~ 👶'
      
      let txt = mentioned === m.sender ? `Hai @${mentioned.split('@')[0]}
    
Tingkat keumuran kamu *${percent}%*
\`\`\`${desc}\`\`\`` : `Kamu ingin ngecek tingkat keumuran @${mentioned.split('@')[0]} yak? 
    
Tingkat keumuran dia sebesar *${percent}%*
\`\`\`${desc}\`\`\``
      
      await m.reply(txt, { mentions: [mentioned] })
  }

  const rbPlugin = wrapPlugin(pluginConfig, (m, ctx) => handler(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("cek/cekumur", feature)

let handler = (m, ctx) => rbRun("cek/cekumur", m, ctx)

handler.command = ['cekumur', 'umur', 'age']
handler.help = ['.cekumur <nama>']
handler.tags = ['cek']
handler.description = 'Cek umur mental kamu'
handler.example = '.cekumur Budi'

export default handler
