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
import { rpgCmd, caturRun } from '../../lib/features/games/rpg/rpg-system.js'

const ROUTES = {
  'catur': (A) => caturRun(A, 'challenge'),
  'catur-bot': (A) => caturRun(A, 'bot'),
  'catur-analisa': (A) => caturRun(A, 'analisa'),
  'catur-board': (A) => caturRun(A, 'board'),
  'catur-draw': (A) => caturRun(A, 'draw'),
  'catur-hapus': (A) => caturRun(A, 'hapus'),
  'catur-help': (A) => caturRun(A, 'help'),
  'catur-history': (A) => caturRun(A, 'history'),
  'catur-langkah': (A) => caturRun(A, 'langkah'),
  'catur-menyerah': (A) => caturRun(A, 'menyerah'),
  'catur-next': (A) => caturRun(A, 'next'),
  'catur-nilai': (A) => caturRun(A, 'nilai'),
  'catur-notif': (A) => caturRun(A, 'notif'),
  'catur-rank': (A) => caturRun(A, 'rank'),
  'catur-skip': (A) => caturRun(A, 'skip'),
  'catur-skorreset': (A) => caturRun(A, 'skorreset'),
  'catur-status': (A) => caturRun(A, 'status'),
  'catur-terima': (A) => caturRun(A, 'terima'),
  'catur-timer': (A) => caturRun(A, 'timer'),
  'catur-tolak': (A) => caturRun(A, 'tolak'),
  'catur-top10': (A) => caturRun(A, 'top10')
}

const DESCS = {
  'catur': '',
  'catur-bot': 'Lawan bot: catur-bot [mudah|normal|sulit] [kedua]',
  'catur-analisa': '',
  'catur-board': '',
  'catur-draw': '',
  'catur-hapus': '',
  'catur-help': '',
  'catur-history': '',
  'catur-langkah': '',
  'catur-menyerah': '',
  'catur-next': '',
  'catur-nilai': '',
  'catur-notif': '',
  'catur-rank': '',
  'catur-skip': '',
  'catur-skorreset': '',
  'catur-status': '',
  'catur-terima': '',
  'catur-timer': '',
  'catur-tolak': '',
  'catur-top10': ''
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: false, desc: 'Catur' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/catur", feature)

let handler = (m, ctx) => rbRun("boardgame/catur", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Catur (21 perintah)'
handler.descriptions = DESCS
handler.group = false

export default handler
