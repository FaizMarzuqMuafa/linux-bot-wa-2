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
      name: 'cekotaku',
      alias: ['otaku'],
      category: 'cek',
      description: 'Cek tingkat otaku kamu',
      usage: '.cekotaku <nama>',
      example: '.cekotaku Budi',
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
      if (percent >= 90) desc = 'SUGOI! True otaku desu! 🎌✨'
      else if (percent >= 70) desc = 'Weeb level tinggi~ 🇯🇵'
      else if (percent >= 50) desc = 'Casual anime enjoyer 📺'
      else if (percent >= 30) desc = 'Tau anime dikit-dikit 🤔'
      else desc = 'Normie detected! 😂'
      
      let txt = mentioned === m.sender ? `Hai @${mentioned.split('@')[0]}
    
Tingkat keotakuan kamu *${percent}%*
\`\`\`${desc}\`\`\`` : `Kamu ingin ngecek tingkat keotakuan @${mentioned.split('@')[0]} yak? 
    
Tingkat keotakuan dia sebesar *${percent}%*
\`\`\`${desc}\`\`\``
      
      await m.reply(txt, { mentions: [mentioned] })
  }

  const rbPlugin = wrapPlugin(pluginConfig, (m, ctx) => handler(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("cek/cekotaku", feature)

let handler = (m, ctx) => rbRun("cek/cekotaku", m, ctx)

handler.command = ['cekotaku', 'otaku']
handler.help = ['.cekotaku <nama>']
handler.tags = ['cek']
handler.description = 'Cek tingkat otaku kamu'
handler.example = '.cekotaku Budi'

export default handler
