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
import QRCode from 'qrcode'
import { saveDB } from '../../lib/core/runtime.js'
import { storeReply, sendThumb, gwUsable, quick, pick, row, copyBtn, sendBtn, allocTotal, createGatewayInvoice, cfg as merchantCfg } from '../../lib/features/store/merchant/merchant.js'
import { formatDate, formatRemaining, sewaData, getRental } from '../../lib/security/access-control.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { ORDER_TTL_MIN, UNIQUE_MAX, GROUP_LINK, qrisText, qrisReady, toDynamic, merchantOf, rp, ACTIVE, STATUS, plans, durLabel, expireOrders, groupName } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          const list = plans()
          if (!list.length) return reply('Paket sewa belum diatur.')

          const tokens = body.split(/\s+/).filter(Boolean)
          const link = tokens.find(t => GROUP_LINK.test(t))
          const planTok = tokens.find(t => !GROUP_LINK.test(t))

          if (!planTok) {
              const r = m.isGroup ? getRental(jid) : null
              const status = r
                  ? (r.until === null || r.until > Date.now()
                      ? `\n✅ Grup ini sedang menyewa: ${r.until === null ? 'permanen' : `${formatRemaining(r.until)} lagi (s/d ${formatDate(r.until)})`}\n`
                      : `\n⌛ Sewa grup ini sudah habis sejak ${formatDate(r.until)}.\n`)
                  : ''
              const rows = list.map((pl, i) => `${i + 1}. *${pl.id}* — ${durLabel(pl)}\n   💰 ${rp(pl.harga)}`)
              const auto = gwUsable()
              return sendBtn(sock, m.chat, {
                  text:
                      `╭─▣「 *SEWA BOT* 」▣─╮\n╰─────────────➤\n${status}\n${rows.join('\n')}\n\n` +
                      (m.isGroup
                          ? `Pesan untuk grup ini: ${p}sewa <paket>\nContoh: ${p}sewa ${list[0].id}`
                          : `Pesan: ${p}sewa <paket> <link grup>\nContoh: ${p}sewa ${list[0].id} https://chat.whatsapp.com/xxxx`) +
                      (auto ? `\n\nBayar lewat QRIS GoPay, sewa aktif *otomatis* begitu pembayaran masuk.` : `\n\nBayar lewat QRIS, lalu kirim bukti dengan ${p}buktisewa.`),
                  buttons: [
                      pick('Pilih Paket', [{ title: 'Paket sewa', rows: list.slice(0, 10).map(pl => row(durLabel(pl), `${p}sewa ${pl.id}`, rp(pl.harga))) }]),
                      quick('🏠 Menu Toko', `${p}store`)
                  ]
              }, m)
          }

          const idx = /^\d+$/.test(planTok) ? Number(planTok) - 1 : -1
          const plan = list.find(pl => pl.id.toLowerCase() === planTok.toLowerCase()) || list[idx]
          if (!plan) return reply(`Paket "${planTok}" tidak ditemukan. Ketik ${p}sewa untuk melihat daftar.`)
          if (!gwUsable() && !qrisReady()) return reply(isOwner ? 'QRIS sewa belum valid. Isi global.toko.gateway (otomatis) atau global.toko.qris di config.js.' : 'Pembayaran sewa belum tersedia saat ini.')

          let group = null
          let name = ''
          let code = null
          if (m.isGroup && !link) {
              group = jid
              name = await groupName(sock, jid)
          } else {
              if (!link) return reply(`Di private chat sertakan link grup.\nContoh: ${p}sewa ${plan.id} https://chat.whatsapp.com/xxxx`)
              code = link.match(GROUP_LINK)[1]
              try {
                  const info = await sock.groupGetInviteInfo(code)
                  group = info.id
                  name = info.subject || ''
              } catch {
                  return reply('Link grup tidak valid atau sudah kedaluwarsa.')
              }
          }

          const buyer = await toPN(sock, m.sender)
          const open = Object.values(d.orders).find(o => o.buyer === buyer && ACTIVE.has(o.status))
          if (open) return reply(`Kamu masih punya order aktif *${open.id}* (${STATUS[open.status]}).\n${open.status === 'pending' ? `Selesaikan pembayarannya atau batalkan dengan ${p}batalsewa.` : 'Tunggu konfirmasi owner.'}`)

          if (gwUsable()) {
              const alloc = allocTotal(Number(plan.harga))
              if (!alloc) return reply('Sedang ramai, coba lagi beberapa menit lagi ya.')
              let inv = null
              try {
                  inv = await createGatewayInvoice(alloc.total)
              } catch (e) {
                  console.error('[sewa] create gagal, pakai mode manual:', e?.message || e)
              }
              if (inv) {
                  d.seq += 1
                  const gid = `SWA-${String(d.seq).padStart(4, '0')}`
                  d.orders[gid] = {
                      id: gid, buyer, group, groupName: name, code, plan: plan.id, planName: durLabel(plan), days: plan.hari,
                      price: Number(plan.harga), unique: alloc.unique, total: alloc.total, status: 'pending', createdAt: Date.now(), gw: inv.gw
                  }
                  saveDB(global.db)
                  return sendBtn(sock, m.chat, {
                      image: inv.image,
                      text:
                          `╭─▣「 *ORDER SEWA ${gid}* 」▣─╮\n` +
                          `┃ 🤖 Paket    : ${durLabel(plan)}\n` +
                          `┃ 👥 Grup     : ${name || group}\n` +
                          `┃ 💰 Harga    : ${rp(plan.harga)}\n` +
                          (alloc.unique ? `┃ 🔢 Kode unik: ${alloc.unique}\n` : '') +
                          `┃ 💳 *Total   : ${rp(alloc.total)}*\n` +
                          `┃ ⏳ Berlaku  : ${merchantCfg().ttlMin} menit\n` +
                          `╰─────────────➤\n\n` +
                          `Scan QRIS di atas dan bayar *tepat ${rp(alloc.total)}*.\n` +
                          `Pembayaran dicek *otomatis*, sewa langsung aktif begitu lunas. Tidak perlu kirim bukti.`,
                      buttons: [
                          quick('🔄 Cek Pembayaran', `${p}cekbayarsewa ${gid}`),
                          copyBtn('📋 Salin Nominal', alloc.total),
                          quick('🚫 Batalkan Order', `${p}batalsewa`)
                      ]
                  }, m)
              }
          }

          if (!qrisReady()) return reply(isOwner ? 'Gateway error dan QRIS statis belum valid. Perbaiki global.toko.gateway atau isi global.toko.qris di config.js.' : 'Pembayaran sewa belum tersedia saat ini.')

          const taken = new Set(Object.values(d.orders).filter(o => ACTIVE.has(o.status)).map(o => o.total))
          let unique = 0
          let total = 0
          for (let i = 0; i < 200; i++) {
              unique = 1 + Math.floor(Math.random() * UNIQUE_MAX)
              total = Number(plan.harga) + unique
              if (!taken.has(total)) break
          }

          d.seq += 1
          const id = `SWA-${String(d.seq).padStart(4, '0')}`
          d.orders[id] = {
              id, buyer, group, groupName: name, code, plan: plan.id, planName: durLabel(plan), days: plan.hari,
              price: Number(plan.harga), unique, total, status: 'pending', createdAt: Date.now()
          }
          saveDB(global.db)

          const image = await QRCode.toBuffer(toDynamic(qrisText(), total), { width: 600, margin: 3, errorCorrectionLevel: 'M' })
          return sendThumb(sock, m.chat, {
              image,
              caption:
                  `╭─▣「 *ORDER SEWA ${id}* 」▣─╮\n` +
                  `┃ 🤖 Paket    : ${durLabel(plan)}\n` +
                  `┃ 👥 Grup     : ${name || group}\n` +
                  `┃ 💰 Harga    : ${rp(plan.harga)}\n` +
                  `┃ 🔢 Kode unik: ${unique}\n` +
                  `┃ 💳 *Total   : ${rp(total)}*\n` +
                  `┃ 🏪 Penerima : ${merchantOf()}\n` +
                  `╰─────────────➤\n\n` +
                  `Scan QRIS di atas dan bayar *tepat ${rp(total)}* (termasuk kode unik).\n` +
                  `Order berlaku ${ORDER_TTL_MIN} menit.\n\n` +
                  `Setelah membayar kirim *foto bukti* dengan caption ${p}buktisewa\n` +
                  `Batal: ${p}batalsewa`
          }, { quoted: m })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['sewa']
  handler.tags = ['sewa-bot']
  handler.help = ['sewa']

  handler.native = true
  return handler
}

rbRegister("sewa-bot/sewa", feature)

let handler = (m, ctx) => rbRun("sewa-bot/sewa", m, ctx)

handler.command = ['sewa']
handler.help = ['sewa']
handler.tags = ['sewa-bot']

export default handler
