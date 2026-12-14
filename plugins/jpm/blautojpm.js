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
import { jpmBlacklist, jpmSetBlacklist } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, command, reply }) => {
      const [act = '', ...rest] = String(text || '').trim().split(/\s+/)
      const action = act.toLowerCase()
      let list = jpmBlacklist(true)
      const jids = rest.join('').split(',').map(v => v.trim()).filter(v => v.endsWith('@g.us'))
      const targets = jids.length ? jids : (m.isGroup ? [m.chat] : [])

      if (action === 'add') {
          if (!targets.length) return reply('❌ Tulis JID grup (berakhiran @g.us), atau pakai perintah ini di dalam grup.')
          const baru = targets.filter(j => !list.includes(j))
          jpmSetBlacklist(true, [...list, ...baru])
          return reply(`*▢ BLACKLIST AUTO JPM*\n• Ditambah : ${baru.length} grup\n• Sudah ada : ${targets.length - baru.length} grup\n• Total : ${list.length + baru.length} grup`)
      }
      if (['del', 'remove', 'hapus'].includes(action)) {
          if (!targets.length) return reply('❌ Tulis JID grup (berakhiran @g.us), atau pakai perintah ini di dalam grup.')
          const sisa = list.filter(j => !targets.includes(j))
          jpmSetBlacklist(true, sisa)
          return reply(`*▢ BLACKLIST AUTO JPM*\n• Dihapus : ${list.length - sisa.length} grup\n• Sisa : ${sisa.length} grup`)
      }
      if (action === 'list' || command.includes('list')) {
          if (!list.length) return reply('*▢ BLACKLIST AUTO JPM*\n• Belum ada grup di blacklist')
          const rows = []
          for (const [i, id] of list.entries()) {
              const meta = await sock.groupMetadata(id).catch(() => null)
              rows.push(`${i + 1}. ${meta?.subject || 'Grup tidak dikenal'}\n   ${id}`)
          }
          return reply(`*▢ BLACKLIST AUTO JPM*\n• Total : ${list.length} grup\n\n${rows.join('\n')}`)
      }
      return reply(`*▢ BLACKLIST AUTO JPM*\n\nGrup di blacklist tidak menerima auto JPM.\n\n• ${prefix}${command} list\n• ${prefix}${command} add <jid1>,<jid2>\n• ${prefix}${command} del <jid1>,<jid2>\n\nTanpa jid, perintah berlaku untuk grup tempat dipakai.\n• Total saat ini : ${list.length} grup`)
  }

  handler.command = ['blautojpm', 'blacklistautojpm', 'autojpmbl', 'listblautojpm']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/blautojpm", feature)

let handler = (m, ctx) => rbRun("jpm/blautojpm", m, ctx)

handler.command = ['blautojpm', 'blacklistautojpm', 'autojpmbl', 'listblautojpm']
handler.tags = ['jpm']
handler.owner = true

export default handler
