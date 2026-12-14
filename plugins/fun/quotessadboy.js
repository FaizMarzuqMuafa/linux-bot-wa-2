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
  const URL_SADBOY = 'https://raw.githubusercontent.com/zxrow/Asupan/refs/heads/main/gabut/sadboy1.json'

  let cache = []
  let lastFetch = 0
  const TTL = 5 * 60 * 1000

  async function getSadboy() {
    const now = Date.now()
    if (cache.length && now - lastFetch < TTL) return cache
    try {
      const res = await fetch(URL_SADBOY)
      const json = await res.json()
      if (!Array.isArray(json)) return []
      cache = json
      lastFetch = now
      return cache
    } catch {
      return []
    }
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)]
  }

  let handler = async (m, { conn, sock }) => {
    const client = conn || sock
    const list = await getSadboy()
    if (!list.length) return m.reply('Quote sadboy lagi kosong 😔')
    const quote = pickRandom(list)

    const caption = `乂  *S A D B O Y  Q U O T E S*\n\n"${quote}"`

    await client.sendMessage(
        m.chat,
        { image: fs.readFileSync(THUMB_FILE), caption },
      { quoted: global.fmeta || m }
    )
  }

  handler.help = ['sadboy']
  handler.tags = ['quotes']
  handler.command = ['sadboy']
  handler.limit = false
  handler.register = true



  let cachedThumb = null


  handler.native = true
  return handler
}

rbRegister("fun/quotessadboy", feature)

let handler = (m, ctx) => rbRun("fun/quotessadboy", m, ctx)

handler.command = ['sadboy']
handler.help = ['sadboy']
handler.tags = ['quotes']
handler.limit = false
handler.register = true

export default handler
