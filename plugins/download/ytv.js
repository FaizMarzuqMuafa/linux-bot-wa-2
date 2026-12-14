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
import { wrapClassic, oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _yta = (() => {

  let handler = async (m, { conn, usedPrefix, command, args }) => {
      const url = args[0]
      if (!url) {
          return m.reply(`🎬 *YOUTUBE VIDEO*\n\nDownload video YouTube.\n\n*COMMAND:*\n- \`${usedPrefix}ytv\` — Download video YouTube.\n\n*PENGGUNAAN:*\n\`${usedPrefix}ytv <url>\``)
      }

      const isAudio = command.includes('mp3') || command === 'yta'
      const type = isAudio ? 'audio' : 'merge'
      const apikey = 'nbteam'
      const apiBase = 'https://youtubedl.siputzx.my.id'

          const { data: initialResponse } = await axios.get(`${apiBase}/download`, {
              params: { url, type, apikey }
          })

          await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

          let finalData = initialResponse
          let attempts = 0
          const maxAttempts = 20
          while (finalData.status !== 'completed' && attempts < maxAttempts) {
              await new Promise(resolve => setTimeout(resolve, 3000))
              const { data: checkData } = await axios.get(`${apiBase}/download`, {
                  params: { url, type, apikey }
              })
              finalData = checkData
              attempts++

              if (finalData.status === 'error') throw new Error(finalData.error || 'API Error')
          }

          if (finalData.status !== 'completed') {
              throw new Error('Waktu tunggu habis. Silahkan coba lagi nanti.')
          }

          const downloadUrl = `${apiBase}${finalData.fileUrl}`
          if (isAudio) {
              await conn.sendMessage(m.chat, {
                  audio: { url: downloadUrl },
                  mimetype: 'audio/mpeg'
              }, { quoted: m })
          } else {
              await conn.sendMessage(m.chat, {
                  video: { url: downloadUrl },
                  mimetype: 'video/mp4'
              }, { quoted: m })
          }

          await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  }

  handler.help = ['ytmp3', 'ytmp4']
  handler.tags = ['download']
  handler.command = ['ytv']
  handler.limit = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _yta.tags = ['download']


  const rbPlugin = oneCommand(_yta, 'ytv')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/ytv", feature)

let handler = (m, ctx) => rbRun("download/ytv", m, ctx)

handler.command = ['ytv']
handler.help = ['ytv']
handler.tags = ['download']

export default handler
