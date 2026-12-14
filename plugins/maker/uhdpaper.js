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
import { wrapPlugin } from '../../lib/core/plugin-engine.js'


import axios from 'axios'
import * as cheerio from 'cheerio'

const feature = async ({ rbG, rbLib }) => {
  const FEATURE_CREDIT = "Fitur By: Kaguya MD";

  async function UhdpaperSearch(query) {
    try {
      const response = await axios.get(`https://www.uhdpaper.com/search?q=${encodeURIComponent(query)}&by-date=true&i=0`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
        }
      })
      const html = response.data
      const $ = cheerio.load(html)
      const results = []

      $('article.post-outer-container').each((_, element) => {
        const title = $(element).find('.snippet-title h2').text().trim()
        const imageUrl = $(element).find('.snippet-title img').attr('src')
        const resolution = $(element).find('.wp_box b').text().trim()
        const link = $(element).find('a').attr('href')

        if (title && imageUrl && resolution && link) {
          results.push({ title, imageUrl, resolution, link })
        }
      })

      return results
    } catch (error) {
      console.error('Error scraping UHDPaper:', error.message)
      return []
    }
  }

  const pluginConfig = {
    name: "uhdpaper",
    alias: [],
    category: "image",
    description: "Imported plugin",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };

  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) throw `Contoh:\n${usedPrefix + command} naruto`

    let results = await UhdpaperSearch(text)
    if (results.length === 0) throw 'Wallpaper tidak ditemukan!'

    let list = results.map((v, i) => `*${i + 1}. ${v.title}*\n📏 *Resolusi:* ${v.resolution}\n🔗 ${v.link}`).join`\n\n`

    await conn.sendMessage(m.chat, { text: `*Hasil Pencarian UHDPaper: ${text}*\n\n${list}` }, { quoted: m })
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/uhdpaper", feature)

let handler = (m, ctx) => rbRun("maker/uhdpaper", m, ctx)

handler.command = ['uhdpaper']
handler.help = ['uhdpaper']
handler.tags = ['maker']
handler.description = 'Imported plugin'
handler.example = ''
handler.limit = true

export default handler
