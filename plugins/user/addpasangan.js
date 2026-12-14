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
import { adapt, funStore, linkCouple, say, tag } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    let user1 = null
    let user2 = null

    if (m.mentionedJid.length >= 2) {
      user1 = m.mentionedJid[0]
      user2 = m.mentionedJid[1]
    }

    else if (m.quoted && text) {
      const nomor = text.replace(/[^0-9]/g, '')
      if (!nomor)
        return m.reply(`Contoh:\n${usedPrefix + command} @user1 @user2\n${usedPrefix + command} 628xxxx 628xxxx`)
      user1 = m.quoted.sender
      user2 = nomor + '@s.whatsapp.net'
    }

    else if (text) {
      const nomor = text.split(/\s+/).map(v => v.replace(/[^0-9]/g, '')).filter(Boolean)
      if (nomor.length >= 2) {
        user1 = nomor[0] + '@s.whatsapp.net'
        user2 = nomor[1] + '@s.whatsapp.net'
      }
    }

    if (!user1 || !user2) {
      return m.reply(
  `Contoh penggunaan:

${usedPrefix + command} @user1 @user2

${usedPrefix + command} 6281234567890 6289876543210

Atau reply salah satu user:

${usedPrefix + command} 628xxxxxxxxxx`
      )
    }

    if (user1 === user2) return m.reply('❌ Tidak bisa memasangkan user yang sama.')
    if (user1 === conn.user.jid || user2 === conn.user.jid)
      return m.reply('❌ Bot tidak bisa dijadikan pasangan.')

    const fun = funStore()
    linkCouple(fun, user1, user2)
    global.db.fun = fun

    say(conn, m,
  `*BERHASIL DIPASANGKAN*

${tag(user1)} ❤️ ${tag(user2)}

Mereka kini resmi menjadi pasangan.`,
      [user1, user2])
  }

  handler.help = ['addpasangan']
  handler.tags = ['user']
  handler.command = /^addpasangan$/i
  handler.owner = true

  const rbPlugin = adapt(handler, { category: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/addpasangan", feature)

let handler = (m, ctx) => rbRun("user/addpasangan", m, ctx)

handler.command = ['addpasangan']
handler.help = ['addpasangan']
handler.tags = ['user']
handler.owner = true

export default handler
