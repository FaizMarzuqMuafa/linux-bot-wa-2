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
import { saveDB } from '../../lib/core/runtime.js'
import QRCode from 'qrcode'
import { storeReply, cfg, gwUsable, ACTIVE, rp, quick, pick, row, copyBtn, sendBtn, allocTotal, createGatewayInvoice, merchantDB } from '../../lib/features/store/merchant/merchant.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { QRIS, qrisReady, toDynamic } from '../../lib/features/store/shop/shop.js'
import { MIN_NOMINAL, NOTE_MAX, QUICK_AMOUNTS, parseNominal, homeBtn, donations } from '../../lib/features/store/payment/donate.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const c = cfg()
      const db = merchantDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      if (!gwUsable() && !qrisReady()) {
          return reply(isOwner ? 'Donasi belum tersedia. Isi global.toko.gateway (otomatis) atau global.toko.qris di config.js.' : 'Donasi belum tersedia saat ini.')
      }

      const [nomRaw, ...noteParts] = body.split(/\s+/)
      if (!nomRaw) {
          return send({
              text:
                  `💝 *DONASI*\n\nDukung ${c.storeName} lewat QRIS GoPay. Nominal bebas.\n\n` +
                  `Pilih nominal lewat tombol, atau ketik:\n` +
                  `${p}donasi <nominal> [pesan]\n` +
                  `Contoh:\n• ${p}donasi 10k donasi buat developer baik\n• ${p}donasi 1jt\n\n` +
                  `Pesan boleh diisi atau dikosongkan (maks ${NOTE_MAX} huruf). Pesan tampil di struk dan notif donasi.`,
              buttons: [
                  pick('💝 Pilih Nominal', [{ title: 'Nominal donasi', rows: QUICK_AMOUNTS.map(n => row(rp(n), `${p}donasi ${n}`)) }]),
                  quick('🏆 Daftar Donatur', `${p}donatur`),
                  homeBtn(p)
              ]
          })
      }

      const nominal = parseNominal(nomRaw)
      if (!nominal) return send({ text: `Nominal tidak valid.\nContoh: ${p}donasi 10000  atau  ${p}donasi 10k  atau  ${p}donasi 1jt`, buttons: [quick('💝 Pilih Nominal', `${p}donasi`)] })
      if (nominal < MIN_NOMINAL) return send({ text: `Minimal donasi ${rp(MIN_NOMINAL)}.`, buttons: [quick('💝 Pilih Nominal', `${p}donasi`)] })
      if (nominal > c.donateMax) return send({ text: `Maksimal donasi ${rp(c.donateMax)} per transaksi.`, buttons: [quick('💝 Pilih Nominal', `${p}donasi`)] })

      const manualDonation = async () => {
          if (!qrisReady()) return reply(isOwner ? 'Gateway error dan QRIS statis belum valid. Perbaiki global.toko.gateway atau isi global.toko.qris di config.js.' : 'Donasi belum tersedia saat ini.')
          const image = await QRCode.toBuffer(toDynamic(QRIS, nominal), { width: 600, margin: 3, errorCorrectionLevel: 'M' })
          const note = noteParts.join(' ').slice(0, NOTE_MAX)
          return send({
              image,
              text:
                  `╭─▣「 *DONASI* 」▣─╮\n` +
                  `┃ 💝 Nominal : ${rp(nominal)}\n` +
                  `┃ 💳 *Total bayar : ${rp(nominal)}*\n` +
                  `╰─────────────➤\n` +
                  (note ? `\n💬 "${note}"\n` : '') +
                  `\nScan QR di atas lewat e-wallet / m-banking (QRIS) dan bayar *${rp(nominal)}*.\n` +
                  `Terima kasih banyak atas dukunganmu! 🙏`,
              buttons: [copyBtn('📋 Salin Nominal', nominal), homeBtn(p)]
          })
      }
      if (!gwUsable()) return manualDonation()

      const buyer = await toPN(sock, m.sender)
      const running = donations().find(d => d.buyer === buyer && ACTIVE.has(d.status))
      if (running) {
          return send({
              text: `Kamu masih punya donasi *${running.id}* (${rp(running.total)}) yang belum dibayar.\nSelesaikan atau batalkan dulu.`,
              buttons: [quick('🔄 Cek Pembayaran', `${p}cekdonasi ${running.id}`), quick('🚫 Batalkan', `${p}bataldonasi`)]
          })
      }

      const alloc = allocTotal(nominal)
      if (!alloc) return reply('Sedang ramai, coba lagi beberapa menit lagi ya.')

      let inv
      try {
          inv = await createGatewayInvoice(alloc.total)
      } catch (e) {
          console.error('[donate] create gagal, pakai mode manual:', e?.message || e)
          return manualDonation()
      }

      db.seq += 1
      const id = `DON-${String(db.seq).padStart(4, '0')}`
      db.donations[id] = {
          id, price: nominal, unique: alloc.unique, total: alloc.total,
          buyer, name: m.pushName || '', chat: m.chat, note: noteParts.join(' ').slice(0, NOTE_MAX),
          status: 'pending', createdAt: Date.now(), gw: inv.gw
      }
      saveDB(global.db)
      const don = db.donations[id]

      return send({
          image: inv.image,
          text:
              `╭─▣「 *DONASI ${id}* 」▣─╮\n` +
              `┃ 💝 Nominal : ${rp(nominal)}\n` +
              (alloc.unique ? `┃ 🔢 Kode unik : ${alloc.unique}\n` : '') +
              `┃ 💳 *Total bayar : ${rp(alloc.total)}*\n` +
              `┃ ⏳ Berlaku : ${c.ttlMin} menit\n` +
              `╰─────────────➤\n` +
              (don.note ? `\n💬 "${don.note}"\n` : '') +
              `\nScan QR di atas lewat GoPay / e-wallet / m-banking (QRIS) dan bayar *tepat ${rp(alloc.total)}*.\n` +
              `Donasi terdeteksi *otomatis*, tidak perlu kirim bukti. Terima kasih! 🙏`,
          buttons: [
              quick('🔄 Cek Pembayaran', `${p}cekdonasi ${id}`),
              copyBtn('📋 Salin Nominal', alloc.total),
              quick('🚫 Batalkan', `${p}bataldonasi`)
          ]
      })
  }

  handler.command = ['donasi']
  handler.tags = ['gopay-merchant']
  handler.help = ['donasi']

  handler.native = true
  return handler
}

rbRegister("gopay-merchant/donasi", feature)

let handler = (m, ctx) => rbRun("gopay-merchant/donasi", m, ctx)

handler.command = ['donasi']
handler.help = ['donasi']
handler.tags = ['gopay-merchant']

export default handler
