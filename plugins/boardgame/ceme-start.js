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
import { cmd } from '../../lib/features/games/shared/game-helpers.js'
import { cemeRun } from '../../lib/features/games/card/ceme.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('ceme', 'ceme-start', (A) => cemeRun(A, 'start'), "Bagi kartu", { group: true })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/ceme-start", feature)

let handler = (m, ctx) => rbRun("boardgame/ceme-start", m, ctx)

handler.command = ['ceme-start']
handler.help = ['ceme-start']
handler.tags = ['boardgame']
handler.description = 'Bagi kartu'
handler.group = true

export default handler
