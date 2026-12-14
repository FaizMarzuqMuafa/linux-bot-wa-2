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
import { storeReply } from '../../lib/features/store/merchant/merchant.js'
import { updateConfigField } from '../../lib/utils/file.js'
import { sewaData, listRentals } from '../../lib/security/access-control.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { expireOrders } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          const arg = body.split(/\s+/)[0].toLowerCase()
          const on = /^(on|1|true|aktif)$/i.test(arg)
          const off = /^(off|0|false|mati|nonaktif)$/i.test(arg)
          if (!on && !off) {
              return reply(
                  `*▢ MODE SEWA*\nStatus: ${global.sewa?.on === true ? '✅ ON (grup wajib sewa)' : '❌ OFF'}\n` +
                  `Grup penyewa aktif: ${listRentals().filter(r => r.until === null || r.until > Date.now()).length}\n\n` +
                  `${p}sewamode on  → grup yang belum sewa tidak dilayani\n${p}sewamode off`
              )
          }
          if ((global.sewa?.on === true) === on) return reply(`･ﾟ✦ sewamode sudah ${on ? 'aktif' : 'nonaktif'}.`)
          global.sewa = { ...global.sewa, on }
          const saved = updateConfigField('sewa', 'on', on)
          return reply(
              `･ﾟ✦ sewamode ${on ? 'diaktifkan' : 'dimatikan'}.` +
              (on ? `\n⚠️ Mulai sekarang grup yang belum sewa (atau sewanya habis) tidak dilayani. Daftarkan grup yang sudah ada dengan ${p}addsewa di grup masing-masing.` : '') +
              (saved ? '' : '\n\n_Gagal menyimpan ke config.js, pengaturan kembali seperti semula setelah restart._')
          )
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['sewamode']
  handler.tags = ['sewa-bot']
  handler.help = ['sewamode']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("sewa-bot/sewamode", feature)

let handler = (m, ctx) => rbRun("sewa-bot/sewamode", m, ctx)

handler.command = ['sewamode']
handler.help = ['sewamode']
handler.tags = ['sewa-bot']
handler.owner = true

export default handler
