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
      name: 'clanpromote',
      alias: [],
      category: 'clan',
      description: 'Naikkan jabatan member (Co-Leader/Elder)',
      usage: '.clanpromote @user <coleader|elder>',
      example: '.clanpromote @user coleader',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }

  async function handler(m, { mention }) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const args = m.text?.trim().split(/\s+/)

      let target = mention?.[0] || (args[0] ? (args[0].includes('@') ? args[0] : null) : null)
      let role = args?.find(a => ['coleader', 'elder'].includes(a.toLowerCase()))

      if (!target || !role) {
          return m.reply(`⭐ *ᴄʟᴀɴ ᴘʀᴏᴍᴏᴛᴇ*\n\n> Promote member ke Co-Leader atau Elder\n\n> Contoh:\n> .clanpromote @user coleader\n> .clanpromote @user elder`)
      }

      target = target.replace('@', '').replace(/[^0-9]/g, '') + '@s.whatsapp.net'

      if (!user.clanId) {
          return m.reply(`❌ Kamu belum punya clan!`)
      }

      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan tidak ditemukan!`)
      }

      if (clan.leader !== m.sender) {
          return m.reply(`❌ Hanya *leader* clan yang bisa promote member!`)
      }

      if (!clan.members.includes(target)) {
          return m.reply(`❌ Target bukan member clan kamu!`)
      }

      if (target === m.sender) {
          return m.reply(`❌ Tidak bisa promote diri sendiri!`)
      }

      if (!clan.roles) clan.roles = {}

      clan.roles[target] = role
      await db.save()

      let txt = `⭐ *ᴄʟᴀɴ ᴘʀᴏᴍᴏᴛᴇ!*\n\n`
      txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
      txt += `┃ 📛 Clan: *${clan.name}*\n`
      txt += `┃ 👤 Member: @${target.split('@')[0]}\n`
      txt += `┃ 🆙 Jabatan baru: *${role === 'coleader' ? 'Co-Leader' : 'Elder'}*\n`
      txt += `┃ 👑 Dipromote oleh: @${m.sender.split('@')[0]}\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡`

      await m.reply(txt, { mentions: [target, m.sender] })
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'clan' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("clan/clanpromote", feature)

let handler = (m, ctx) => rbRun("clan/clanpromote", m, ctx)

handler.command = ['clanpromote']
handler.help = ['.clanpromote @user <coleader|elder>']
handler.tags = ['clan']
handler.description = 'Naikkan jabatan member (Co-Leader/Elder)'
handler.example = '.clanpromote @user coleader'
handler.group = true

export default handler
