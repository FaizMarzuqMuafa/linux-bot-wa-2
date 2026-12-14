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
import { sukses, gagal, contoh } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { args, usedPrefix, command }) => {
    const target = m.mentionedJid?.[0] || m.quoted?.sender
    const jumlah = parseInt(args[0])

    if (!target) return m.reply(contoh(`${usedPrefix + command} @tag 500`))
    if (!jumlah || isNaN(jumlah)) return m.reply(gagal('Masukkan jumlah EXP yang valid!'))

    const users = (global.db.data.users ||= {})
    users[target] ||= { money: 0, exp: 0 }
    users[target].exp = (users[target].exp || 0) + jumlah

    m.reply(sukses(`Berhasil menambah *${jumlah} EXP* ✨\nke @${target.split('@')[0]}`), { mentions: [target] })
  }

  handler.help = ['addexp @user jumlah']
  handler.tags = ['owner']
  handler.command = /^addexp$/i
  handler.owner = true

  const rbPlugin = adapt(handler, { category: 'owner' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("owner/addexp", feature)

let handler = (m, ctx) => rbRun("owner/addexp", m, ctx)

handler.command = ['addexp']
handler.help = ['addexp @user jumlah']
handler.tags = ['owner']
handler.owner = true

export default handler
