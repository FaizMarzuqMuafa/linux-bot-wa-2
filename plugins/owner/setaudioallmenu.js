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
import { uploadFile } from '../../lib/utils/file.js'
import { setConfig, savedNote } from '../../lib/features/owner/owner-tools.js'

const toObj = (v) => (typeof v === 'string' ? (v ? { audio1: v } : {}) : { ...(v || {}) })
const nextKey = (o) => { let i = Object.keys(o).length + 1; while (o['audio' + i]) i++; return 'audio' + i }
const audioList = () => Object.entries(toObj(global.audioMenu)).map(([k, u]) => `${k}: ${u}`).join('\n') || '-'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const input = String(text || '').trim()
      let url = /^https?:\/\//i.test(input) ? input : null

      if (!url && m.quoted && /audio|video/i.test(m.quoted.mimetype || m.quoted.mtype || '')) {
          const buffer = await m.quoted.download().catch(() => null)
          if (!buffer) return reply('Gagal mengunduh audio yang di-reply.')
          url = await uploadFile(buffer)
          if (!url) return reply('Gagal mengunggah audio.')
      }

      if (!url) return reply(`*▢ AUDIO MENU*\nSaat ini :\n${audioList()}\n\n${prefix}setaudioallmenu https://.../audio.mp3\n${prefix}setaudioallmenu (reply audio)`)
      const list = toObj(global.audioMenu)
      const key = nextKey(list)
      list[key] = url
      const saved = setConfig('audioMenu', list)
      return reply(`･ﾟ✦ Audio menu ditambah (${key}). Total: ${Object.keys(list).length}\n${url}${savedNote(saved)}`)
  }

  handler.command = ['setaudioallmenu', 'setaudioam', 'audioallmenu']
  handler.help = ['setaudioallmenu <url/reply audio>']
  handler.tags = ['owner']
  handler.owner = true
  handler.native = true
  return handler
}

rbRegister("owner/setaudioallmenu", feature)

let handler = (m, ctx) => rbRun("owner/setaudioallmenu", m, ctx)

handler.command = ['setaudioallmenu', 'setaudioam', 'audioallmenu']
handler.help = ['setaudioallmenu <url/reply audio>']
handler.tags = ['owner']
handler.owner = true

export default handler
