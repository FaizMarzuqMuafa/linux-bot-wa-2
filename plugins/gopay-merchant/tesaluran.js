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
import { storeReply, channelJid, notifyChannel, channelReason, makeReceipt, rp, wib } from '../../lib/features/store/merchant/merchant.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      if (!isOwner) return reply(global.mess?.owner || 'Khusus owner.')
      const jid = channelJid()
      if (!jid) return reply('ID saluran (global.saluran.id di config.js) kosong atau formatnya salah.\nIsi dengan ID saluran, contoh: 120363xxxxxxxxxxxx@newsletter')

      const now = Date.now()
      const don = { id: 'DON-TEST', price: 1000, unique: 0, total: 1000, buyer: m.sender, name: m.pushName || 'Tes', note: 'tes notif saluran', paidAt: now }
      const image = await makeReceipt('donate', don, { via: 'gopay-auto', forChannel: true })
      const ok = await notifyChannel(
          `💝 *DONASI MASUK (TES)*\n\n💳 ${rp(don.total)}\n👤 ${don.name}\n🧾 ${don.id}\n🕐 ${wib(now)} WIB\n💬 ${don.note}\n\nIni hanya contoh notif.`,
          image
      )
      if (ok) return reply(`✅ Terkirim ke saluran ${jid}${image ? ' (dengan struk)' : ' (struk gagal dibuat, teks saja)'}.\nKalau tidak muncul di saluran, cek lagi ID saluran di config.js.`)
      return reply(`❌ Tidak terkirim ke ${jid}.\nAlasan: ${channelReason() || 'tidak diketahui (lihat log bot, cari [donate])'}\n\nPastikan nomor bot (${global.nomorbot || '-'}) adalah admin/pemilik saluran itu.`)
  }

  handler.command = ['tesaluran']
  handler.tags = ['gopay-merchant']
  handler.help = ['tesaluran']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("gopay-merchant/tesaluran", feature)

let handler = (m, ctx) => rbRun("gopay-merchant/tesaluran", m, ctx)

handler.command = ['tesaluran']
handler.help = ['tesaluran']
handler.tags = ['gopay-merchant']
handler.owner = true

export default handler
