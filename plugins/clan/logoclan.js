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
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const feature = async ({ rbG, rbLib }) => {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = fileURLToPath(new URL(".", import.meta.url));
  const require = createRequire(import.meta.url);
  const fs = require('fs')
  const path = require('path')

  const pluginConfig = {
      name: 'logoclan',
      alias: [],
      category: 'clan',
      description: 'Set logo clan (reply gambar)',
      usage: '.logoclan (reply gambar)',
      example: '.logoclan',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 20,
      energi: 0,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const db = getDatabase()
      const user = db.getUser(m.sender)

      if (!user.clanId) {
          return m.reply(`❌ Kamu belum punya clan!\n> Buat clan dengan *.clancreate*`)
      }

      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan tidak ditemukan!`)
      }

      if (clan.leader !== m.sender) {
          return m.reply(`❌ Hanya *leader* clan yang bisa set logo!`)
      }

      if (!m.quoted || !m.quoted.message?.imageMessage) {
          return m.reply(`🖼️ *ᴄʟᴀɴ ʟᴏɢᴏ*\n\n> Reply gambar yang ingin dijadikan logo clan!\n\n> Contoh: reply gambar lalu ketik .clanlogo`)
      }

      await m.reply('⏳ *Mengupload logo clan...*')

      const media = await m.quoted.download()
      const logoDir = path.join(process.cwd(), 'database', 'media', 'clan_logo')

      if (!fs.existsSync(logoDir)) {
          fs.mkdirSync(logoDir, { recursive: true })
      }

      const logoPath = path.join(logoDir, `${clan.id}.jpg`)
      fs.writeFileSync(logoPath, media)

      if (!clan.logo) clan.logo = {}
      clan.logo.url = logoPath
      clan.logo.updatedAt = new Date().toISOString()
      await db.save()

      let txt = `🖼️ *ᴄʟᴀɴ ʟᴏɢᴏ ᴜᴘᴅᴀᴛᴇᴅ!*\n\n`
      txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
      txt += `┃ 📛 Clan: *${clan.name}*\n`
      txt += `┃ 🖼️ Logo baru berhasil disimpan!\n`
      txt += `┃ 👑 Leader: @${m.sender.split('@')[0]}\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡`

      await m.reply(txt, { mentions: [m.sender] })
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'clan' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("clan/logoclan", feature)

let handler = (m, ctx) => rbRun("clan/logoclan", m, ctx)

handler.command = ['logoclan']
handler.help = ['.logoclan (reply gambar)']
handler.tags = ['clan']
handler.description = 'Set logo clan (reply gambar)'
handler.example = '.logoclan'

export default handler
