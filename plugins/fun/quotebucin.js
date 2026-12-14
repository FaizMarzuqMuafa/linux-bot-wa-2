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
import fs from 'fs'
import path from 'path'

const feature = async ({ rbG, rbLib }) => {
  const THUMB_FILE = path.join(process.cwd(), 'media', 'thumbnail.jpg')

  let handler = async (m, { conn, sock }) => {
    const client = conn || sock
    await m.react?.('✨').catch(() => {})

    let url = `${global.APIs?.faa || 'https://api-faa.my.id'}/faa/quote-bucin`
    let res = await fetch(url)
    let json = await res.json()

    if (!json?.status || !json?.quote) return

    const caption = `乂  *Q U O T E S  B U C I N*\n\n"${json.quote.trim()}"`

    await client.sendMessage(
        m.chat,
        { image: fs.readFileSync(THUMB_FILE), caption },
      { quoted: global.fmeta || m }
    )
  }

  handler.help = ['quotebucin']
  handler.tags = ['quotes']
  handler.command = ['quotebucin']
  handler.limit = true
  handler.register = true



  let cachedThumb = null


  handler.native = true
  return handler
}

rbRegister("fun/quotebucin", feature)

let handler = (m, ctx) => rbRun("fun/quotebucin", m, ctx)

handler.command = ['quotebucin']
handler.help = ['quotebucin']
handler.tags = ['quotes']
handler.limit = true
handler.register = true

export default handler
