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
import { getMeta } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  const MEDIA = { imageMessage: 'image', videoMessage: 'video', audioMessage: 'audio', stickerMessage: 'sticker' }

  let handler = async (m, { sock, text, jid, reply }) => {
      const meta = await getMeta(sock, jid, true)
      const mentions = [...new Set((meta?.participants || []).map(p => p.id || p.jid || p.lid || p.phoneNumber).filter(Boolean))]
      if (!mentions.length) return reply('Gagal mengambil daftar member grup, coba lagi sebentar.')
      try {
          const q = m.quoted
          const kind = MEDIA[q?.mtype]
          if (kind) {
              const buffer = await q.download()
              const payload = { [kind]: buffer, mentions }
              if (kind === 'image' || kind === 'video') payload.caption = text || q.text || ''
              return sock.sendMessage(jid, payload)
          }

          const message = text || q?.text
          if (!message) return reply('Isi pesannya dulu, atau reply pesan yang mau disebar.')
          return await sock.sendMessage(jid, { text: message, mentions })
      } catch (e) {
          console.error('[hidetag]', e)
          return reply(`Gagal mengirim tag: ${e?.message || e}`)
      }
  }

  handler.command = ['hidetag', 'h']
  handler.tags = ['group']
  handler.admin = true
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/hidetag", feature)

let handler = (m, ctx) => rbRun("group/hidetag", m, ctx)

handler.command = ['hidetag', 'h']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
