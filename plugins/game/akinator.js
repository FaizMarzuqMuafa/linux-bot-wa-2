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
import { runAkinator } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const handler = (m, ctx) => runAkinator(m, ctx)

  handler.tags = ['game']
  handler.command = ['akinator']

  handler.native = true
  return handler
}

rbRegister("game/akinator", feature)

let handler = (m, ctx) => rbRun("game/akinator", m, ctx)

handler.command = ['akinator']
handler.tags = ['game']

export default handler
