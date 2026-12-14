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
import { adapt } from '../../lib/core/plugin-engine.js'
import { menfessIsi, cfg } from '../../lib/core/global-features.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, usedPrefix }) => {
      const user = global.db.data.users[m.sender]
      const nama = String(text || '').trim()
      if (!nama) return m.reply(`Samaran saat ini: *${user.menfessNama || 'Seseorang'}*\n\nUbah: *${usedPrefix}samaranmenfess Bintang Malam*\nHapus: *${usedPrefix}samaranmenfess hapus*`)
      if (/^(hapus|reset|off)$/i.test(nama)) {
          delete user.menfessNama
          return m.reply('Samaran dihapus, menfess-mu tampil sebagai *Seseorang*.')
      }
      if (nama.length > 20) return m.reply('Samaran maksimal 20 karakter.')
      if (/[*_~`\n]/.test(nama)) return m.reply('Samaran tidak boleh memakai karakter format (* _ ~ `).')
      const salah = menfessIsi(nama, { ...cfg('menfess'), maxPanjang: 20 })
      if (salah) return m.reply(salah)
      user.menfessNama = nama
      return m.reply(`✅ Samaran diatur: *${nama}*\nMenfess berikutnya tampil dari *${nama}* (identitas aslimu tetap tersembunyi).`)
  }

  handler.help = ['samaranmenfess nama']
  handler.tags = ['menfess']
  handler.command = ['samaranmenfess', 'setsamaran']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'menfess' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("menfess/samaranmenfess", feature)

let handler = (m, ctx) => rbRun("menfess/samaranmenfess", m, ctx)

handler.command = ['samaranmenfess', 'setsamaran']
handler.help = ['samaranmenfess nama']
handler.tags = ['menfess']

export default handler
