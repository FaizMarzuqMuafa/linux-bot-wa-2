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
import { numOf } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const parts = String(text || '').split('|').map(v => v.trim())
      if (parts.length < 2 || !parts[0]) {
          return reply(`*▢ BUAT GRUP*\n${prefix}buatgrup Nama Grup | 628xxx,628yyy\n${prefix}buatgrup Nama Grup | 628xxx,628yyy | 60\n\nNomor dipisah koma. Durasi (menit) opsional: setelah waktunya habis bot mengeluarkan semua member lalu keluar dari grup.`)
      }

      const name = parts[0]
      if (name.length < 2) return reply('Nama grup minimal 2 karakter.')

      const members = [...new Set(parts[1].split(/[,;\s]+/).map(n => n.replace(/\D/g, '').replace(/^0/, '62')).filter(n => n.length >= 8))].map(n => `${n}@s.whatsapp.net`)
      if (!members.length) return reply('Masukkan minimal 1 nomor peserta.')

      const minutes = parts[2] ? parseInt(parts[2].replace(/\D/g, ''), 10) : 0
      const ms = Number.isFinite(minutes) && minutes > 0 ? minutes * 60 * 1000 : 0

      try {
          const group = await sock.groupCreate(name, members)
          await reply(`✅ *GRUP DIBUAT*\n\nNama    : ${name}\nID      : ${group.id}\nPeserta : ${members.length}${ms ? `\nAktif   : ${minutes} menit, lalu dibubarkan otomatis` : ''}`)

          if (ms) {
              setTimeout(async () => {
                  try {
                      const meta = await sock.groupMetadata(group.id)
                      const me = numOf(sock.user?.id)
                      const kick = meta.participants.map(p => p.id).filter(id => numOf(id) !== me)
                      await sock.sendMessage(group.id, { text: '⏳ Masa aktif grup habis. Sampai jumpa!' })
                      if (kick.length) await sock.groupParticipantsUpdate(group.id, kick, 'remove')
                      await sock.groupLeave(group.id)
                  } catch (e) {
                      console.error('[buatgrup]', e?.message || e)
                  }
              }, ms)
          }
      } catch (e) {
          return reply(`Gagal membuat grup: ${e?.message || e}`)
      }
  }

  handler.command = ['buatgrup', 'creategroup', 'newgroup']
  handler.help = ['buatgrup <nama> | <nomor1,nomor2> | <durasi menit>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/buatgrup", feature)

let handler = (m, ctx) => rbRun("owner/buatgrup", m, ctx)

handler.command = ['buatgrup', 'creategroup', 'newgroup']
handler.help = ['buatgrup <nama> | <nomor1,nomor2> | <durasi menit>']
handler.tags = ['owner']
handler.owner = true

export default handler
