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
import { createHash } from 'crypto'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m) => {
    const sn = createHash('md5').update(m.sender).digest('hex')
    m.reply(kartu('Serial Number', [['SN', sn]], 'Simpan baik-baik, jangan dikasih ke orang lain!'))
  }

  handler.help = ['xp-ceksn']
  handler.tags = ['user']
  handler.command = ['xp-ceksn']
  handler.register = true

  const rbPlugin = adapt(handler, { category: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/xp-ceksn", feature)

let handler = (m, ctx) => rbRun("user/xp-ceksn", m, ctx)

handler.command = ['xp-ceksn']
handler.help = ['xp-ceksn']
handler.tags = ['user']

export default handler
