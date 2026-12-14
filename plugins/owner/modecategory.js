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
import { fileURLToPath } from 'url'
import { botModeOn } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url))
  const pluginsDir = path.join(__dirname, '../../plugins')

  function listCategories() {
      try {
          return fs.readdirSync(pluginsDir, { withFileTypes: true })
              .filter(d => d.isDirectory())
              .map(d => d.name)
              .sort()
      } catch {
          return []
      }
  }

  // Tulis global.modeCategory ke config.js (mendukung string maupun array)
  function saveBotMode(value) {
      const file = path.join(process.cwd(), 'config.js')
      const literal = Array.isArray(value)
          ? `[${value.map(v => JSON.stringify(v)).join(', ')}]`
          : JSON.stringify(value)
      const src = fs.readFileSync(file, 'utf8')
      const re = /^(global\.modeCategory\s*=\s*).*$/m
      const next = re.test(src)
          ? src.replace(re, (_, head) => head + literal)
          : `${src.trimEnd()}\nglobal.modeCategory = ${literal}\n`
      fs.writeFileSync(file, next, 'utf8')
      global.modeCategory = value
  }

  let handler = async (m, { reply, text, prefix, command }) => {
      const arg = String(text || '').trim().toLowerCase()
      const active = botModeOn()
      const current = active ? active.join(', ') : 'all'

      if (!arg) {
          const cats = listCategories()
          return reply(
              `･ﾟ✦ *MODE BOT*\n\n` +
              `Mode saat ini: *${current}*\n` +
              (active
                  ? `Selain owner, cuma kategori *${current}* yang bisa dipakai & kelihatan.\n\n`
                  : `Semua kategori aktif untuk semua orang.\n\n`) +
              `*Cara pakai:*\n` +
              `${prefix}${command} <kategori>  — aktifkan mode khusus kategori itu\n` +
              `${prefix}${command} store group owner  — bisa banyak kategori sekaligus\n` +
              `${prefix}${command} all  — matikan mode, balik normal\n\n` +
              `*Kategori tersedia:*\n${cats.map(c => `• ${c}`).join('\n')}`
          )
      }

      if (['all', 'off', 'normal'].includes(arg)) {
          saveBotMode('all')
          return reply('･ﾟ✦ Mode bot dikembalikan ke *all* (semua kategori aktif untuk semua orang).')
      }

      const picked = [...new Set(arg.split(/[,\s]+/).filter(Boolean))]
      if (picked.includes('all')) {
          saveBotMode('all')
          return reply('･ﾟ✦ Mode bot dikembalikan ke *all* (semua kategori aktif untuk semua orang).')
      }

      const cats = listCategories()
      const unknown = picked.filter(c => !cats.includes(c))
      if (unknown.length) {
          return reply(
              `Kategori *${unknown.join(', ')}* tidak ditemukan.\n\n` +
              `Kategori tersedia:\n${cats.map(c => `• ${c}`).join('\n')}`
          )
      }

      saveBotMode(picked.length === 1 ? picked[0] : picked)
      return reply(
          `･ﾟ✦ Mode bot diubah ke *${picked.join(', ')}*.\n\n` +
          `Selain owner, sekarang cuma command/menu kategori *${picked.join(', ')}* yang bisa dipakai dan kelihatan.\n` +
          `Ketik ${prefix}${command} all buat balikin ke normal.`
      )
  }

  handler.command = ['modecategory']
  handler.help = ['modecategory', 'modecategory <kategori...>', 'modecategory all']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/modecategory", feature)

let handler = (m, ctx) => rbRun("owner/modecategory", m, ctx)

handler.command = ['modecategory']
handler.help = ['modecategory', 'modecategory <kategori...>', 'modecategory all']
handler.tags = ['owner']
handler.owner = true

export default handler
