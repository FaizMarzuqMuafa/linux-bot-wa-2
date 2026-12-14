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
import { wrapClassic, oneCommand } from '../../lib/core/plugin-engine.js'
import { sfileSearch, sfileDownload } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const _sfile = (() => {
  let handler = async (m, { conn, text, command }) => {
    if (!text) throw `📦 *SFILE*\n\nCari dan download file dari sfile.co.\n\n*COMMAND:*\n- \`${m.prefix || '.'}sfile\` — Cari file.\n- \`${m.prefix || '.'}sfiledl\` — Download dari link sfile.co.\n\n*PENGGUNAAN:*\n\`${m.prefix || '.'}sfile <kata kunci>\`\n\`${m.prefix || '.'}sfiledl <link>\``

    if (command === 'sfile') {
      const results = await sfileSearch(text)

      if (!results.length) throw 'File tidak ditemukan'

      let msg = '🔎 Hasil pencarian:\n\n'

      results.slice(0, 10).forEach((v, i) => {
        msg += `${i + 1}. ${v.title}\n`
        msg += `📦 ${v.size}\n`
        msg += `🔗 ${v.link}\n\n`
      })

      m.reply(msg)
    }

    if (command === 'sfiledl') {
      if (!text.includes('sfile.co')) throw 'Link tidak valid'

      const { metadata, download } = await sfileDownload(text, true)

      const caption = `📄 Nama: ${metadata.filename}
📦 Tipe: ${metadata.mimetype}
⬇️ Download: ${metadata.download_count}
👤 Author: ${metadata.author_name}`

      await conn.sendFile(m.chat, download, metadata.filename, caption, m)
    }
  }

  handler.help = ['sfile <query>', 'sfiledl <link>']
  handler.tags = ['download']
  handler.command = ['sfile', 'sfiledl']
  handler.limit = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _sfile.tags = ['download']


  const rbPlugin = oneCommand(_sfile, 'sfile')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/sfile", feature)

let handler = (m, ctx) => rbRun("download/sfile", m, ctx)

handler.command = ['sfile', 'sfiledl']
handler.help = ['sfile']
handler.tags = ['download']

export default handler
