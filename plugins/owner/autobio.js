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
import { ownerSet, commit, onOff, stateLabel, fmtSpan } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  const run = async () => {
      const cfg = ownerSet().autobio
      const sock = global.sock
      if (!cfg?.on || !sock?.updateProfileStatus) return
      const text = String(cfg.text || 'Aktif {uptime} | {time} WIB')
          .replace(/{uptime}/gi, fmtSpan(process.uptime() * 1000))
          .replace(/{time}/gi, new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }))
          .replace(/{date}/gi, new Date().toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' }))
          .slice(0, 139)
      await sock.updateProfileStatus(text).catch(() => null)
  }

  const arm = () => {
      if (global.__autobioTimer) clearInterval(global.__autobioTimer)
      global.__autobioTimer = null
      const cfg = ownerSet().autobio
      if (!cfg?.on) return
      global.__autobioTimer = setInterval(run, Math.max(1, Number(cfg.minutes) || 5) * 60 * 1000)
      global.__autobioTimer.unref?.()
  }

  let handler = async (m, { text, prefix, reply }) => {
      const set = ownerSet()
      const cfg = (set.autobio ||= { on: false, text: 'Aktif {uptime} | {time} WIB', minutes: 5 })
      const [first, ...rest] = String(text || '').trim().split(/\s+/)
      const head = (first || '').toLowerCase()
      const mode = onOff(head)

      if (head === 'set') {
          const value = rest.join(' ').trim()
          if (!value) return reply(`Contoh: ${prefix}autobio set Online {uptime} | {time} WIB\n\nVariabel: {uptime} {time} {date}`)
          cfg.text = value
          commit()
          if (cfg.on) await run()
          return reply('･ﾟ✦ Teks bio otomatis diubah.')
      }

      if (head === 'interval') {
          const n = parseInt(rest[0], 10)
          if (!Number.isFinite(n) || n < 1 || n > 1440) return reply('Interval 1 sampai 1440 menit.')
          cfg.minutes = n
          commit()
          arm()
          return reply(`･ﾟ✦ Bio diperbarui tiap *${n} menit*.`)
      }

      if (mode === null) return reply(`*▢ AUTO BIO*\nStatus   : *${stateLabel(cfg.on)}*\nInterval : ${cfg.minutes} menit\nTeks     : ${cfg.text}\n\n${prefix}autobio on\n${prefix}autobio off\n${prefix}autobio set <teks>\n${prefix}autobio interval <menit>`)

      cfg.on = mode
      commit()
      arm()
      if (mode) await run()
      return reply(`･ﾟ✦ Auto bio *${mode ? 'diaktifkan' : 'dimatikan'}*.`)
  }

  if (ownerSet().autobio?.on && !global.__autobioTimer) arm()

  handler.command = ['autobio', 'autostatus']
  handler.help = ['autobio on/off', 'autobio set <teks>', 'autobio interval <menit>']
  handler.tags = ['owner']
  handler.owner = true
  handler.native = true
  return handler
}

rbRegister("owner/autobio", feature)

let handler = (m, ctx) => rbRun("owner/autobio", m, ctx)

handler.command = ['autobio', 'autostatus']
handler.help = ['autobio on/off', 'autobio set <teks>', 'autobio interval <menit>']
handler.tags = ['owner']
handler.owner = true

export default handler
