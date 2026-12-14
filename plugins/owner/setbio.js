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

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, conn, text, usedPrefix, command }) => {
    const client = conn || sock
    const input = (text || '').trim()

    if (!input) {
      return m.reply(`Harap masukkan teks bio baru!\nContoh:\n${usedPrefix}${command} Bot WhatsApp Multi-Device`)
    }

    try {
      await client.updateProfileStatus(input)
      return m.reply(`✓ Sukses mengubah Bio / Status Bot menjadi:\n"${input}"`)
    } catch (e) {
      return m.reply(`Gagal mengubah Bio Bot:\n${e.message || e}`)
    }
  }

  handler.command = ['setbio']
  handler.owner = true
  handler.premium = false
  handler.group = false
  handler.private = false
  handler.admin = false
  handler.botadmin = false
  handler.noJadiBot = false
  return handler
}

rbRegister("owner/setbio", feature)

let handler = (m, ctx) => rbRun("owner/setbio", m, ctx)

handler.command = ['setbio']
handler.tags = ['owner']
handler.owner = true

export default handler
