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
import { storeReply, cfg, STATUS, rp, quick, sendBtn, pollNow, merchantDB } from '../../lib/features/store/merchant/merchant.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { donations } from '../../lib/features/store/payment/donate.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const c = cfg()
      const db = merchantDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      const buyer = await toPN(sock, m.sender)
      const digits = body.replace(/\D/g, '')
      const don = digits
          ? db.donations[`DON-${digits.padStart(4, '0')}`]
          : donations().filter(d => d.buyer === buyer).sort((a, b) => b.createdAt - a.createdAt)[0]
      if (!don || (!isOwner && don.buyer !== buyer)) return send({ text: 'Kamu belum punya donasi.', buttons: [quick('💝 Donasi', `${p}donasi`)] })
      if (don.status === 'done') return send({ text: `✅ Donasi *${don.id}* (${rp(don.total)}) sudah diterima. Terima kasih! 🙏`, buttons: [quick('🏆 Daftar Donatur', `${p}donatur`)] })
      if (!['pending', 'waiting', 'expired'].includes(don.status)) return send({ text: `Donasi *${don.id}* berstatus: ${STATUS[don.status] || don.status}.`, buttons: [quick('💝 Donasi', `${p}donasi`)] })

      await pollNow()
      if (db.donations[don.id].status === 'done') return
      return send({
          text: `⏳ Donasi *${don.id}* (${rp(don.total)}) belum terdeteksi.\nSistem mengecek otomatis tiap ${c.pollSec} detik, tunggu sebentar setelah membayar.`,
          buttons: [quick('🔄 Cek Lagi', `${p}cekdonasi ${don.id}`), quick('🚫 Batalkan', `${p}bataldonasi`)]
      })
  }

  handler.command = ['cekdonasi']
  handler.tags = ['store']
  handler.help = ['cekdonasi']

  handler.native = true
  return handler
}

rbRegister("store/cekdonasi", feature)

let handler = (m, ctx) => rbRun("store/cekdonasi", m, ctx)

handler.command = ['cekdonasi']
handler.help = ['cekdonasi']
handler.tags = ['store']

export default handler
