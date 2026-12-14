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
      name: 'cekjodoh',
      alias: ['match'],
      category: 'cek',
      description: 'Cek kecocokan jodoh',
      usage: '.cekjodoh <nama1> & <nama2>',
      example: '.cekjodoh Budi & Ani',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }

  async function handler(m) {
      const input = m.text?.trim() || ''
      const parts = input.split(/[&,]/).map(s => s.trim()).filter(s => s)
      
      if (parts.length < 2) {
          return m.reply(`💕 *ᴄᴇᴋ ᴊᴏᴅᴏʜ*\n\n> Masukkan 2 nama!\n\n> Contoh: ${m.prefix}cekjodoh Budi & Ani`)
      }
      
      const percent = Math.floor(Math.random() * 101)
      const mentioned = m.mentionedJid[0] || m.sender
                      
      let desc = ''
      if (percent >= 90) {
          desc = 'Jodoh banget! Langsung nikah aja! 💍'
      } else if (percent >= 70) {
          desc = 'Cocok banget! 💕'
      } else if (percent >= 50) {
          desc = 'Lumayan cocok~ 😊'
      } else if (percent >= 30) {
          desc = 'Hmm, perlu usaha lebih 🤔'
      } else {
          desc = 'Mungkin cari yang lain? 😅'
      }
      
      let txt = mentioned === m.sender ? `Hai @${mentioned.split('@')[0]}
    
Tingkat kejodohan kamu *${percent}%*
\`\`\`${desc}\`\`\`` : `Kamu ingin ngecek tingkat kejodohan @${mentioned.split('@')[0]} yak? 
    
Tingkat kejodohan dia sebesar *${percent}%*
\`\`\`${desc}\`\`\``
      
      await m.reply(txt, { mentions: [mentioned] })
  }

  const rbPlugin = wrapPlugin(pluginConfig, (m, ctx) => handler(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("cek/cekjodoh", feature)

let handler = (m, ctx) => rbRun("cek/cekjodoh", m, ctx)

handler.command = ['cekjodoh', 'match']
handler.help = ['.cekjodoh <nama1> & <nama2>']
handler.tags = ['cek']
handler.description = 'Cek kecocokan jodoh'
handler.example = '.cekjodoh Budi & Ani'

export default handler
