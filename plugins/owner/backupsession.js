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
import fs from 'fs'
import path from 'path'
import { backupSessionNow } from '../../lib/system/session-backup.js'
import { formatBytes } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { reply }) => {
      const target = backupSessionNow()
      if (!target) return reply('Backup gagal. Folder session atau creds.json tidak ditemukan.')
      const size = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((sum, e) => {
          const p = path.join(dir, e.name)
          return sum + (e.isDirectory() ? size(p) : fs.statSync(p).size)
      }, 0)
      return reply(`💾 *BACKUP SESSION*\n\nLokasi : ${target}\nUkuran : ${formatBytes(size(target))}\nBackup tersimpan : ${fs.readdirSync(path.dirname(target)).length}\n\nBackup lama di luar batas terakhir dihapus otomatis.`)
  }

  handler.command = ['backupsession', 'backupsesi', 'bckpsession', 'sessionbackup']
  handler.help = ['backupsession']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/backupsession", feature)

let handler = (m, ctx) => rbRun("owner/backupsession", m, ctx)

handler.command = ['backupsession', 'backupsesi', 'bckpsession', 'sessionbackup']
handler.help = ['backupsession']
handler.tags = ['owner']
handler.owner = true

export default handler
