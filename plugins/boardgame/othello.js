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
import { othelloRun } from '../../lib/features/games/board/othello.js'
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'

const ROUTES = {
  'othello': (A) => othelloRun(A, 'create'),
  'othello-bot': (A) => othelloRun(A, 'bot'),
  'othello-board': (A) => othelloRun(A, 'board'),
  'othello-draw': (A) => othelloRun(A, 'draw'),
  'othello-help': (A) => othelloRun(A, 'help'),
  'othello-hint': (A) => othelloRun(A, 'hint'),
  'othello-history': (A) => othelloRun(A, 'history'),
  'othello-langkah': (A) => othelloRun(A, 'langkah'),
  'othello-menyerah': (A) => othelloRun(A, 'menyerah'),
  'othello-rank': (A) => othelloRun(A, 'rank'),
  'othello-skor': (A) => othelloRun(A, 'skor'),
  'othello-terima': (A) => othelloRun(A, 'terima'),
  'othello-timer': (A) => othelloRun(A, 'timer'),
  'othello-tolak': (A) => othelloRun(A, 'tolak'),
  'othello-top10': (A) => othelloRun(A, 'top10')
}

const DESCS = {
  'othello': 'Tantang pemain main Othello',
  'othello-bot': 'Lawan bot: othello-bot [mudah|normal|sulit] [kedua]',
  'othello-board': 'Lihat papan',
  'othello-draw': 'Tawarkan/terima seri',
  'othello-help': 'Aturan & panduan',
  'othello-hint': 'Petunjuk langkah legal',
  'othello-history': 'Riwayat permainan',
  'othello-langkah': 'Jalankan langkah',
  'othello-menyerah': 'Menyerah',
  'othello-rank': 'Peringkat Elo kamu',
  'othello-skor': 'Skor sekarang',
  'othello-terima': 'Terima tantangan',
  'othello-timer': 'Atur batas waktu per langkah',
  'othello-tolak': 'Tolak/batalkan tantangan',
  'othello-top10': 'Top 10 pemain'
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: true, desc: 'Tantang pemain main Othello' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/othello", feature)

let handler = (m, ctx) => rbRun("boardgame/othello", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Tantang pemain main Othello (15 perintah)'
handler.descriptions = DESCS
handler.group = true

export default handler
