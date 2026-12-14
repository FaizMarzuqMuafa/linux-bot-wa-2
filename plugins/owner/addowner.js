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
import { getOwners } from '../../lib/core/runtime.js'
import { resolveIds, phoneOf, pickTargetJid, digits, userOf, addDbOwner, delDbOwner, dbOwners } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {

  const configOwners = () => [...(Array.isArray(global.owners) ? global.owners : [])].map(digits).filter(Boolean)

  async function isRoot(sock, m, sender, meta) {
      const ids = await resolveIds(sock, [sender, m.key.participantAlt, m.key.participantPn], meta)
      return ids.some(i => configOwners().includes(i))
  }

  let handler = async (m, ctx) => {
      const { sock, text = '', command, jid, sender, reply, example } = ctx

      if (command === 'listowner') {
          const main = [...new Set(configOwners())]
          const extra = dbOwners()
          return reply(
              `*▢ OWNER*\n\n*Utama (config.js)*\n${main.map(n => `-▢ +${n}`).join('\n') || '-'}\n\n` +
              `*Tambahan (.addowner)*\n${extra.map(n => `-▢ +${n}`).join('\n') || '-'}`
          )
      }

      const meta = m.isGroup ? await getMeta(sock, jid).catch(() => null) : null
      if (!(await isRoot(sock, m, sender, meta))) return reply('Hanya owner utama (config.js) yang boleh mengatur owner.')

      const target = pickTargetJid(m, text)
      if (!target) return example('@user  (atau reply pesannya, atau 628xxx)')

      const phone = await phoneOf(sock, target, meta)
      if (!phone) return reply('Nomor orang ini tidak bisa dibaca dari mention. Ketik nomornya langsung, contoh: 628123456789')

      const mention = { mentions: [target] }

      if (command === 'addowner') {
          if (getOwners().map(digits).includes(phone)) return reply(`+${phone} sudah menjadi owner.`)
          addDbOwner(phone)
          return reply(`✅ +${phone} sekarang owner.\nAktif tanpa restart dan tersimpan di database.`, mention)
      }

      if (configOwners().includes(phone)) return reply(`+${phone} owner utama dari config.js. Hapus lewat config.js, bukan lewat command.`)
      if (!delDbOwner(phone)) return reply(`+${phone} bukan owner tambahan.`)

      const lids = new Set([target.endsWith('@lid') ? userOf(target) : null])
      try {
          const lid = await sock.signalRepository?.lidMapping?.getLIDForPN?.(`${phone}@s.whatsapp.net`)
          if (lid) lids.add(userOf(lid))
      } catch {}
      global.lidowners = (global.lidowners || []).filter(l => !lids.has(l))

      return reply(`✅ +${phone} bukan owner lagi.`, mention)
  }

  handler.command = ['addowner', 'delowner', 'listowner']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/addowner", feature)

let handler = (m, ctx) => rbRun("owner/addowner", m, ctx)

handler.command = ['addowner', 'delowner', 'listowner']
handler.tags = ['owner']
handler.owner = true

export default handler
