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
import { rpgCmd, gapleRun } from '../../lib/features/games/rpg/rpg-system.js'

const SUBS = ['join', 'start', 'info', 'hand', 'play', 'draw', 'pass', 'stop']

const ROUTES = {
  'gaple': (A) => {
      const first = String(A.args[0] || '').toLowerCase()
      if (SUBS.includes(first)) { A.args.shift(); A.text = A.args.join(' '); return gapleRun(A, first) }
      return gapleRun(A, 'create')
  },
  'gaple-bot': (A) => gapleRun(A, 'bot'),
  'gaple-draw': (A) => gapleRun(A, 'draw'),
  'gaple-hand': (A) => gapleRun(A, 'hand'),
  'gaple-info': (A) => gapleRun(A, 'info'),
  'gaple-join': (A) => gapleRun(A, 'join'),
  'gaple-pass': (A) => gapleRun(A, 'pass'),
  'gaple-play': (A) => gapleRun(A, 'play'),
  'gaple-start': (A) => gapleRun(A, 'start'),
  'gaple-stop': (A) => gapleRun(A, 'stop')
}

const DESCS = {
  'gaple': 'Buat permainan gaple (domino) di grup',
  'gaple-bot': 'Latihan lawan bot: gaple-bot [1-2] [mudah|normal|sulit]',
  'gaple-draw': 'Ambil kartu dari deck jika buntu',
  'gaple-hand': 'Kirim kartu milikmu ke chat pribadi',
  'gaple-info': 'Panduan bermain gaple',
  'gaple-join': 'Ikut permainan gaple',
  'gaple-pass': 'Lewati giliran jika tidak bisa jalan',
  'gaple-play': 'Mainkan kartu: .gaple-play <nomor> <left/right>',
  'gaple-start': 'Mulai permainan gaple (min. 2 pemain)',
  'gaple-stop': 'Hentikan permainan gaple'
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: true, desc: 'Buat permainan gaple (domino) di grup' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/gaple", feature)

let handler = (m, ctx) => rbRun("boardgame/gaple", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Buat permainan gaple (domino) di grup (10 perintah)'
handler.descriptions = DESCS
handler.group = true

export default handler
