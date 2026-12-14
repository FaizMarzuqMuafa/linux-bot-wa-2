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
      name: 'cekpsikopat',
      alias: ['psikopat', 'psycho'],
      category: 'cek',
      description: 'Cek seberapa psikopat kamu',
      usage: '.cekpsikopat <nama>',
      example: '.cekpsikopat Budi',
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
      if (percent >= 90) {
          desc = 'PSIKOPAT AKUT! Jauhi! 😈'
      } else if (percent >= 70) {
          desc = 'Hati-hati sama orang ini 👀'
      } else if (percent >= 50) {
          desc = 'Ada sisi gelapnya 🌑'
      } else if (percent >= 30) {
          desc = 'Sedikit misterius 🤔'
      } else {
          desc = 'Normal dan baik hati 😇'
      }
      
      let txt = mentioned === m.sender ? `Hai @${mentioned.split('@')[0]}
    
Tingkat kepsikopatan kamu *${percent}%*
\`\`\`${desc}\`\`\`` : `Kamu ingin ngecek tingkat kepsikopatan @${mentioned.split('@')[0]} yak? 
    
Tingkat kepsikopatan dia sebesar *${percent}%*
\`\`\`${desc}\`\`\``
      
      await m.reply(txt, { mentions: [mentioned] })
  }

  const rbPlugin = wrapPlugin(pluginConfig, (m, ctx) => handler(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("cek/cekpsikopat", feature)

let handler = (m, ctx) => rbRun("cek/cekpsikopat", m, ctx)

handler.command = ['cekpsikopat', 'psikopat', 'psycho']
handler.help = ['.cekpsikopat <nama>']
handler.tags = ['cek']
handler.description = 'Cek seberapa psikopat kamu'
handler.example = '.cekpsikopat Budi'

export default handler
