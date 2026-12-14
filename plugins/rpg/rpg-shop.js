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
  let handler = async (m, { conn }) => {
    let e = global.rpg.emoticon
    let text = `
*${(global.namebot || 'BOT').toUpperCase()} RPG SHOP* ❀

━━━━━━━━━━━━━━
🛒 *ITEM SHOP*

${e('potion')} Potion : 5000
${e('sword')} Sword : 15000
${e('pickaxe')} Pickaxe : 10000
${e('fishingrod')} Fishing Rod : 12000
${e('armor')} Armor : 20000

🪱 Bait : 1000
🌱 Fertilizer : 2500

━━━━━━━━━━━━━━
🎁 *CRATE SHOP*

📦 Common Crate : 10000
📦 Uncommon Crate : 25000
🎁 Mythic Crate : 75000
🗃️ Legendary Crate : 200000

━━━━━━━━━━━━━━
📌 *Cara Membeli*

.buy nama_item jumlah

Contoh:
.buy potion
.buy potion 5
.buy sword
.buy common 3
.buy mythic 2

━━━━━━━━━━━━━━
💡 *Daftar Nama Item*

• potion
• sword
• pickaxe
• fishingrod
• armor
• bait
• fertilizer
• common
• uncommon
• mythic
• legendary

━━━━━━━━━━━━━━
✦ ${global.namebot || 'Bot'} RPG System
`.trim()

    let promo = global.economyHooks?.eventshop?.activeEvents?.() || []
    if (promo.length) text += '\n\n🎉 *EVENT AKTIF*\n' + promo.map(ev => `• ${ev.nama}${ev.diskon ? ` — diskon ${ev.diskon}%` : ''}${ev.barang ? ' (+ barang spesial)' : ''}`).join('\n') + '\nLihat: .eventshop'

    await conn.sendMessage(m.chat, {
      text
    }, { quoted: m })
  }

  handler.help = ['rpg-shop']
  handler.tags = ['rpg']
  handler.command = ['rpg-shop']
  handler.group = true

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-shop", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-shop", m, ctx)

handler.command = ['rpg-shop']
handler.help = ['rpg-shop']
handler.tags = ['rpg']
handler.group = true

export default handler
