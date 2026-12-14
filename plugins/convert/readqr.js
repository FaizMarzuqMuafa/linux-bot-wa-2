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
import { handleApiTool } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const spec = {
      name: 'readqr', title: 'Baca QR Code', path: 'tools/readqr', kind: 'text', image: ['url'], fields: [] }

  let handler = (m, ctx) => handleApiTool(spec, m, ctx)

  handler.command = ['readqr']
  handler.help = ['readqr']
  handler.tags = ['convert']

  handler.native = true
  return handler
}

rbRegister("convert/readqr", feature)

let handler = (m, ctx) => rbRun("convert/readqr", m, ctx)

handler.command = ['readqr']
handler.help = ['readqr']
handler.tags = ['convert']

export default handler
