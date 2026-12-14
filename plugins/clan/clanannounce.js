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
      name: 'clanannounce',
      alias: [],
      category: 'clan',
      description: 'Kirim pengumuman ke semua member clan',
      usage: '.clanannounce <pesan>',
      example: '.clanannounce Besok ada event war!',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 30,
      energi: 0,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const message = m.text?.trim()

      if (!message) {
          return m.reply(`📢 *ᴄʟᴀɴ ᴀɴɴᴏᴜɴᴄᴇ*\n\n> Kirim pengumuman ke semua member clan\n\n> Contoh: .clanannounce Besok ada event war!`)
      }

      if (!user.clanId) {
          return m.reply(`❌ Kamu belum punya clan!`)
      }

      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan tidak ditemukan!`)
      }

      if (clan.leader !== m.sender && clan.roles?.[m.sender] !== 'coleader') {
          return m.reply(`❌ Hanya *Leader* atau *Co-Leader* yang bisa announce!`)
      }

      const userData = db.getUser(m.sender)
      const userName = userData?.name || m.pushName || m.sender.split('@')[0]

      let txt = `📢 *ᴄʟᴀɴ ᴀɴɴᴏᴜɴᴄᴇᴍᴇɴᴛ*\n\n`
      txt += `╭┈┈⬡「 🏰 *${clan.name}* 」\n`
      txt += `┃ 👑 Dari: *${userName}*\n`
      txt += `┃ 📝 Pesan:\n`
      txt += `┃ *${message}*\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      txt += `> Ketik .c untuk balas di clan chat`

      let successCount = 0
      for (const member of clan.members) {
          await sock.sendMessage(member, { text: txt }).catch(() => {})
          successCount++
      }

      await m.reply(`✅ Pengumuman terkirim ke *${successCount}* member clan!`)
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'clan' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("clan/clanannounce", feature)

let handler = (m, ctx) => rbRun("clan/clanannounce", m, ctx)

handler.command = ['clanannounce']
handler.help = ['.clanannounce <pesan>']
handler.tags = ['clan']
handler.description = 'Kirim pengumuman ke semua member clan'
handler.example = '.clanannounce Besok ada event war!'

export default handler
