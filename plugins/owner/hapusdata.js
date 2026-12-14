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
import { rpgStore } from '../../lib/core/plugin-engine.js'
import { DEFAULTS, saveDB } from '../../lib/data/database.js'
import { buildDbZip, saveLocalBackup } from '../../lib/system/db-backup.js'

const feature = async ({ rbG, rbLib }) => {
  const pending = (global.__hapusdata ||= new Map())

  let handler = async (m, { text, prefix, reply, sender }) => {
      const confirm = /^(ya|yes|confirm)$/i.test(String(text || '').trim())

      if (!confirm) {
          pending.set(sender, Date.now())
          const users = Object.keys(rpgStore().users || {}).length
          const groups = Object.keys(global.db.groups || {}).length
          return reply(`⚠️ *HAPUS DATA*\n\nIni akan mengosongkan data user, grup, premium, ban, reminder, dan data RPG.\nUser : ${users}\nGrup : ${groups}\nData toko, sewa, dan alat tidak disentuh. Backup otomatis dibuat sebelum reset.\n\nKetik *${prefix}hapusdata ya* dalam 60 detik untuk melanjutkan.`)
      }

      const at = pending.get(sender)
      pending.delete(sender)
      if (!at || Date.now() - at > 60000) return reply(`Tidak ada permintaan aktif atau sudah kedaluwarsa. Ketik *${prefix}hapusdata* dulu.`)

      const built = buildDbZip('sebelum-reset')
      if (!built) return reply('Backup gagal dibuat, reset dibatalkan.')
      saveLocalBackup(built.zip, built.fileName)

      const keepOwners = Array.isArray(global.db.owners) ? [...global.db.owners] : []
      for (const name of ['bot', 'rpg']) {
          for (const [key, value] of Object.entries(DEFAULTS[name])) global.db[key] = JSON.parse(JSON.stringify(value))
      }
      global.db.owners = keepOwners
      saveDB(global.db)

      return reply(`🗑️ *DATA DIRESET*\n\nBackup : ${built.fileName}\n\nRestart bot supaya data tersinkron. Backup bisa dikembalikan dengan restoredb.`)
  }

  handler.command = ['hapusdata', 'resetdata', 'cleardata', 'wipedata', 'resetdb', 'cleardb', 'wipedb']
  handler.help = ['hapusdata', 'hapusdata ya']
  handler.tags = ['owner']
  handler.owner = true
  handler.native = true
  return handler
}

rbRegister("owner/hapusdata", feature)

let handler = (m, ctx) => rbRun("owner/hapusdata", m, ctx)

handler.command = ['hapusdata', 'resetdata', 'cleardata', 'wipedata', 'resetdb', 'cleardb', 'wipedb']
handler.help = ['hapusdata', 'hapusdata ya']
handler.tags = ['owner']
handler.owner = true

export default handler
