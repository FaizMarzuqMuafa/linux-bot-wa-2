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
  let handler = async (m, { conn, command, args, isAdmin, isOwner }) => {
    let users = global.db.data.users
    let who = m.mentionedJid?.[0] || m.quoted?.sender

    if (command === 'penjara') {
      if (!isAdmin && !isOwner) return m.reply(global.mess.admin)
      if (!who) return m.reply('Tag orang yang mau dipenjara.')

      let target = users[who]
      if (!target) return m.reply('User tidak ada di database.')

      let time = 10 * 60 * 1000
      target.jailUntil = Date.now() + time

      return conn.reply(m.chat, `
⛓️ *PENJARA RPG*

@${who.split('@')[0]} telah dipenjara!
Durasi: 10 menit

Gunakan:
.statuspenjara
.kabur
`, m, { mentions: [who] })
    }

    let user = users[m.sender]
    user.jailUntil = user.jailUntil || 0

    if (command === 'statuspenjara') {
      if (Date.now() < user.jailUntil) {
        let sisa = user.jailUntil - Date.now()
        return m.reply(`⛓️ Kamu masih dipenjara.\nSisa waktu: ${clockString(sisa)}`)
      } else {
        return m.reply('✅ Kamu tidak sedang di penjara.')
      }
    }

    if (command === 'kabur') {
      if (Date.now() >= user.jailUntil)
        return m.reply('Kamu tidak sedang dipenjara.')

      let chance = Math.random()

      if (chance < 0.35) {
        user.jailUntil = 0
        return m.reply('🏃‍♂️💨 Kamu berhasil kabur dari penjara!')
      } else {
        user.jailUntil += 5 * 60 * 1000
        return m.reply('❌ Gagal kabur!\nHukuman ditambah 5 menit.')
      }
    }
  }

  handler.help = ['penjara @tag', 'penjara kabur', 'penjara statuspenjara']
  handler.tags = ['rpg']
  handler.command = ['penjara', 'kabur', 'statuspenjara']
  handler.group = true
  handler.rpg = true


  function clockString(ms) {
    let m = Math.floor(ms / 60000) % 60
    let s = Math.floor(ms / 1000) % 60
    return `${m} menit ${s} detik`
  }

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/penjara", feature)

let handler = (m, ctx) => rbRun("rpg/penjara", m, ctx)

handler.command = ['penjara', 'kabur', 'statuspenjara']
handler.help = ['penjara @tag', 'penjara kabur', 'penjara statuspenjara']
handler.tags = ['rpg']
handler.group = true

export default handler
