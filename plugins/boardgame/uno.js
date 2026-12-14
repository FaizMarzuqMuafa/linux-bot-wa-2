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
import { rpgCmd, unoRun } from '../../lib/features/games/rpg/rpg-system.js'

const SUBS = ['info', 'join', 'start', 'stop', 'hand', 'card', 'play', 'draw', 'pass', 'color']

const ROUTES = {
  'uno': (A) => {
      const first = String(A.args[0] || '').toLowerCase()
      if (SUBS.includes(first)) { A.args.shift(); A.text = A.args.join(' '); return unoRun(A, first) }
      return unoRun(A, 'create')
  },
  'uno-bot': (A) => unoRun(A, 'bot'),
  'uno-card': (A) => unoRun(A, 'card'),
  'uno-color': (A) => unoRun(A, 'color'),
  'uno-hand': (A) => unoRun(A, 'hand'),
  'uno-info': (A) => unoRun(A, 'info'),
  'uno-join': (A) => unoRun(A, 'join'),
  'uno-pass': (A) => unoRun(A, 'pass'),
  'uno-play': (A) => unoRun(A, 'play'),
  'uno-start': (A) => unoRun(A, 'start'),
  'uno-stop': (A) => unoRun(A, 'stop')
}

const DESCS = {
  'uno': 'Buat permainan UNO di grup (sub: draw)',
  'uno-bot': 'Latihan lawan bot: uno-bot [1-3] [mudah|normal|sulit]',
  'uno-card': 'Lihat gambar kartu: .uno-card <nomor>',
  'uno-color': 'Pilih warna setelah wild: .uno-color <red|yellow|green|blue>',
  'uno-hand': 'Kirim kartu milikmu ke chat pribadi',
  'uno-info': 'Panduan bermain UNO',
  'uno-join': 'Ikut permainan UNO',
  'uno-pass': 'Lewati giliran',
  'uno-play': 'Mainkan kartu: .uno-play <nomor>',
  'uno-start': 'Mulai permainan UNO (min. 2 pemain)',
  'uno-stop': 'Hentikan permainan UNO'
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: true, desc: 'Buat permainan UNO di grup (sub: draw)' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/uno", feature)

let handler = (m, ctx) => rbRun("boardgame/uno", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Buat permainan UNO di grup (sub: draw) (11 perintah)'
handler.descriptions = DESCS
handler.group = true

export default handler
