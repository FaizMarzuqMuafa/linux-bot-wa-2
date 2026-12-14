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
      name: 'ocr', title: 'OCR (Gambar ke Teks)', path: 'tools/ocr', kind: 'text', image: ['url'], fields: [] }

  let handler = (m, ctx) => handleApiTool(spec, m, ctx)

  handler.command = ['ocr']
  handler.help = ['ocr']
  handler.tags = ['convert']

  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("convert/ocr", feature)

let handler = (m, ctx) => rbRun("convert/ocr", m, ctx)

handler.command = ['ocr']
handler.help = ['ocr']
handler.tags = ['convert']
handler.limit = true

export default handler
