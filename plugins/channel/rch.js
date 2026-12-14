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
import fetch from 'node-fetch'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, command, reply }) => {
      const p = prefix || '.'
      const cmd = command || 'rch'

      if (!text) {
          return reply(`❌ *Format Salah!*\n\nContoh:\n> ${p}${cmd} https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n/489 👍`)
      }

      const args = text.trim().split(/\s+/)
      const url = args[0]
      const reaction = args[1] || '👍'

      if (!url.includes('whatsapp.com/channel/')) {
          return reply('❌ URL harus berupa link pesan WhatsApp Channel yang valid.')
      }

      try {
          const api = `https://api-cloud.my.id/tools/rchv2?link=${encodeURIComponent(url)}&emoji=${encodeURIComponent(reaction)}`

          const res = await fetch(api)
          const json = await res.json()

          if (!json.status && json.status !== 200 && !json.success) {
              throw new Error(json.message || json.msg || 'Gagal mengirim reaction.')
          }

          return reply(
              `✅ *Reaction berhasil dikirim!*\n\n` +
              `💬 Reaction : ${reaction}\n` +
              `📢 Channel : WhatsApp Channel\n` +
              `📝 Status : Berhasil mengirim react ke pesan channel`
          )
      } catch (error) {
          console.error('[RCH ERROR]', error)
          return reply('❌ *GAGAL*\n\n> ' + (error.message || error))
      }
  }

  handler.command = ['rch', 'reactch']
  handler.help = ['rch <url pesan channel> <emoji>']
  handler.tags = ['channel']

  handler.native = true
  return handler
}

rbRegister("channel/reactch", feature)

let handler = (m, ctx) => rbRun("channel/reactch", m, ctx)

handler.command = ['rch', 'reactch']
handler.help = ['rch <url pesan channel> <emoji>']
handler.tags = ['channel']

export default handler
