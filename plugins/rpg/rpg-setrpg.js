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
import { adapt } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m,{conn,args})=>{
  let user = global.db.data.users[m.sender]

  let type = (args[0]||'').toLowerCase()

  if(type !== 'yannrzy')
  return conn.reply(m.chat,'Gunakan:\n.setrpg yannrzy',m)

  if(user.yannrzy)
  return conn.reply(m.chat,`Kamu sudah menjadi Adventurer ${global.namebot || 'Bot'}`,m)

  user.yannrzy = true

  conn.reply(m.chat,`
*${(global.namebot || 'BOT').toUpperCase()} RPG* ❀

Selamat datang Adventurer!

Sekarang kamu bisa berburu monster dengan:
.huntanya
`,m)
  }

  handler.help = ['rpg-setrpg']
  handler.tags = ['rpg']
  handler.command = ['rpg-setrpg']
  handler.group = true

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-setrpg", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-setrpg", m, ctx)

handler.command = ['rpg-setrpg']
handler.help = ['rpg-setrpg']
handler.tags = ['rpg']
handler.group = true

export default handler
