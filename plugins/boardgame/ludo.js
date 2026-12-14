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
import { ludoRun } from '../../lib/features/games/board/ludo.js'
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'

const ROUTES = {
  'ludo': (A) => ludoRun(A, 'create'),
  'ludo-bot': (A) => ludoRun(A, 'bot'),
  'ludo-board': (A) => ludoRun(A, 'board'),
  'ludo-help': (A) => ludoRun(A, 'help'),
  'ludo-join': (A) => ludoRun(A, 'join'),
  'ludo-move': (A) => ludoRun(A, 'move'),
  'ludo-roll': (A) => ludoRun(A, 'roll'),
  'ludo-start': (A) => ludoRun(A, 'start'),
  'ludo-stop': (A) => ludoRun(A, 'stop')
}

const DESCS = {
  'ludo': 'Buat permainan Ludo',
  'ludo-bot': 'Latihan lawan bot: ludo-bot [1-3] [mudah|normal|sulit]',
  'ludo-board': 'Lihat papan',
  'ludo-help': 'Aturan Ludo',
  'ludo-join': 'Gabung Ludo',
  'ludo-move': 'Jalankan bidak',
  'ludo-roll': 'Kocok dadu',
  'ludo-start': 'Mulai Ludo',
  'ludo-stop': 'Hentikan Ludo'
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: true, desc: 'Buat permainan Ludo' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/ludo", feature)

let handler = (m, ctx) => rbRun("boardgame/ludo", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Buat permainan Ludo (9 perintah)'
handler.descriptions = DESCS
handler.group = true

export default handler
