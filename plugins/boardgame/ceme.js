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
import { cemeRun } from '../../lib/features/games/card/ceme.js'
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'

const ROUTES = {
  'ceme': (A) => cemeRun(A, 'create'),
  'ceme-hand': (A) => cemeRun(A, 'hand'),
  'ceme-help': (A) => cemeRun(A, 'help'),
  'ceme-hit': (A) => cemeRun(A, 'hit'),
  'ceme-join': (A) => cemeRun(A, 'join'),
  'ceme-open': (A) => cemeRun(A, 'open'),
  'ceme-stand': (A) => cemeRun(A, 'stand'),
  'ceme-start': (A) => cemeRun(A, 'start'),
  'ceme-stop': (A) => cemeRun(A, 'stop')
}

const DESCS = {
  'ceme': 'Buka meja Ceme (jadi bandar)',
  'ceme-hand': 'Kirim ulang kartu',
  'ceme-help': 'Aturan ceme',
  'ceme-hit': 'Tambah kartu',
  'ceme-join': 'Lawan bandar',
  'ceme-open': 'Buka kartu',
  'ceme-stand': 'Cukup',
  'ceme-start': 'Bagi kartu',
  'ceme-stop': 'Batalkan meja'
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: true, desc: 'Buka meja Ceme (jadi bandar)' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/ceme", feature)

let handler = (m, ctx) => rbRun("boardgame/ceme", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Buka meja Ceme (jadi bandar) (9 perintah)'
handler.descriptions = DESCS
handler.group = true

export default handler
