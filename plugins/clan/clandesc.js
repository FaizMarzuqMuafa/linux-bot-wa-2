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
import { getDatabase } from '../../lib/features/games/rpg/rpg-system.js';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'clandesc',
      alias: [],
      category: 'clan',
      description: 'Edit deskripsi clan',
      usage: '.clandesc <deskripsi>',
      example: '.clandesc Clan pejuang sejati',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 0,
      isEnabled: true
  }

  const MAX_DESC = 100

  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const description = m.text?.trim()

      if (!description) {
          return m.reply(`📝 *ᴄʟᴀɴ ᴅᴇꜱᴄʀɪᴘᴛɪᴏɴ*\n\n> Masukkan deskripsi clan baru!\n> Maksimal ${MAX_DESC} karakter\n\n> Contoh: .clandesc Clan pejuang sejati`)
      }

      if (description.length > MAX_DESC) {
          return m.reply(`❌ Deskripsi maksimal ${MAX_DESC} karakter!`)
      }

      if (!user.clanId) {
          return m.reply(`❌ Kamu belum punya clan!\n> Buat clan dengan *.clancreate*`)
      }

      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan tidak ditemukan!`)
      }

      if (clan.leader !== m.sender) {
          return m.reply(`❌ Hanya *leader* clan yang bisa edit deskripsi!`)
      }

      clan.description = description
      await db.save()

      let txt = `📝 *ᴄʟᴀɴ ᴅᴇꜱᴄʀɪᴘᴛɪᴏɴ ᴜᴘᴅᴀᴛᴇᴅ!*\n\n`
      txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
      txt += `┃ 📛 Nama clan: *${clan.name}*\n`
      txt += `┃ 📝 Deskripsi baru:\n`
      txt += `┃ *${description}*\n`
      txt += `┃ 👑 Leader: @${m.sender.split('@')[0]}\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡`

      await m.reply(txt, { mentions: [m.sender] })
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'clan' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("clan/clandesc", feature)

let handler = (m, ctx) => rbRun("clan/clandesc", m, ctx)

handler.command = ['clandesc']
handler.help = ['.clandesc <deskripsi>']
handler.tags = ['clan']
handler.description = 'Edit deskripsi clan'
handler.example = '.clandesc Clan pejuang sejati'

export default handler
