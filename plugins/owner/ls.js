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
import { formatBytes } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, reply }) => {
      const base = process.cwd()
      const input = String(text || '').trim() || '.'
      const target = path.resolve(base, input)
      if (target !== base && !target.startsWith(base + path.sep)) return reply('Path di luar folder bot tidak diizinkan.')
      if (!fs.existsSync(target)) return reply(`Path tidak ditemukan: ${input}`)

      const rel = path.relative(base, target) || '.'
      const stat = fs.statSync(target)
      if (!stat.isDirectory()) return reply(`📄 *FILE*\n\nNama   : ${path.basename(target)}\nPath   : ${rel}\nUkuran : ${formatBytes(stat.size)}`)

      const folders = []
      const files = []
      for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
          if (entry.isDirectory()) folders.push(entry.name)
          else files.push({ name: entry.name, size: (() => { try { return fs.statSync(path.join(target, entry.name)).size } catch { return 0 } })() })
      }
      folders.sort((a, b) => a.localeCompare(b))
      files.sort((a, b) => a.name.localeCompare(b.name))

      const out = [`📂 *${rel}*`, `Folder : ${folders.length} | File : ${files.length}`, '', ...folders.map(f => `📁 ${f}/`), ...files.map(f => `📄 ${f.name} (${formatBytes(f.size)})`)].join('\n')
      return reply(out.length > 3900 ? `${out.slice(0, 3900)}\n... (terpotong)` : out)
  }

  handler.command = ['ls', 'dir', 'listfile']
  handler.help = ['ls [folder]']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/ls", feature)

let handler = (m, ctx) => rbRun("owner/ls", m, ctx)

handler.command = ['ls', 'dir', 'listfile']
handler.help = ['ls [folder]']
handler.tags = ['owner']
handler.owner = true

export default handler
