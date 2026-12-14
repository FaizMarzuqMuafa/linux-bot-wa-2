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
import { startJadibot, stopJadibot, listJadibot, clones } from '../../lib/platform/whatsapp/client.js'
import { runtime, formatPhone } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  const MAX_PENDING_QR = 2

  const normalize = (raw) => String(raw || '').replace(/\D/g, '').replace(/^0/, '62')


  let handler = async (m, { sock, jid, text, command, reply, example, isOwner, usedPrefix, prefix }) => {
      const p = usedPrefix ?? prefix ?? '.'

      const visibleSessions = () => listJadibot().filter((s) => isOwner || s.requester === m.sender)

      const stopLines = (list) => list.slice(0, 20).map(({ number, pending, mode }) =>
          `▢ ${p}stopjadibot ${number} — ${pending ? `${number} (menunggu scan)` : formatPhone(number)} • ${mode === 'qr' ? 'via QR' : 'via pairing code'}`
      ).join('\n')

      if (command === 'jadibot' && !String(text || '').trim()) {
          return reply(`${`*[ JADIBOT ]*\n\n` +
              `Pilih cara menyambungkan nomor:\n` +
              `• *Pairing Code* — masukkan nomor, dapat kode 8 karakter\n` +
              `• *QR Code* — scan QR dari WhatsApp, tanpa ketik nomor\n\n` +
              `Kedua cara bisa dipakai bersamaan untuk beberapa nomor.`}\n\n▢ ${p}jadibotcode — 📱 Pairing Code\n▢ ${p}jadibotqr — 📷 QR Code\n▢ ${p}listjadibot — 📋 List Jadibot`)
      }

      if (command === 'jadibotcode') {
          return reply(`${`*[ JADIBOT • PAIRING CODE ]*\n\n` +
              `Kirim perintah dengan nomor tujuan:\n` +
              `*${p}jadibot 628xxxxxxxxxx*\n\n` +
              `Salin format di bawah, lalu ganti nomornya.`}\n\n📋 Salin Format: ${p}jadibot 628\n▢ ${p}jadibotqr — 📷 Pakai QR Saja`)
      }

      if (command === 'jadibot' || command === 'jadibotqr') {
          const args = String(text || '').trim().split(/\s+/).filter(Boolean)
          const wantsQR = command === 'jadibotqr' || /^qr$/i.test(args[0] || '')

          if (wantsQR) {
              const mine = listJadibot().filter((s) => s.requester === m.sender && s.pending)
              if (!isOwner && mine.length >= MAX_PENDING_QR) {
                  return reply([`Kamu masih punya ${mine.length} sesi QR yang belum di-scan. Scan atau batalkan dulu.`, [...stopLines(mine).split("\n")].join('\n')].filter(Boolean).join('\n\n'))
              }

              await reply('Menyiapkan jadibot lewat QR, tunggu gambar QR-nya ya...')

              try {
                  await startJadibot(null, { sock, jid, prefix: p }, m.sender, 'qr')
              } catch (e) {
                  await reply(`Gagal memulai jadibot QR: ${e.message}`)
              }
              return
          }

          const number = normalize(text)
          if (!number || number.length < 8) {
              return reply(`Nomor tidak valid. Contoh: *${p}jadibot 628xxxxxxxxxx*\n\n▢ ${p}jadibotcode — 📱 Petunjuk Pairing\n▢ ${p}jadibotqr — 📷 QR Code`)
          }
          if (clones.has(number)) {
              return reply(`Nomor ${formatPhone(number)} sudah punya sesi jadibot aktif.\n\n▢ ${p}stopjadibot ${number} — 🛑 Stop & Ulangi\n▢ ${p}listjadibot — 📋 List Jadibot`)
          }

          await reply(`Menyiapkan jadibot untuk ${formatPhone(number)}, tunggu kode pairingnya ya...`)

          try {
              await startJadibot(number, { sock, jid, prefix: p }, m.sender, 'code')
          } catch (e) {
              await reply(`Gagal memulai jadibot: ${e.message}`)
          }
          return
      }

      if (command === 'stopjadibot') {
          const input = String(text || '').trim()

          if (!input) {
              const list = visibleSessions()
              if (!list.length) return reply(isOwner ? 'Tidak ada sesi jadibot yang aktif saat ini.' : 'Kamu belum punya sesi jadibot yang aktif.')
              return reply(['Pilih sesi jadibot yang mau dihentikan:', [...stopLines(list).split("\n")].join('\n')].filter(Boolean).join('\n\n'))
          }

          const id = /^qr-/i.test(input) ? input.toLowerCase() : normalize(input)

          if (!clones.has(id)) return reply('Tidak ada sesi jadibot aktif untuk nomor itu.')

          const session = listJadibot().find((s) => s.number === id)
          if (!isOwner && session?.requester !== m.sender) return reply('Itu bukan sesi jadibot milikmu.')

          await reply(`Jadibot ${session?.pending ? id : formatPhone(id)} dihentikan dan sesinya dihapus.\n\n▢ ${p}jadibotcode — 📱 Pairing Code\n▢ ${p}jadibotqr — 📷 QR Code`).catch(() => null)
          try {
              await stopJadibot(id)
          } catch (e) {
              console.error(e)
          }
          return
      }

      if (command === 'listjadibot') {
          const list = visibleSessions()
          if (!list.length) {
              return reply(`${isOwner ? 'Tidak ada sesi jadibot yang aktif saat ini.' : 'Kamu belum punya sesi jadibot yang aktif.'}\n\n▢ ${p}jadibotcode — 📱 Pairing Code\n▢ ${p}jadibotqr — 📷 QR Code`)
          }

          const lines = list.map(({ number, startedAt, mode, pending }, i) => {
              const via = mode === 'qr' ? 'QR' : 'pairing code'
              const who = pending ? `${number} (menunggu scan)` : formatPhone(number)
              return `${i + 1}. ${who} — ${via}, aktif ${runtime((Date.now() - startedAt) / 1000)}`
          })

          return reply([`*Jadibot aktif (${list.length}):*\n\n${lines.join('\n')}`, [...stopLines(list).split("\n"), `▢ ${p}jadibotcode — 📱 Tambah Pairing`, `▢ ${p}jadibotqr — 📷 Tambah QR`].join('\n')].filter(Boolean).join('\n\n'))
      }
  }

  handler.command = ['jadibot', 'jadibotcode', 'jadibotqr', 'listjadibot', 'stopjadibot']
  handler.tags = ['premium']
  handler.premium = true

  handler.native = true
  return handler
}

rbRegister("premium/jadibot", feature)

let handler = (m, ctx) => rbRun("premium/jadibot", m, ctx)

handler.command = ['jadibot', 'jadibotcode', 'jadibotqr', 'listjadibot', 'stopjadibot']
handler.tags = ['premium']
handler.premium = true

export default handler
