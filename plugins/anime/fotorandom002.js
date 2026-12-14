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
import fs from 'fs';
import path from 'path';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: 'fotorandom002',
    alias: [],
    category: 'anime',
    description: 'Kaguya random image 💗',
    usage: '.fotorandom',
    isEnabled: true,
    cooldown: 5
  }

  async function run(m, { sock }) {

  const folderPath = path.join(process.cwd(), 'lib', 'assets', 'foto-random')

  if (!fs.existsSync(folderPath)) {
      return m.reply('❌ Folder Kaguya belum ada, darling...')
  }

  const files = fs.readdirSync(folderPath)

  const images = files.filter(file =>
      file.endsWith('.jpg') ||
      file.endsWith('.jpeg') ||
      file.endsWith('.png') ||
      file.endsWith('.webp')
  )

  if (images.length === 0) {
      return m.reply('📂 Foto Kaguya masih kosong... aku jadi kesepian 😢')
  }

  const randomFile = images[Math.floor(Math.random() * images.length)]
  const filePath = path.join(folderPath, randomFile)

  const captions = [
  "Darling… kamu manggil aku? 😈",
  "Aku cuma punya kamu loh 💕",
  "Jangan liat yang lain ya… aku cemburu 😠",
  "Ara ara~ kamu suka aku ya? 😏",
  "Aku cantik hari ini kan? 💗",
  "Kamu gak bakal ninggalin aku kan...? 🥺",
  "Kalo kamu pergi… aku marah 😈🔥"
  ]

  const randomCaption = captions[Math.floor(Math.random() * captions.length)]

  await m.react('💗')

  await sock.sendMessage(m.chat, {
  image: fs.readFileSync(filePath),
  caption: `╭━━━〔 💗 FOTO RANDOM 💗 〕━━━⬣
┃
┃ ${randomCaption}
┃
┃ 📸 File : ${randomFile}
┃ 💞 Mode : Waifu Active
┃
╰━━━━━━━━━━━━━━━━━━⬣`
  }, { quoted: m })

  }

  const handler = wrapPlugin(pluginConfig, (m, ctx) => run(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))

  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("anime/fotorandom002", feature)

let handler = (m, ctx) => rbRun("anime/fotorandom002", m, ctx)

handler.command = ['fotorandom002']
handler.help = ['.fotorandom']
handler.tags = ['anime']
handler.description = 'Kaguya random image 💗'
handler.limit = true

export default handler
