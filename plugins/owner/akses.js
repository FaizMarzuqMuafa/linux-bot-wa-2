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
import { toPN } from '../../lib/core/plugin-engine.js'
import { parseDuration } from '../../lib/security/access-control.js'
import { ownerSet, commit, targetJid, numOf, fmtSpan } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, reply }) => {
      const table = (ownerSet().akses ||= {})
      const now = Date.now()
      const op = /^(add)/.test(command) ? 'add' : /^(del)/.test(command) ? 'del' : /^(list)/.test(command) ? 'list' : null
      if (!op) return reply(`*▢ AKSES COMMAND*\n${prefix}addakses <command> <durasi> @user\n${prefix}delakses @user [command]\n${prefix}listakses [@user]\n\nMemberi user biasa akses sementara ke command owner. Durasi: 1h, 1d, 30d, perm.`)

      const target = (await targetJid(sock, m, text)) || (op === 'list' ? await toPN(sock, m.sender) : null)
      if (!target) return reply('Tag user, reply pesannya, atau tulis nomornya.')
      const id = numOf(target)
      const words = String(text || '').trim().split(/\s+/).filter(t => t && !t.startsWith('@') && !/^\+?\d{8,}$/.test(t))
      const list = (table[id] ||= []).filter(a => a.until === null || a.until > now)
      table[id] = list

      if (op === 'list') {
          if (!list.length) return reply(`@${id} tidak punya akses khusus.`, { mentions: [target] })
          const lines = list.map((a, i) => `${i + 1}. ${a.cmd} — ${a.until === null ? 'permanen' : `${fmtSpan(a.until - now)} lagi`}`)
          return reply(`🔑 *AKSES @${id}*\n\n${lines.join('\n')}`, { mentions: [target] })
      }

      if (op === 'add') {
          const cmd = (words[0] || '').toLowerCase().replace(/^[^a-z0-9]+/, '')
          const dur = parseDuration(words[1])
          if (!cmd || !dur) return reply(`Format: ${prefix}addakses <command> <durasi> @user\nContoh: ${prefix}addakses addprem 30d @user`)
          const until = dur.ms === null ? null : now + dur.ms
          const cur = list.find(a => a.cmd === cmd)
          if (cur) cur.until = until
          else list.push({ cmd, until })
          commit()
          return reply(`✅ *AKSES DIBERIKAN*\n\nCommand : ${cmd}\nUser    : @${id}\nDurasi  : ${until === null ? 'permanen' : fmtSpan(dur.ms)}`, { mentions: [target] })
      }

      const cmd = (words[0] || '').toLowerCase()
      if (cmd) {
          const at = list.findIndex(a => a.cmd === cmd)
          if (at < 0) return reply(`@${id} tidak punya akses ke ${cmd}.`, { mentions: [target] })
          list.splice(at, 1)
      } else {
          list.length = 0
      }
      commit()
      return reply(`✅ Akses ${cmd || 'semua command'} dicabut dari @${id}.`, { mentions: [target] })
  }

  handler.command = ['akses', 'addakses', 'delakses', 'listakses', 'addaccess', 'delaccess', 'listaccess']
  handler.help = ['addakses <command> <durasi> @user', 'delakses @user [command]', 'listakses [@user]']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/akses", feature)

let handler = (m, ctx) => rbRun("owner/akses", m, ctx)

handler.command = ['akses', 'addakses', 'delakses', 'listakses', 'addaccess', 'delaccess', 'listaccess']
handler.help = ['addakses <command> <durasi> @user', 'delakses @user [command]', 'listakses [@user]']
handler.tags = ['owner']
handler.owner = true

export default handler
