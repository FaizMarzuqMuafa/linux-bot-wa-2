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
import { addPremium, delPremium, memberIds, parseDuration } from '../../lib/security/access-control.js'
import { numOf } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, jid, prefix, reply }) => {
      if (!m.isGroup) return reply(global.mess.group)
      const token = String(text || '').trim().split(/\s+/)[0]
      const dur = token ? parseDuration(token) : { ms: null }
      if (!dur) return reply(`Format durasi salah.\nContoh: ${prefix}addpremall 30d  atau  ${prefix}addpremall perm`)
      const meta = await getMeta(sock, jid).catch(() => null)
      if (!meta?.participants?.length) return reply('Gagal mengambil daftar member grup.')
      const me = numOf(sock.user?.id)
      let added = 0
      let extended = 0
      for (const p of meta.participants) {
          const ids = memberIds(p)
          if (!ids.length || ids.includes(me)) continue
          const label = numOf(p.phoneNumber || p.id)
          const res = addPremium(ids, label, dur.ms, p.phoneNumber || p.id)
          if (res.extended) extended++
          else added++
      }
      return reply(`💎 *PREMIUM SEMUA MEMBER*\n\nGrup      : ${meta.subject}\nDitambah  : ${added}\nDiperpanjang : ${extended}\nDurasi    : ${dur.ms === null ? 'permanen' : token}`)
  }

  handler.command = ['addpremall', 'addpremiumall', 'setpremall']
  handler.help = ['addpremall [durasi]']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/addpremall", feature)

let handler = (m, ctx) => rbRun("owner/addpremall", m, ctx)

handler.command = ['addpremall', 'addpremiumall', 'setpremall']
handler.help = ['addpremall [durasi]']
handler.tags = ['owner']
handler.owner = true

export default handler
