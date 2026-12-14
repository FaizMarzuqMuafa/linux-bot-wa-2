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
  const DATA = JSON.parse(readFileSync(new URL('./data/pubgm/senjata.json', import.meta.url), 'utf8'))

  const _plugin = (() => {
  const handler = async (m, { text, usedPrefix, command }) => {
      const q = String(text || '').trim().toLowerCase()
      const names = (list) => list.map(d => d.nama).join(', ')
      const find = (list) => {
          const exact = list.filter(d => d.nama.toLowerCase() === q || (d.alias || []).includes(q))
          return exact.length ? exact : list.filter(d => d.nama.toLowerCase().includes(q))
      }
      const tipe = [...new Set(DATA.map(d => d.tipe))]
      const byTipe = () => tipe.map(t => `*${t}*: ${DATA.filter(d => d.tipe === t).map(d => d.nama).join(', ')}`).join('\n\n')
      if (!q) return m.reply(`*Senjata PUBG Mobile*\n\nContoh: *${usedPrefix}${command} m416*\nAtau kategori: *${usedPrefix}${command} ar*\n\n${byTipe()}`)
      const kat = tipe.find(t => t.toLowerCase() === q || (q === 'sr' && t === 'Sniper') || (q === 'sniper rifle' && t === 'Sniper'))
      if (kat) return m.reply(`*${kat} PUBG Mobile*\n\n${DATA.filter(d => d.tipe === kat).map(d => '• ' + d.nama).join('\n')}\n\n${DATA.find(d => d.tipe === kat).info}`)
      const hits = find(DATA)
      if (!hits.length) return m.reply(`*Senjata* "${text}" tidak ditemukan.\n\n${byTipe()}`)
      if (hits.length > 1) return m.reply(`Ada beberapa hasil, pilih salah satu:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
      const d = hits[0]
      return m.reply(`*${d.nama}*\n\n• Kategori: ${d.tipe}${d.amunisi ? `\n• Amunisi: ${d.amunisi}` : ''}\n\n${d.info}`)
  }
  handler.help = ['pubgm-senjata <nama|kategori>']
  handler.tags = ['wiki']
  handler.command = ['pubgm-senjata']
  handler.register = true
  handler.limit = true
  return wrapClassic(handler)
  })()

  _plugin.tags = ['wiki']


  const rbPlugin = oneCommand(_plugin, 'pubgm-senjata')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/pubgm-senjata", feature)

let handler = (m, ctx) => rbRun("wiki/pubgm-senjata", m, ctx)

handler.command = ['pubgm-senjata']
handler.help = ['pubgm-senjata']
handler.tags = ['wiki']

export default handler
