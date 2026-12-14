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
  const DATA = JSON.parse(readFileSync(new URL('./data/freefire/map.json', import.meta.url), 'utf8'))

  const _plugin = (() => {
  const handler = async (m) => {
      let out = '*Map Free Fire*\n'
      for (const [mode, list] of Object.entries(DATA)) {
          out += `\n*${mode}*\n${list.map(x => `• *${x.nama}* — ${x.info}`).join('\n')}\n`
      }
      return m.reply(out.trim())
  }
  handler.help = ['freefire-map']
  handler.tags = ['wiki']
  handler.command = ['freefire-map']
  handler.register = true
  handler.limit = true
  return wrapClassic(handler)
  })()

  _plugin.tags = ['wiki']


  const rbPlugin = oneCommand(_plugin, 'freefire-map')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/freefire-map", feature)

let handler = (m, ctx) => rbRun("wiki/freefire-map", m, ctx)

handler.command = ['freefire-map']
handler.help = ['freefire-map']
handler.tags = ['wiki']

export default handler
