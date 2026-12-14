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
  let handler = async (m, { conn, args }) => {
    let user = global.db.data.users[m.sender]
    let e = global.rpg.emoticon

    let item = (args[0] || '').toLowerCase()
    let jumlah = Math.max(1, parseInt(args[1]) || 1)

    let shop = {
      potion: 5000,
      sword: 15000,
      pickaxe: 10000,
      fishingrod: 12000,
      armor: 20000,
      bait: 1000,
      fertilizer: 2500,
      limit: 25000,

      common: 10000,
      uncommon: 25000,
      mythic: 75000,
      legendary: 200000
    }

    if (!(item in shop))
      return conn.sendMessage(m.chat, {
        text: `
*${(global.namebot || 'BOT').toUpperCase()} RPG SHOP* ❀

${e('potion')} Potion : 5000
${e('sword')} Sword : 15000
${e('pickaxe')} Pickaxe : 10000
${e('fishingrod')} Fishing Rod : 12000
${e('armor')} Armor : 20000

🪱 Bait : 1000
🌱 Fertilizer : 2500
🎫 Limit : 25000

📦 Common : 10000
📦 Uncommon : 25000
🎁 Mythic : 75000
🗃️ Legendary : 200000

Gunakan:
.buy nama_item jumlah

Contoh:
.buy potion 2
.buy common 5
.buy mythic 1
`.trim()
      }, { quoted: m })

    const ev = global.economyHooks?.eventshop
    let diskon = ev?.diskonItem?.(item) || 0
    let total = (ev?.hargaDiskon ? ev.hargaDiskon(shop[item], item) : shop[item]) * jumlah

    if (user.money < total)
      return m.reply(`${e('money')} Money kamu tidak cukup!`)

    user.money -= total

    switch (item) {
      case 'limit':
        user.limit = (user.limit || 0) + jumlah
        break

      case 'common':
      case 'uncommon':
      case 'mythic':
      case 'legendary':
        user[item] = (user[item] || 0) + jumlah
        break

      default:
        user[item] = (user[item] || 0) + jumlah
    }

    await conn.sendMessage(m.chat, {
      text: `
❀ *PEMBELIAN BERHASIL* ❀

📦 Item : ${item}
🔢 Jumlah : ${jumlah}
💰 Total : ${total}${diskon ? `\n🏷️ Diskon event : ${diskon}%` : ''}

${e('money')} Sisa Money : ${user.money}
`.trim()
    }, { quoted: m })
  }

  handler.help = ['rpg-buy']
  handler.tags = ['rpg']
  handler.command = ['rpg-buy']
  handler.group = true

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-buy", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-buy", m, ctx)

handler.command = ['rpg-buy']
handler.help = ['rpg-buy']
handler.tags = ['rpg']
handler.group = true

export default handler
