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


const feature = async ({ rbG, rbLib }) => {  const META_AI = '867051314767696@bot'

  let handler = async (m, { sock, jid, command, isBotAdmin }) => {
      const add = command === 'addai'

      if (!add && !isBotAdmin) return m.reply('Bot harus jadi admin grup dulu untuk menjalankan fitur ini.')

      try {
          await sock.groupParticipantsUpdate(jid, [META_AI], add ? 'add' : 'remove')
          await m.reply(add ? 'Sukses add Meta AI ke grup.' : 'Sukses mengeluarkan Meta AI dari grup.')
      } catch (e) {
          console.error(e)
          const msg = String(e?.message || e)
          if (/not-authorized|forbidden|403/i.test(msg)) {
              return m.reply(add
                  ? 'Gagal: bot tidak punya izin menambah anggota. Jadikan bot admin dulu, atau aktifkan izin "semua anggota boleh tambah anggota" di pengaturan grup.'
                  : 'Bot harus jadi admin grup dulu untuk menjalankan fitur ini.')
          }
          await m.reply(`Gagal ${add ? 'add' : 'mengeluarkan'} Meta AI: ${msg}`)
      }
  }

  handler.command = ['addai', 'delai']
  handler.tags = ['ai']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("ai/add-ai", feature)

let handler = (m, ctx) => rbRun("ai/add-ai", m, ctx)

handler.command = ['addai', 'delai']
handler.tags = ['ai']
handler.group = true
handler.admin = true

export default handler
