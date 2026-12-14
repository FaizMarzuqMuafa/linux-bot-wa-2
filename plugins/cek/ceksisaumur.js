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
      name: 'ceksisaumur',
      alias: ['sisaumur', 'umur'],
      category: 'cek',
      description: 'Cek sisa umur kamu',
      usage: '.ceksisaumur <nama>',
      example: '.ceksisaumur Budi',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }

  async function handler(m) {
          
      const mentioned = m.mentionedJid[0] || m.sender

          
      const tahun = Math.floor(Math.random() * 80) + 20
      const bulan = Math.floor(Math.random() * 12)
      const hari = Math.floor(Math.random() * 30)
      
      let desc = ''
      if (tahun > 80) {
          desc = 'Panjang umur banget! 🎉'
      } else if (tahun > 60) {
          desc = 'Lumayan panjang~ ✨'
      } else if (tahun > 40) {
          desc = 'Cukup lah ya 😊'
      } else {
          desc = 'Jaga kesehatan ya! 🙏'
      }
      
      let txt = mentioned === m.sender ? `Hai @${mentioned.split('@')[0]}
    
Sisa umur kamu *${tahun} Tahun ${bulan} Bulan ${hari} Hari*
\`\`\`${desc}\`\`\`` : `Kamu ingin ngecek tingkat kesisaumuran @${mentioned.split('@')[0]} yak? 
    
Sisa umur dia sebesar *${tahun} Tahun ${bulan} Bulan ${hari} Hari*
\`\`\`${desc}\`\`\``
      
      await m.reply(txt, { mentions: [mentioned] })
  }

  const rbPlugin = wrapPlugin(pluginConfig, (m, ctx) => handler(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("cek/ceksisaumur", feature)

let handler = (m, ctx) => rbRun("cek/ceksisaumur", m, ctx)

handler.command = ['ceksisaumur', 'sisaumur', 'umur']
handler.help = ['.ceksisaumur <nama>']
handler.tags = ['cek']
handler.description = 'Cek sisa umur kamu'
handler.example = '.ceksisaumur Budi'

export default handler
