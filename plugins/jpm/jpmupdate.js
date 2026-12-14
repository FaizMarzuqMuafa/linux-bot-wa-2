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
import { jpmGroups, jpmCfg, jpmLoop } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply, example }) => {
      if (!text) return example('v3.0 | ✨ Fitur Baru:\\n- Anime\\n- Dokumen   (pakai \\n untuk baris baru)')
      if (global.__jpmRunning) return reply('❌ JPM sedang berjalan. Ketik *stopjpm* untuk menghentikan.')

      let version = global.versi || 'v1.0'
      let changelog = text
      if (text.includes('|')) {
          const [v, ...rest] = text.split('|')
          version = v.trim() || version
          changelog = rest.join('|').trim()
      }
      if (!changelog) return reply('❌ Changelog tidak boleh kosong.')

      const groups = await jpmGroups(sock)
      if (!groups.length) return reply('❌ Tidak ada grup yang bisa dituju.')

      const tanggal = new Date().toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'long', year: 'numeric' })
      const botName = global.namebot || 'Kaguya'
      const pesan = `🚀 *UPDATE !! | ${version}*\n\n📅 *Tanggal:* ${tanggal}\n\n*CHANGELOG:*\n${changelog.replace(/\\n/g, '\n')}\n\n*CATATAN TERBARU:*\n> 💡 Ketik *${prefix}menu* untuk melihat fitur-fitur ini.\n> 📢 _Terima kasih telah menggunakan ${botName}_`

      const contextInfo = global.saluran?.id
          ? { forwardingScore: 9999, isForwarded: true, forwardedNewsletterMessageInfo: { newsletterJid: global.saluran?.id, newsletterName: global.saluran?.name || botName, serverMessageId: 127 } }
          : undefined
      const delay = jpmCfg().delayJpm
      await reply(`*▢ JPM UPDATE*\n• Versi : ${version}\n• Target : ${groups.length} grup\n• Delay : ${delay}ms`)

      const { ok, fail } = await jpmLoop(groups, delay, g => sock.sendMessage(g.id, { text: pesan, ...(contextInfo ? { contextInfo } : {}) }))
      return reply(`*▢ JPM UPDATE SELESAI*\n• Berhasil : ${ok} grup\n• Gagal : ${fail} grup`)
  }

  handler.command = ['jpmupdate', 'updatejpm', 'broadcastupdate', 'shareupdate']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/jpmupdate", feature)

let handler = (m, ctx) => rbRun("jpm/jpmupdate", m, ctx)

handler.command = ['jpmupdate', 'updatejpm', 'broadcastupdate', 'shareupdate']
handler.tags = ['jpm']
handler.owner = true

export default handler
