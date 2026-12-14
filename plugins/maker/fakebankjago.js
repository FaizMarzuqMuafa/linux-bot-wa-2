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

import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import fs from 'fs'
import path from 'path'
import { te } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const FontLibrary = { use: (name, file) => { try { if (fs.existsSync(file)) GlobalFonts.registerFromPath(file, name) } catch {} } }
  async function ensureFile(url, file) {
    const dir = path.dirname(file)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    if (!fs.existsSync(file)) {
      const res = await fetch(url)
      const buf = Buffer.from(await res.arrayBuffer())
      fs.writeFileSync(file, buf)
    }
  }

  async function generateImage(saldo, greet) {
    const bgUrl = "https://raw.githubusercontent.com/uploader762/dat2/main/uploads/52e39f-1773064858080.jpg"
    const fontUrl = "https://raw.githubusercontent.com/uploader762/dat2/main/uploads/49bbd8-1773045557233.otf"
    const font2Url = "https://raw.githubusercontent.com/uploader762/dat1/main/uploads/203827-1773063086445.ttf"

    const font1 = "./database/tmp/fonts/ceraroundpro-medium.otf"
    const font2 = "./database/tmp/fonts/Roboto_Medium.ttf"

    await ensureFile(fontUrl, font1)
    await ensureFile(font2Url, font2)

    FontLibrary.use("CustomFont", font1)
    FontLibrary.use("GreetingFont", font2)

    const bgRes = await fetch(bgUrl)
    const bg = await loadImage(Buffer.from(await bgRes.arrayBuffer()))

    const canvas = createCanvas(bg.width, bg.height)
    const ctx = canvas.getContext("2d")

    ctx.drawImage(bg, 0, 0, bg.width, bg.height)

    const numberText = saldo
    const baseX = 2470
    const baseY = 894

    ctx.font = "125px CustomFont"
    ctx.fillStyle = "black"

    const numberWidth = ctx.measureText(numberText).width
    const numberX = baseX - numberWidth

    ctx.fillText(numberText, numberX, baseY)

    const rpText = "Rp"
    const rpWidth = ctx.measureText(rpText).width
    const rpX = numberX - rpWidth - 4

    ctx.fillText(rpText, rpX, baseY)

    ctx.font = "93px GreetingFont"
    ctx.fillStyle = "gray"

    ctx.fillText(greet, 98, 86)

    return canvas.toBuffer('image/png')
  }
  const pluginConfig = {
      name: 'fakebankjago',
      alias: ['fakebankjago'],
      category: 'maker',
      description: 'Membuat gambar chat iPhone style',
      usage: '.fakebankjago <text>',
      example: '.fakebankjago Hai cantik',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const [nama,nominal] = m.text?.split(',')
      if (!nama || !nominal) {
          return m.reply(`*FAKE BANK*\n\n> Masukkan teks untuk chat\n\n\`Contoh: ${m.prefix}fakebank Kaguya,10000\``)
      }
      if(isNaN(nominal)) return m.reply(`*HARAP MASUKKAN ANGKA*`)
      m.react('🕕')
      
      try {
          const saldo = Number(nominal.replace(/[^0-9]/g, '')).toLocaleString('id-ID')
          const hour = new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false })
          const h = Number(hour)
          let waktu = 'Malam'
          if (h >= 4 && h < 11) waktu = 'Pagi'
          else if (h >= 11 && h < 15) waktu = 'Siang'
          else if (h >= 15 && h < 18) waktu = 'Sore'
          const fake = await generateImage(saldo, `Selamat ${waktu}, ${nama}`)
          await sock.sendMedia(m.chat, fake, null, m, {
              type: 'image',
          })
          m.react('✅')
          
      } catch (error) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/fakebankjago", feature)

let handler = (m, ctx) => rbRun("maker/fakebankjago", m, ctx)

handler.command = ['fakebankjago', 'fakebankjago']
handler.help = ['.fakebankjago <text>']
handler.tags = ['maker']
handler.description = 'Membuat gambar chat iPhone style'
handler.example = '.fakebankjago Hai cantik'
handler.limit = true

export default handler
