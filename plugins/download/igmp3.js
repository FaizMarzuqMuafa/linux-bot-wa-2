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
import axios from 'axios'
import fs from 'fs'
import path from 'path'
import { exec } from 'child_process'
import { wrapClassic, oneCommand } from '../../lib/core/plugin-engine.js'
import { igDownloadAuto } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const _igaudio = (() => {
  const run = (cmd) => new Promise((resolve, reject) => exec(cmd, (err, _o, stderr) => err ? reject(new Error(stderr || err.message)) : resolve()))

  let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `🎵 *INSTAGRAM AUDIO*\n\nAmbil audio MP3 dari reel Instagram.\n\n*COMMAND:*\n- \`${usedPrefix}igaudio\` — Audio dari reel.\n- \`${usedPrefix}igmp3\` — Alternatif igaudio.\n\n*PENGGUNAAN:*\n\`${usedPrefix}igaudio <url reel>\``

    const tmpDir = path.join(process.cwd(), 'database', 'tmp')
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true })
    const id = `${Date.now()}_${Math.floor(Math.random() * 100000)}`
    const inPath = path.join(tmpDir, `igaudio_${id}.mp4`)
    const outPath = path.join(tmpDir, `igaudio_${id}.mp3`)

    await m.react('🕒')

    try {
      const res = await igDownloadAuto(text.trim(), 'fastdl')
      const video = res.media.find(v => v.type === 'Video')
      if (!video) throw 'Audio tidak tersedia, link ini tidak berisi video/reel.'

      const { data } = await axios.get(video.url, { responseType: 'arraybuffer', headers: { 'User-Agent': 'Mozilla/5.0' } })
      fs.writeFileSync(inPath, Buffer.from(data))

      await run(`ffmpeg -hide_banner -loglevel error -y -i "${inPath}" -vn -ac 2 -ar 44100 -c:a libmp3lame -b:a 192k "${outPath}"`)

      await conn.sendMessage(m.chat, {
        audio: fs.readFileSync(outPath),
        mimetype: 'audio/mpeg'
      }, { quoted: m })
      await m.react('✅')
    } catch (e) {
      console.log(e)
      await m.react('❌')
      m.reply(typeof e === 'string' ? e : `❌ Gagal mengambil audio Instagram.\n> ${e?.message || ''}`)
    } finally {
      try { fs.unlinkSync(inPath) } catch {}
      try { fs.unlinkSync(outPath) } catch {}
    }
  }

  handler.help = ['igaudio <url>', 'igmp3 <url>']
  handler.tags = ['download']
  handler.command = ['igaudio', 'igmp3']
  handler.limit = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _igaudio.tags = ['download']


  const rbPlugin = oneCommand(_igaudio, 'igaudio')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/igmp3", feature)

let handler = (m, ctx) => rbRun("download/igmp3", m, ctx)

handler.command = ['igaudio', 'igmp3']
handler.help = ['igaudio']
handler.tags = ['download']

export default handler
