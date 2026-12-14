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

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text }) => {
    const db = global.db?.data?.users
    if (!db) return m.reply('❌ DB tidak ditemukan')

    if (!text) {
      return m.reply('❌ Contoh: setbirthday 25-12-2005')
    }

    const parts = text.split('-').map(Number)

    if (parts.length < 2) {
      return m.reply('❌ Format: DD-MM-YYYY')
    }

    const [d, mth, y] = parts

    if (!d || !mth || d > 31 || mth > 12) {
      return m.reply('❌ Format tidak valid')
    }

    if (!db[m.sender]) db[m.sender] = {}

    db[m.sender].birthday = y
      ? `${d}-${mth}-${y}`
      : `${d}-${mth}`

    m.reply(`🎉 Birthday tersimpan!\n📅 ${db[m.sender].birthday}`)
  }

  handler.help = ['setbirthday']
  handler.tags = ['user']
  handler.command = /^setbirthday$/i

  const rbPlugin = adapt(handler, { category: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/setbirthday", feature)

let handler = (m, ctx) => rbRun("user/setbirthday", m, ctx)

handler.command = ['setbirthday']
handler.help = ['setbirthday']
handler.tags = ['user']

export default handler
