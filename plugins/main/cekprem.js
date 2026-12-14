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
import { resolveIds, findPremium, formatRemaining, formatDate } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, jid, sender, isOwner, reply }) => {
      if (isOwner) return reply('Kamu owner, otomatis punya akses premium tanpa batas waktu.')

      const meta = m.isGroup ? await getMeta(sock, jid).catch(() => null) : null
      const ids = await resolveIds(sock, [sender, m.key.participantAlt, m.key.participantPn], meta)
      const hit = findPremium(ids)
      if (!hit) return reply('Kamu belum premium.')

      const { until } = hit[1]
      return reply(until === null ? '✅ Kamu premium permanen.' : `✅ Kamu premium.\nSisa: ${formatRemaining(until)}\nSampai: ${formatDate(until)}`)
  }

  handler.command = ['cekprem']
  handler.tags = ['main']

  handler.native = true
  return handler
}

rbRegister("main/cekprem", feature)

let handler = (m, ctx) => rbRun("main/cekprem", m, ctx)

handler.command = ['cekprem']
handler.tags = ['main']

export default handler
