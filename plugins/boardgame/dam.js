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
import { damRun } from '../../lib/features/games/board/dam.js'
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'

const ROUTES = {
  'dam': (A) => damRun(A, 'create'),
  'dam-bot': (A) => damRun(A, 'bot'),
  'dam-board': (A) => damRun(A, 'board'),
  'dam-draw': (A) => damRun(A, 'draw'),
  'dam-help': (A) => damRun(A, 'help'),
  'dam-history': (A) => damRun(A, 'history'),
  'dam-langkah': (A) => damRun(A, 'langkah'),
  'dam-menyerah': (A) => damRun(A, 'menyerah'),
  'dam-rank': (A) => damRun(A, 'rank'),
  'dam-terima': (A) => damRun(A, 'terima'),
  'dam-timer': (A) => damRun(A, 'timer'),
  'dam-tolak': (A) => damRun(A, 'tolak'),
  'dam-top10': (A) => damRun(A, 'top10')
}

const DESCS = {
  'dam': 'Tantang pemain main Dam',
  'dam-bot': 'Lawan bot: dam-bot [mudah|normal|sulit] [kedua]',
  'dam-board': 'Lihat papan',
  'dam-draw': 'Tawarkan/terima seri',
  'dam-help': 'Aturan & panduan',
  'dam-history': 'Riwayat permainan',
  'dam-langkah': 'Jalankan langkah',
  'dam-menyerah': 'Menyerah',
  'dam-rank': 'Peringkat Elo kamu',
  'dam-terima': 'Terima tantangan',
  'dam-timer': 'Atur batas waktu per langkah',
  'dam-tolak': 'Tolak/batalkan tantangan',
  'dam-top10': 'Top 10 pemain'
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: true, desc: 'Tantang pemain main Dam' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/dam", feature)

let handler = (m, ctx) => rbRun("boardgame/dam", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Tantang pemain main Dam (13 perintah)'
handler.descriptions = DESCS
handler.group = true

export default handler
