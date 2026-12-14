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
      name: 'cekkarma',
      alias: ['karma'],
      category: 'cek',
      description: 'Cek tingkat karma kamu',
      usage: '.cekkarma <nama>',
      example: '.cekkarma Budi',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }

  async function handler(m) {
          const percent = Math.floor(Math.random() * 101)
      const mentioned = m.mentionedJid[0] || m.sender
                      
      let desc = ''
      if (percent >= 80) desc = 'Karma baik! Surga menantimu~ ✨'
      else if (percent >= 60) desc = 'Cukup baik, terus tingkatkan! 🙏'
      else if (percent >= 40) desc = 'Netral, perbanyak kebaikan~ ⚖️'
      else if (percent >= 20) desc = 'Hati-hati dengan karma buruk! ⚠️'
      else desc = 'Wah perlu banyak tobat nih... 😱'
      
      let txt = mentioned === m.sender ? `Hai @${mentioned.split('@')[0]}
    
Tingkat kekarmaan kamu *${percent}%*
\`\`\`${desc}\`\`\`` : `Kamu ingin ngecek tingkat kekarmaan @${mentioned.split('@')[0]} yak? 
    
Tingkat kekarmaan dia sebesar *${percent}%*
\`\`\`${desc}\`\`\``
      
      await m.reply(txt, { mentions: [mentioned] })
  }

  const rbPlugin = wrapPlugin(pluginConfig, (m, ctx) => handler(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("cek/cekkarma", feature)

let handler = (m, ctx) => rbRun("cek/cekkarma", m, ctx)

handler.command = ['cekkarma', 'karma']
handler.help = ['.cekkarma <nama>']
handler.tags = ['cek']
handler.description = 'Cek tingkat karma kamu'
handler.example = '.cekkarma Budi'

export default handler
