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
import { createZip } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  const EXCLUDE_ROOT = [
      'node_modules',
      '.file-backups',
      'session',
      'package-lock.json',
      'yarn.lock',
      '.npm',
      '.cache',
      'sampah',
      'backup-db'
  ]

  const EXCLUDE_ANYWHERE = ['node_modules']
  const EXCLUDE_NESTED = ['database/backup-db', 'database/backup-session', 'database/file-backups', 'database/update-backups', 'database/tmp', 'database/cache']

  function collectFiles(dir, base = '') {
      const files = []

      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          if (!base && EXCLUDE_ROOT.includes(entry.name)) continue
          if (EXCLUDE_ANYWHERE.includes(entry.name)) continue

          const name = base ? `${base}/${entry.name}` : entry.name
          if (EXCLUDE_NESTED.includes(name)) continue
          const fullPath = path.join(dir, entry.name)

          if (entry.isDirectory()) {
              files.push(...collectFiles(fullPath, name))
          } else if (entry.isFile()) {
              files.push({ name, data: fs.readFileSync(fullPath), date: fs.statSync(fullPath).mtime })
          }
      }

      return files
  }

  let handler = async (m, { sock, jid, sender, reply }) => {
      if (m.fromMe) return

      const inGroup = m.isGroup
      const target = inGroup ? sender : jid
      const options = inGroup ? {} : { quoted: m }

      try {
          await sock.sendMessage(target, { text: 'Wait....' }, options)
      } catch {
          return reply('[ ! ] Backup gak bisa dikirim ke chat pribadi kamu. Chat bot di private dulu, lalu ulangi perintahnya.')
      }

      const zipName = `${global.namebot.replace(/\s+/g, '_')}.zip`

      try {
          const files = collectFiles('.')
          if (!files.length) return sock.sendMessage(target, { text: 'Tidak ada file yang bisa dibackup.' }, options)

          await sock.sendMessage(target, {
              document: createZip(files),
              fileName: zipName,
              mimetype: 'application/zip'
          }, options)

          if (inGroup) {
              await sock.sendMessage(jid, {
                  text: `Backup sudah dikirim ke chat pribadi kamu.`,
                  mentions: [sender]
              }, { quoted: m })
          }
      } catch (e) {
          console.error(e)
          await sock.sendMessage(target, { text: 'Backup gagal.' }, options).catch(() => null)
          if (inGroup) await reply('[ ! ] Backup gagal, cek log server.').catch(() => null)
      }
  }

  handler.command = ['backup']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/backup", feature)

let handler = (m, ctx) => rbRun("owner/backup", m, ctx)

handler.command = ['backup']
handler.tags = ['owner']
handler.owner = true

export default handler
