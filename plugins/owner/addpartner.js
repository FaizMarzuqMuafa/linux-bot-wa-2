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
import { ownerSet, commit, targetJid, numOf } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, reply }) => {
      const set = ownerSet()
      const list = (set.partner ||= [])
      const now = Date.now()
      for (let i = list.length - 1; i >= 0; i--) if (list[i].until !== null && list[i].until <= now) list.splice(i, 1)

      if (command === 'listpartner') {
          if (!list.length) return reply('🤝 Belum ada partner.')
          const lines = list.map((p, i) => `${i + 1}. @${p.id} — ${p.until === null ? 'permanen' : `${Math.ceil((p.until - now) / 864e5)} hari lagi`}`)
          return reply(`🤝 *DAFTAR PARTNER*\n\n${lines.join('\n')}\n\nTotal : ${list.length}`, { mentions: list.map(p => `${p.id}@s.whatsapp.net`) })
      }

      const target = await targetJid(sock, m, text)
      if (!target) return reply(command === 'addpartner' ? `Contoh: ${prefix}addpartner @user 30\n${prefix}addpartner 628xxx 30 (default 30 hari)` : `Contoh: ${prefix}delpartner @user`)
      const id = numOf(target)

      if (command === 'delpartner') {
          const at = list.findIndex(p => p.id === id)
          if (at < 0) return reply('User itu bukan partner.')
          list.splice(at, 1)
          commit()
          return reply(`✅ @${id} dihapus dari partner.`, { mentions: [target] })
      }

      const days = parseInt(String(text).split(/\s+/).find(t => /^\d{1,4}$/.test(t)), 10) || 30
      const cur = list.find(p => p.id === id)
      if (cur) cur.until = Math.max(now, cur.until || 0) + days * 864e5
      else list.push({ id, until: now + days * 864e5, added: now })
      commit()
      return reply(`✅ @${id} ${cur ? 'diperpanjang' : 'jadi partner'} selama *${days} hari*.`, { mentions: [target] })
  }

  handler.command = ['addpartner', 'delpartner', 'listpartner']
  handler.help = ['addpartner @user [hari]', 'delpartner @user', 'listpartner']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/addpartner", feature)

let handler = (m, ctx) => rbRun("owner/addpartner", m, ctx)

handler.command = ['addpartner', 'delpartner', 'listpartner']
handler.help = ['addpartner @user [hari]', 'delpartner @user', 'listpartner']
handler.tags = ['owner']
handler.owner = true

export default handler
