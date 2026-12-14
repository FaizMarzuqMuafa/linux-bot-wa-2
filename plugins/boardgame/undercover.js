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
import { undercoverRun } from '../../lib/features/games/party/undercover.js'
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'

const ROUTES = {
  'undercover': (A) => undercoverRun(A, 'create'),
  'undercover-help': (A) => undercoverRun(A, 'help'),
  'undercover-hint': (A) => undercoverRun(A, 'hint'),
  'undercover-join': (A) => undercoverRun(A, 'join'),
  'undercover-start': (A) => undercoverRun(A, 'start'),
  'undercover-status': (A) => undercoverRun(A, 'status'),
  'undercover-stop': (A) => undercoverRun(A, 'stop'),
  'undercover-vote': (A) => undercoverRun(A, 'vote'),
  'undercover-word': (A) => undercoverRun(A, 'word')
}

const DESCS = {
  'undercover': 'Buat permainan Undercover',
  'undercover-help': 'Aturan',
  'undercover-hint': 'Beri petunjuk',
  'undercover-join': 'Gabung',
  'undercover-start': 'Mulai',
  'undercover-status': 'Status permainan',
  'undercover-stop': 'Hentikan',
  'undercover-vote': 'Voting',
  'undercover-word': 'Kata rahasiamu (chat pribadi)'
}
const GROUP_ONLY = new Set(['undercover', 'undercover-help', 'undercover-hint', 'undercover-join', 'undercover-start', 'undercover-status', 'undercover-stop', 'undercover-vote'])
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    if (GROUP_ONLY.has(A.command) && !A.m.isGroup) return A.reply(global.mess?.group || 'Perintah ini hanya bisa digunakan di grup.')
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: false, desc: 'Buat permainan Undercover' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/undercover", feature)

let handler = (m, ctx) => rbRun("boardgame/undercover", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Buat permainan Undercover (9 perintah)'
handler.descriptions = DESCS
handler.group = false

export default handler
