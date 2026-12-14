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
import { chatTarget, numOf, sleep } from '../../lib/features/owner/owner-tools.js'
import { toPN } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const tokens = String(text || '').trim().split(/\s+/).filter(Boolean)
      const head = (tokens[0] || '').toLowerCase()
      const open = ['buka', 'unarchive'].includes(head)
      const stamp = Math.floor(Date.now() / 1000)

      if (head === 'semua') {
          const groups = Object.keys(await sock.groupFetchAllParticipating().catch(() => ({})))
          let done = 0
          for (const g of groups) {
              try {
                  await sock.chatModify({ archive: true, lastMessages: [] }, g)
                  done++
              } catch {}
              await sleep(400)
          }
          return reply(`📁 *${done}/${groups.length} grup diarsipkan*\n\nPrivate chat tidak bisa diarsipkan sekaligus karena bot tidak punya daftar chat.`)
      }

      const target = await chatTarget(sock, m, open ? tokens.slice(1).join(' ') : text)
      if (!target) return reply(`*▢ ARSIP CHAT*\n${prefix}arsip 628xxx\n${prefix}arsip (di private chat / reply pesan)\n${prefix}arsip buka 628xxx\n${prefix}arsip semua`)

      const last = target === (await toPN(sock, m.chat)) ? [{ key: m.key, messageTimestamp: stamp }] : []
      try {
          await sock.chatModify({ archive: !open, lastMessages: last }, target)
          return reply(open ? `📂 Arsip dibuka untuk ${numOf(target)}.` : `📁 Chat ${numOf(target)} diarsipkan.\nBuka dengan ${prefix}arsip buka ${numOf(target)}`)
      } catch (e) {
          return reply(`Gagal: ${e?.message || e}`)
      }
  }

  handler.command = ['arsip', 'archive']
  handler.help = ['arsip <nomor/reply>', 'arsip buka <nomor>', 'arsip semua']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/arsip", feature)

let handler = (m, ctx) => rbRun("owner/arsip", m, ctx)

handler.command = ['arsip', 'archive']
handler.help = ['arsip <nomor/reply>', 'arsip buka <nomor>', 'arsip semua']
handler.tags = ['owner']
handler.owner = true

export default handler
