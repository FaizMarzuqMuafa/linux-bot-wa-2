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
import { getMeta, memberId } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, text, jid, reply }) => {
      const meta = await getMeta(sock, jid, true)
      const mentions = [...new Set((meta?.participants || []).map(p => p.id || p.jid || p.lid || p.phoneNumber).filter(Boolean))]
      if (!mentions.length) return reply('Gagal mengambil daftar member grup, coba lagi sebentar.')
      try {
          const list = mentions.map(id => `-▢ @${memberId(id)}`).join('\n')
          const note = text ? `\n${text}\n` : ''
          return reply(`📢 *TAG ALL* (${mentions.length})${note}\n${list}`, { mentions })
      } catch (e) {
          console.error('[tagall]', e)
          return reply(`Gagal mengirim tag: ${e?.message || e}`)
      }
  }

  handler.command = ['tagall', 'tag']
  handler.tags = ['group']
  handler.admin = true
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/tagall", feature)

let handler = (m, ctx) => rbRun("group/tagall", m, ctx)

handler.command = ['tagall', 'tag']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
