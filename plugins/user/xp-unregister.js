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
import { sukses, gagal } from '../../lib/security/access-control.js'
import { wipeRpgData } from '../../lib/features/games/rpg/rpg-system.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { args, usedPrefix, conn }) => {
    const users = global.db.data.users
    const user = users[m.sender]

    if (!user.registered) return m.reply(gagal('Kamu belum terdaftar.'))

    if (!args[0]) {
      return m.reply(`${`⚠️ *Konfirmasi Unregister*\n\n` +
        `Semua datamu (level, money, item, dll) akan *dihapus dari database* dan tidak bisa dikembalikan. ` +
        `Kamu bisa daftar lagi kapan saja, tapi mulai dari awal.\n\nLanjutkan?`}\n\n▢ ${usedPrefix}unreg yes — ✅ Ya, Hapus Data\n▢ ${usedPrefix}daftar — ❌ Batal`)
    }
    if (args[0].toLowerCase() !== 'yes') return m.reply(gagal('Unregister dibatalkan.'))

    wipeRpgData(m.sender)
    delete users[m.sender]

    return m.reply(`${sukses('Unregister berhasil, datamu sudah dihapus.')}\n\n▢ ${usedPrefix}daftar — 📝 Daftar Lagi`)
  }

  handler.help = ['xp-unregister']
  handler.tags = ['user']
  handler.command = ['xp-unregister', 'unreg']
  handler.register = true

  const rbPlugin = adapt(handler, { category: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/xp-unregister", feature)

let handler = (m, ctx) => rbRun("user/xp-unregister", m, ctx)

handler.command = ['xp-unregister', 'unreg']
handler.help = ['xp-unregister']
handler.tags = ['user']

export default handler
