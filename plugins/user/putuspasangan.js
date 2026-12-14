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
import { adapt, funStore, endCouple, numsForJid, say, tag, fmt } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    let target = null

    if (m.mentionedJid.length) target = m.mentionedJid[0]
    else if (m.quoted) target = m.quoted.sender
    else if (text) {
      const nomor = text.replace(/[^0-9]/g, '')
      if (nomor) target = nomor + '@s.whatsapp.net'
    }

    if (!target) {
      return m.reply(
  `Contoh penggunaan:

${usedPrefix + command} @user

${usedPrefix + command} 6281234567890

Atau reply target:

${usedPrefix + command}`
      )
    }

    const fun = funStore()
    const num = numsForJid(fun, target).find(n => fun.pacar[n])
    if (!num) return m.reply('❌ User tersebut tidak memiliki pasangan.')

    const res = endCouple(fun, num)
    global.db.fun = fun

    say(conn, m,
  `💔 *PASANGAN BERHASIL DIPUTUSKAN*

${tag(target)} 💔 ${tag(res.entry.with)}

Hubungan mereka telah diputuskan oleh Owner.${res.refund ? `\n💰 Tabungan bersama ${fmt(res.refund)} dibagi dua.` : ''}`,
      [target, res.entry.with])
  }

  handler.help = ['putuspasangan']
  handler.tags = ['owner']
  handler.command = ['putuspasangan']
  handler.owner = true

  const rbPlugin = adapt(handler, { category: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/putuspasangan", feature)

let handler = (m, ctx) => rbRun("user/putuspasangan", m, ctx)

handler.command = ['putuspasangan']
handler.help = ['putuspasangan']
handler.tags = ['user']
handler.owner = true

export default handler
