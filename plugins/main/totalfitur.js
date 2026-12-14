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
import { expandPlugins, menuCmds } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const FENCE = String.fromCharCode(96).repeat(3)

  const categoryOf = (h) => {
      const tag = Array.isArray(h.tags) ? h.tags[0] : h.tags
      if (tag) return String(tag).toLowerCase()
      return h.owner ? 'owner' : 'main'
  }

  function countFeatures() {
      const cats = new Map()
      let fitur = 0
      let command = 0

      for (const h of expandPlugins()) {
          if (!h) continue
          if (!h.command) continue
          if (h.command instanceof RegExp) continue
          if (h.disabled) continue

          const cmds = menuCmds(h)
          if (!cmds.length) continue

          const cat = categoryOf(h)
          let entry = cats.get(cat)
          if (!entry) {
              entry = { fitur: 0, command: 0 }
              cats.set(cat, entry)
          }
          entry.fitur++
          entry.command += cmds.length

          fitur++
          command += cmds.length
      }

      const list = [...cats.entries()].sort((a, b) => {
          const diff = b[1].command - a[1].command
          return diff !== 0 ? diff : a[0].localeCompare(b[0])
      })
      return { fitur, command, list }
  }

  let handler = async (m, { reply }) => {
      const { fitur, command, list } = countFeatures()
      const nf = (n) => n.toLocaleString('id-ID')
      const width = Math.max(...list.map(([c]) => c.length), 4)
      const botName = global.namebot ? String(global.namebot) : 'BOT'

      const rows = list.map(([cat, v]) => '• ' + cat.padEnd(width) + ' : ' + nf(v.command) + ' command')

      return reply(
          '📊 *TOTAL FITUR ' + botName.toUpperCase() + '*\n\n' +
          'Total fitur   : *' + nf(command) + '*\n' +
          'Kategori      : *' + nf(list.length) + '*\n\n' +
          '*Per kategori*\n' +
          FENCE + '\n' + rows.join('\n') + '\n' + FENCE
      )
  }

  handler.command = ['totalfitur']
  handler.help = ['totalfitur']
  handler.tags = ['main']

  handler.native = true
  return handler
}

rbRegister("main/totalfitur", feature)

let handler = (m, ctx) => rbRun("main/totalfitur", m, ctx)

handler.command = ['totalfitur']
handler.help = ['totalfitur']
handler.tags = ['main']

export default handler
