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
import { rpgCmd, sharedMarket } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["market"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, saveRpg, prefix } = A
      initRpgUser(sender, pushname)
      const u = rpgDb[sender]
      const sm = sharedMarket()
      const mk = sm.list
      const arg = String(text || '').trim()
      const aksi = (arg.split(/\s+/)[0] || '').toLowerCase()
      const rest = arg.slice(aksi.length).trim()
      const who = (jid) => String(jid).split('@')[0]

      if (!aksi || aksi === 'list') {
          const rows = mk.slice(0, 15).map((e, i) => `${i + 1}. *${e.item}* — ${fmt(e.harga)} 💰 (penjual ${who(e.seller)})`)
          return reply(`🛒 *MARKETPLACE*\n\n${rows.length ? rows.join('\n') : 'Belum ada barang dijual.'}\n\nJual: *${prefix}market jual <item> <harga>*\nBeli: *${prefix}market beli <item>*\nTarik: *${prefix}market batal <item>*`)
      }

      if (aksi === 'jual') {
          const mt = rest.match(/^(.+?)\s+(\d+)$/)
          if (!mt) return reply(`Format: *${prefix}market jual <item> <harga>*`)
          const item = mt[1].trim()
          const harga = parseInt(mt[2], 10)
          if (!Number.isInteger(harga) || harga <= 0 || harga > 1e9) return reply('Harga tidak valid.')
          const idx = u.inv.findIndex(i => String(i).toLowerCase() === item.toLowerCase())
          if (idx === -1) return reply(`Kamu tidak punya *${item}* untuk dijual.`)
          const real = u.inv[idx]
          u.inv.splice(idx, 1)
          mk.push({ id: ++sm.seq, seller: sender, item: real, qty: 1, harga, at: Date.now() })
          saveRpg()
          return reply(`✅ Kamu menjual *${real}* seharga ${fmt(harga)} 💰`)
      }

      if (aksi === 'beli') {
          if (!rest) return reply(`Format: *${prefix}market beli <item>*`)
          const list = mk.filter(e => String(e.item).toLowerCase() === rest.toLowerCase() && e.seller !== sender).sort((a, b) => a.harga - b.harga)
          const entry = list[0]
          if (!entry) return reply(`Item *${rest}* tidak tersedia di market.`)
          if (u.coin < entry.harga) return reply(`💸 Koinmu tidak cukup. Butuh ${fmt(entry.harga)}.`)
          const seller = initRpgUser(entry.seller, 'Player')
          u.coin -= entry.harga
          seller.coin += entry.harga
          u.inv.push(entry.item)
          entry.qty = (Number(entry.qty) || 1) - 1
          if (entry.qty <= 0) mk.splice(mk.indexOf(entry), 1)
          saveRpg()
          return reply(`🛍️ Kamu membeli *${entry.item}* dari market seharga ${fmt(entry.harga)} 💰`)
      }

      if (aksi === 'batal') {
          const idx = mk.findIndex(e => e.seller === sender && String(e.item).toLowerCase() === rest.toLowerCase())
          if (idx === -1) return reply('Kamu tidak punya barang itu di market.')
          const [e] = mk.splice(idx, 1)
          for (let i = 0; i < (Number(e.qty) || 1); i++) u.inv.push(e.item)
          saveRpg()
          return reply(`↩️ *${e.item}* dikembalikan ke inventory.`)
      }

      return reply('Perintah market tidak valid.')
  }, { tags: 'rpg', desc: 'Jual/beli di pasar antar player' })


  const rbPlugin = oneCommand(cmd, 'market')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/market", feature)

let handler = (m, ctx) => rbRun("rpg/market", m, ctx)

handler.command = ['market']
handler.help = ['market']
handler.tags = ['rpg']
handler.description = 'Jual/beli di pasar antar player'

export default handler
