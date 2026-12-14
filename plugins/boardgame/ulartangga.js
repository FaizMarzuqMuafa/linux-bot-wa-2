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
import { ulartanggaRun } from '../../lib/features/games/board/ulartangga.js'
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'

const ROUTES = {
  'ulartangga': (A) => ulartanggaRun(A, 'create'),
  'ulartangga-bot': (A) => ulartanggaRun(A, 'bot'),
  'ulartangga-board': (A) => ulartanggaRun(A, 'board'),
  'ulartangga-help': (A) => ulartanggaRun(A, 'help'),
  'ulartangga-join': (A) => ulartanggaRun(A, 'join'),
  'ulartangga-roll': (A) => ulartanggaRun(A, 'roll'),
  'ulartangga-start': (A) => ulartanggaRun(A, 'start'),
  'ulartangga-stop': (A) => ulartanggaRun(A, 'stop')
}

const DESCS = {
  'ulartangga': 'Buat permainan Ular Tangga',
  'ulartangga-bot': 'Latihan lawan bot: ulartangga-bot [1-5]',
  'ulartangga-board': 'Lihat papan',
  'ulartangga-help': 'Aturan',
  'ulartangga-join': 'Gabung',
  'ulartangga-roll': 'Kocok dadu',
  'ulartangga-start': 'Mulai',
  'ulartangga-stop': 'Hentikan'
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: true, desc: 'Buat permainan Ular Tangga' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/ulartangga", feature)

let handler = (m, ctx) => rbRun("boardgame/ulartangga", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Buat permainan Ular Tangga (8 perintah)'
handler.descriptions = DESCS
handler.group = true

export default handler
