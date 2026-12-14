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
import { rpgPlugin } from '../../lib/features/games/rpg/rpg-system.js'
import { getDatabase } from '../../lib/features/games/rpg/rpg-system.js'
import config from '../../lib/features/games/rpg/rpg-system.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'birthdaylist',
      alias: [],
      category: 'user',
      description: 'Lihat daftar ulang tahun member',
      usage: '.birthdaylist',
      example: '.birthdaylist',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const db = getDatabase()
      const groupMeta = m.groupMetadata
      const participants = groupMeta.participants.map(p => p.id)

      const birthdays = []
      const now = new Date()
      const currentMonth = now.getMonth() + 1
      const currentDay = now.getDate()

      for (const jid of participants) {
          const user = db.getUser(jid)
          if (user?.birthday) {
              const [day, month] = user.birthday.split('-').map(Number)
              birthdays.push({
                  jid,
                  day,
                  month,
                  name: user.name || jid.split('@')[0]
              })
          }
      }

      if (birthdays.length === 0) {
          return m.reply(
              `❌ *ᴛɪᴅᴀᴋ ᴀᴅᴀ ᴅᴀᴛᴀ*\n\n` +
              `> Belum ada member yang set birthday\n\n` +
              `> Gunakan: .setbirthday DD-MM`
          )
      }

      birthdays.sort((a, b) => {
          const aNext = a.month > currentMonth || (a.month === currentMonth && a.day >= currentDay)
          const bNext = b.month > currentMonth || (b.month === currentMonth && b.day >= currentDay)

          if (aNext && !bNext) return -1
          if (!aNext && bNext) return 1

          if (a.month !== b.month) return a.month - b.month
          return a.day - b.day
      })

      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

      let text = `╭━━━━━━━━━━━━━━━━━╮\n`
      text += `┃  🎂 *ᴅᴀғᴛᴀʀ ᴜʟᴛᴀʜ*\n`
      text += `╰━━━━━━━━━━━━━━━━━╯\n\n`
      text += `╭┈┈⬡「 📋 *${birthdays.length} ᴍᴇᴍʙᴇʀ* 」\n`

      const mentions = []

      for (const b of birthdays.slice(0, 15)) {
          const isToday = b.day === currentDay && b.month === currentMonth
          const emoji = isToday ? '🎉' : '🎂'
          text += `┃ ${emoji} ${b.day} ${months[b.month - 1]} - @${b.jid.split('@')[0]}${isToday ? ' *HARI INI!*' : ''}\n`
          mentions.push(b.jid)
      }

      if (birthdays.length > 15) {
          text += `┃ ... dan ${birthdays.length - 15} lainnya\n`
      }

      text += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      text += `> Set birthday: .setbirthday DD-MM`

      await m.reply(text, { mentions })
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/birthdaylist", feature)

let handler = (m, ctx) => rbRun("user/birthdaylist", m, ctx)

handler.command = ['birthdaylist']
handler.help = ['.birthdaylist']
handler.tags = ['user']
handler.description = 'Lihat daftar ulang tahun member'
handler.example = '.birthdaylist'
handler.group = true

export default handler
