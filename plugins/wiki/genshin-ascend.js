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
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmdGensAscend = rpgCmd(["genshin-ascend"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
              if (!text) return reply(`*Material Ascension Genshin*\n\nContoh: *${kaguya} keqing*\nBisa untuk nama karakter atau senjata.`)
              let data = null
              let jenis = 'Karakter'
              try { data = genshindb.characters(text) } catch {}
              if (!data) {
                  try { data = genshindb.weapons(text); jenis = 'Senjata' } catch {}
              }
              if (!data) return reply(`"${text}" tidak ditemukan sebagai karakter maupun senjata.`)
              const costs = data.costs
              if (!costs || typeof costs !== 'object') return reply(`Data material ascension untuk *${data.name}* tidak tersedia.`)
              const urut = ['ascend1', 'ascend2', 'ascend3', 'ascend4', 'ascend5', 'ascend6']
              const total = new Map()
              const baris = []
              urut.forEach((k, i) => {
                  const list = Array.isArray(costs[k]) ? costs[k] : []
                  if (!list.length) return
                  baris.push(`*Ascension ${i + 1}*\n` + list.map(c => `• ${c.count}x ${c.name}`).join('\n'))
                  for (const c of list) total.set(c.name, (total.get(c.name) || 0) + Number(c.count || 0))
              })
              if (!baris.length) return reply(`Data material ascension untuk *${data.name}* tidak tersedia.`)
              const ringkas = [...total.entries()].map(([n, c]) => `• ${c.toLocaleString('id-ID')}x ${n}`).join('\n')
              return reply(`*${data.name}* (${jenis})\n\n${baris.join('\n\n')}\n\n*Total semua ascension*\n${ringkas}`.slice(0, 3500))
              }
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensAscend, 'genshin-ascend')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-ascend", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-ascend", m, ctx)

handler.command = ['genshin-ascend']
handler.help = ['genshin-ascend']
handler.tags = ['wiki']

export default handler
