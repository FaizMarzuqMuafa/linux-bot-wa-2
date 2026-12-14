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
import { isOwnerNumber } from '../../lib/core/runtime.js'
import { isPremiumUser } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, reply }) => {
      let jid = m.quoted?.sender || m.mentionedJid?.[0]
      if (!jid) {
          const num = String(text || '').replace(/[^0-9]/g, '')
          jid = num ? `${num.startsWith('0') ? '62' + num.slice(1) : num}@s.whatsapp.net` : m.sender
      }
      const number = jid.split('@')[0]
      const isOwner = await isOwnerNumber(sock, number).catch(() => false)
      const isPremium = isOwner || await isPremiumUser(sock, m, jid).catch(() => false)

      const roles = []
      if (isOwner) roles.push('👑 Owner')
      if (isPremium && !isOwner) roles.push('💎 Premium')
      if (!roles.length) roles.push('👤 Free User')

      await sock.sendMessage(m.chat, {
          text: `📋 *CEK USER INFO*\n\n👤 User: @${number}\n🏷️ Role: *${roles.join(' • ')}*`,
          mentions: [jid]
      }, { quoted: m })
  }

  handler.command = ['cekowner', 'ownerinfo']
  handler.help = ['cekowner [@user]']
  handler.tags = ['cek']
  handler.premium = true

  handler.native = true
  return handler
}

rbRegister("cek/cekowner", feature)

let handler = (m, ctx) => rbRun("cek/cekowner", m, ctx)

handler.command = ['cekowner', 'ownerinfo']
handler.help = ['cekowner [@user]']
handler.tags = ['cek']
handler.premium = true

export default handler
