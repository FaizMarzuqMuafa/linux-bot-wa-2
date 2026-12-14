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
import { cfg, store } from '../../lib/core/global-features.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m) => {
      const c = cfg('menfess')
      const k = store()
      if (!c.on) return m.reply('Fitur menfess sedang dimatikan.')
      const aktif = !k.menfessBlock[m.sender]
      k.menfessBlock[m.sender] = aktif
      if (!aktif) delete k.menfessBlock[m.sender]
      global.db.kaguya = k
      return m.reply(aktif
          ? 'Oke, kamu tidak akan menerima menfess lagi.\nKetik perintah yang sama untuk membukanya kembali.'
          : 'Menfess untukmu dibuka lagi~')
  }

  handler.help = ['tolakmenfess']
  handler.tags = ['menfess']
  handler.command = ['tolakmenfess']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'menfess' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("menfess/tolakmenfess", feature)

let handler = (m, ctx) => rbRun("menfess/tolakmenfess", m, ctx)

handler.command = ['tolakmenfess']
handler.help = ['tolakmenfess']
handler.tags = ['menfess']

export default handler
