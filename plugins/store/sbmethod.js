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
import { METHODS, GROUP_LABEL, rp } from '../../lib/features/store/payment/sociabuzz.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, reply }) => {
      const p = prefix || '.'
      const body = (text || '').trim()
      const groups = {}
      for (const [k, v] of Object.entries(METHODS)) (groups[v.group] ||= []).push(`${k} (min ${rp(v.min)})${v.need_phone ? ' 📞' : ''}`)
      const out = Object.entries(groups).map(([g, list]) => `*${GROUP_LABEL[g] || g}*\n${list.map(x => `• ${x}`).join('\n')}`).join('\n\n')
      return reply(`💳 *METODE SOCIABUZZ*\n\n${out}\n\n📞 = wajib nomor HP\n\nPakai: ${p}sbpay <metode> <nominal> [nama | pesan]\nContoh: ${p}sbpay qris 10k`)
  }

  handler.command = ['sbmethod']
  handler.tags = ['store']
  handler.help = ['sbmethod']

  handler.native = true
  return handler
}

rbRegister("store/sbmethod", feature)

let handler = (m, ctx) => rbRun("store/sbmethod", m, ctx)

handler.command = ['sbmethod']
handler.help = ['sbmethod']
handler.tags = ['store']

export default handler
