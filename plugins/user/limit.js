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
import { kartu } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {
  const adalahOwner = (jid) => (global.owners || []).some((o) => jid.includes(Array.isArray(o) ? o[0] : o))

  let handler = async (m, { conn }) => {
    const who = (m.isGroup && m.mentionedJid[0]) || m.sender
    const user = global.db.data.users[who]
    if (!user) throw 'User tidak ditemukan'

    const owner = adalahOwner(who)
    const premium = user.premiumTime >= 1

    const limit = owner || premium ? '∞ Unlimited' : user.limit
    const status = owner ? 'Developer' : premium ? 'Premium' : user.level >= 1000 ? 'Elite' : 'Free User'
    const nama = user.registered ? user.name : conn.getName(who)

    m.reply(kartu('Info User', [
      ['Nama', nama],
      ['Status', status],
      ['Limit', limit],
    ]))
  }

  handler.help = ['limit [@user]']
  handler.tags = ['economy']
  handler.command = /^limit$/i
  handler.limit = false

  const rbPlugin = adapt(handler, { category: 'economy' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/limit", feature)

let handler = (m, ctx) => rbRun("user/limit", m, ctx)

handler.command = ['limit']
handler.help = ['limit [@user]']
handler.tags = ['economy']

export default handler
