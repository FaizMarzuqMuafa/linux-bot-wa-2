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
import { mafiaRun } from '../../lib/features/games/party/mafia.js'
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'

const ROUTES = {
  'mafia': (A) => mafiaRun(A, 'create'),
  'mafia-aksi': (A) => mafiaRun(A, 'aksi'),
  'mafia-help': (A) => mafiaRun(A, 'help'),
  'mafia-join': (A) => mafiaRun(A, 'join'),
  'mafia-role': (A) => mafiaRun(A, 'role'),
  'mafia-skip': (A) => mafiaRun(A, 'skip'),
  'mafia-start': (A) => mafiaRun(A, 'start'),
  'mafia-status': (A) => mafiaRun(A, 'status'),
  'mafia-stop': (A) => mafiaRun(A, 'stop'),
  'mafia-vote': (A) => mafiaRun(A, 'vote')
}

const DESCS = {
  'mafia': 'Buat permainan Mafia',
  'mafia-aksi': 'Aksi malam (chat pribadi)',
  'mafia-help': 'Aturan Mafia',
  'mafia-join': 'Gabung Mafia',
  'mafia-role': 'Ingat perananmu (chat pribadi)',
  'mafia-skip': 'Lompati fase',
  'mafia-start': 'Mulai & bagi peran',
  'mafia-status': 'Daftar pemain',
  'mafia-stop': 'Hentikan',
  'mafia-vote': 'Voting siang'
}
const GROUP_ONLY = new Set(['mafia', 'mafia-help', 'mafia-join', 'mafia-skip', 'mafia-start', 'mafia-status', 'mafia-stop', 'mafia-vote'])
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    if (GROUP_ONLY.has(A.command) && !A.m.isGroup) return A.reply(global.mess?.group || 'Perintah ini hanya bisa digunakan di grup.')
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: false, desc: 'Buat permainan Mafia' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/mafia", feature)

let handler = (m, ctx) => rbRun("boardgame/mafia", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Buat permainan Mafia (10 perintah)'
handler.descriptions = DESCS
handler.group = false

export default handler
