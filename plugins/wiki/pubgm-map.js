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
import { readFileSync } from 'fs'
import { wrapClassic, oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const DATA = JSON.parse(readFileSync(new URL('./data/pubgm/map.json', import.meta.url), 'utf8'))

  const _plugin = (() => {
  const handler = async (m, { text, usedPrefix, command }) => {
      const q = String(text || '').trim().toLowerCase()
      const names = (list) => list.map(d => d.nama).join(', ')
      const find = (list) => {
          const exact = list.filter(d => d.nama.toLowerCase() === q || (d.alias || []).includes(q))
          return exact.length ? exact : list.filter(d => d.nama.toLowerCase().includes(q))
      }
      if (!q) return m.reply(`*Map PUBG Mobile*\n\nContoh: *${usedPrefix}${command} erangel*\n\nTersedia:\n${names(DATA)}`)
      const hits = find(DATA)
      if (!hits.length) return m.reply(`*Map* "${text}" tidak ditemukan.\n\nTersedia:\n${names(DATA)}`)
      if (hits.length > 1) return m.reply(`Ada beberapa hasil, pilih salah satu:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
      const d = hits[0]
      return m.reply(`*${d.nama}*\n\n• Ukuran: ${d.ukuran}\n• Cocok untuk: ${d.mode}\n\n${d.info}`)
  }
  handler.help = ['pubgm-map <nama>']
  handler.tags = ['wiki']
  handler.command = ['pubgm-map']
  handler.register = true
  handler.limit = true
  return wrapClassic(handler)
  })()

  _plugin.tags = ['wiki']


  const rbPlugin = oneCommand(_plugin, 'pubgm-map')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/pubgm-map", feature)

let handler = (m, ctx) => rbRun("wiki/pubgm-map", m, ctx)

handler.command = ['pubgm-map']
handler.help = ['pubgm-map']
handler.tags = ['wiki']

export default handler
