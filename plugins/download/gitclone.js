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

const feature = async ({ rbG, rbLib }) => {
  const _gitclone = (() => {
  const regex = /(?:https|git)(?::\/\/|@)github\.com[\/:]([^\/:]+)\/(.+)/i
  var handler = async (m, { conn, args, usedPrefix, command }) => {
      if (!args[0]) throw `🐙 *GIT CLONE*\n\nDownload repository GitHub sebagai ZIP.\n\n*COMMAND:*\n- \`${usedPrefix}gitclone\` — Download repository GitHub sebagai ZIP.\n\n*PENGGUNAAN:*\n\`${usedPrefix}gitclone https://github.com/user/repo\``
      if (!regex.test(args[0])) throw 'Url Tidak Valid! '
      let [_, user, repo] = args[0].match(regex) || []
      repo = repo.split(/[\/?#]/)[0].replace(/\.git$/, '')
      let url = `https://api.github.com/repos/${user}/${repo}/zipball`
      let head = await fetch(url, { method: 'HEAD' })
      let disposition = head.headers.get('content-disposition')
      if (!head.ok || !disposition) throw 'Repo tidak ditemukan atau bersifat private!'
      let filename = disposition.match(/attachment; filename=(.*)/)?.[1] || `${repo}.zip`
      await m.reply(`D o w n l o a d i n g. . .`)
      await conn.sendFile(m.chat, url, filename, null, m)
  }
  handler.help = ['gitclone'].map(v => v + ' <url>')
  handler.tags = ['download']
  handler.command = ['gitclone']
  handler.limit = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _gitclone.tags = ['download']


  const rbPlugin = oneCommand(_gitclone, 'gitclone')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/gitclone", feature)

let handler = (m, ctx) => rbRun("download/gitclone", m, ctx)

handler.command = ['gitclone']
handler.help = ['gitclone']
handler.tags = ['download']

export default handler
