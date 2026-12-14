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
  const DATA = JSON.parse(readFileSync(new URL('./data/bluearchive/role.json', import.meta.url), 'utf8'))

  const _plugin = (() => {
  const handler = async (m, { text, usedPrefix, command }) => {
      const q = String(text || '').trim().toLowerCase()
      const names = (list) => list.map(d => d.nama).join(', ')
      const find = (list) => {
          const exact = list.filter(d => d.nama.toLowerCase() === q || (d.alias || []).includes(q))
          return exact.length ? exact : list.filter(d => d.nama.toLowerCase().includes(q))
      }
      const all = [
          ...DATA.kelas.map(d => ({ ...d, jenis: 'Kelas' })),
          ...DATA.peran.map(d => ({ ...d, jenis: 'Peran' })),
          ...DATA.posisi.map(d => ({ ...d, jenis: 'Posisi' }))
      ]
      if (!q) {
          const line = (arr) => arr.map(d => `• *${d.nama}* — ${d.info}`).join('\n')
          return m.reply(`*Kelas, Peran & Posisi Blue Archive*\n\n*Kelas*\n${line(DATA.kelas)}\n\n*Peran*\n${line(DATA.peran)}\n\n*Posisi*\n${line(DATA.posisi)}\n\nContoh: *${usedPrefix}${command} tank*`)
      }
      const hits = find(all)
      if (!hits.length) return m.reply(`*Role* "${text}" tidak ditemukan.\n\nTersedia:\n${names(all)}`)
      if (hits.length > 1) return m.reply(`Ada beberapa hasil, pilih salah satu:\n${hits.map(d => '• ' + d.nama).join('\n')}`)
      const d = hits[0]
      return m.reply(`*${d.nama}* (${d.jenis})\n\n${d.info}`)
  }
  handler.help = ['bluearchive-role <nama>']
  handler.tags = ['wiki']
  handler.command = ['bluearchive-role']
  handler.register = true
  handler.limit = true
  return wrapClassic(handler)
  })()

  _plugin.tags = ['wiki']


  const rbPlugin = oneCommand(_plugin, 'bluearchive-role')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/bluearchive-role", feature)

let handler = (m, ctx) => rbRun("wiki/bluearchive-role", m, ctx)

handler.command = ['bluearchive-role']
handler.help = ['bluearchive-role']
handler.tags = ['wiki']

export default handler
