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
import { monopoliRun } from '../../lib/features/games/board/monopoli.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('monopoli', 'monopoli-lewat', (A) => monopoliRun(A, 'lewat'), "Lewati pembelian", { group: true })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/monopoli-lewat", feature)

let handler = (m, ctx) => rbRun("boardgame/monopoli-lewat", m, ctx)

handler.command = ['monopoli-lewat']
handler.help = ['monopoli-lewat']
handler.tags = ['boardgame']
handler.description = 'Lewati pembelian'
handler.group = true

export default handler
