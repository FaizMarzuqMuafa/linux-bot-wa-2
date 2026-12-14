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

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'buyenergi',
      alias: [],
      category: 'user',
      description: 'Beli energi dengan koin (1 energi = 100 koin)',
      usage: '.buyenergi <jumlah>',
      example: '.buyenergi 10',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }

  const PRICE_PER_ENERGI = 100

  function formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }

  async function handler(m, { sock }) {
      const db = getDatabase()
      const amount = parseInt(m.args[0]) || 0

      if (amount <= 0) {
          const user = db.getUser(m.sender) || db.setUser(m.sender)

          return m.reply(
              `🛒 *ʙᴜʏ ᴇɴᴇʀɢɪ*\n\n` +
              `╭┈┈⬡「 💰 *ɪɴꜰᴏ* 」\n` +
              `┃ 💵 ʜᴀʀɢᴀ: *${PRICE_PER_ENERGI}* koin/energi\n` +
              `┃ 💰 ᴋᴏɪɴ ᴋᴀᴍᴜ: *${formatNumber(user.koin || 0)}*\n` +
              `╰┈┈⬡\n\n` +
              `> Gunakan: \`.buyenergi <jumlah>\`\n\n` +
              `\`Contoh: ${m.prefix}buyenergi 10\``
          )
      }

      const totalPrice = amount * PRICE_PER_ENERGI
      const user = db.getUser(m.sender) || db.setUser(m.sender)

      if ((user.koin || 0) < totalPrice) {
          return m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Koin tidak cukup!\n` +
              `> Butuh: *${formatNumber(totalPrice)}*\n` +
              `> Kamu punya: *${formatNumber(user.koin || 0)}*`
          )
      }

      db.updateKoin(m.sender, -totalPrice)

      if (user.energi === -1) {
          m.react('✅')
          return m.reply(
              `✅ *ᴘᴇᴍʙᴇʟɪᴀɴ ʙᴇʀʜᴀsɪʟ*\n\n` +
              `> Tapi kamu sudah punya unlimited energi!\n` +
              `> Koin dikembalikan.`
          )
      }

      const newEnergi = db.updateEnergi(m.sender, amount)
      const newKoin = db.getUser(m.sender).koin

      m.react('✅')

      await m.reply(
          `✅ *ᴘᴇᴍʙᴇʟɪᴀɴ ʙᴇʀʜᴀsɪʟ*\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
          `┃ ⚡ ᴇɴᴇʀɢɪ: *+${formatNumber(amount)}*\n` +
          `┃ 💵 ʜᴀʀɢᴀ: *-${formatNumber(totalPrice)}* koin\n` +
          `╰┈┈⬡\n\n` +
          `╭┈┈⬡「 💰 *sᴀʟᴅᴏ* 」\n` +
          `┃ ⚡ ᴇɴᴇʀɢɪ: *${formatNumber(newEnergi)}*\n` +
          `┃ 💰 ᴋᴏɪɴ: *${formatNumber(newKoin)}*\n` +
          `╰┈┈⬡`
      )
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/buyenergi", feature)

let handler = (m, ctx) => rbRun("user/buyenergi", m, ctx)

handler.command = ['buyenergi']
handler.help = ['.buyenergi <jumlah>']
handler.tags = ['user']
handler.description = 'Beli energi dengan koin (1 energi = 100 koin)'
handler.example = '.buyenergi 10'

export default handler
