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
import { ownerSet, commit } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, jid, reply }) => {
      if (!m.isGroup) return reply(global.mess.group)
      const set = ownerSet()
      const lock = set.onlythisgrup

      if (lock?.jid === jid) {
          delete set.onlythisgrup
          commit()
          return reply('🔓 *LOCK DIBUKA*\n\nBot kembali aktif di semua grup.')
      }

      const meta = await sock.groupMetadata(jid).catch(() => null)
      if (!meta) return reply('Gagal mengambil data grup.')

      const code = await sock.groupInviteCode(jid).catch(() => null)
      if (!code) return reply('Gagal mengambil tautan grup. Jadikan bot admin dulu supaya bisa membuat tautan undangan.')

      set.onlythisgrup = { jid, name: meta.subject, link: `https://chat.whatsapp.com/${code}` }
      commit()
      return reply(`🔒 *LOCK AKTIF*\n\nBot sekarang hanya melayani grup *${meta.subject}*.\nGrup lain diarahkan ke:\nhttps://chat.whatsapp.com/${code}\n\nKetik command ini lagi di grup yang sama untuk membuka lock.`)
  }

  handler.command = ['onlythisgrup', 'onlythisgroup', 'lockgrup', 'lockgroup']
  handler.help = ['onlythisgrup']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/onlythisgrup", feature)

let handler = (m, ctx) => rbRun("owner/onlythisgrup", m, ctx)

handler.command = ['onlythisgrup', 'onlythisgroup', 'lockgrup', 'lockgroup']
handler.help = ['onlythisgrup']
handler.tags = ['owner']
handler.owner = true

export default handler
