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
import { monopoliRun } from '../../lib/features/games/board/monopoli.js'
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'

const ROUTES = {
  'monopoli': (A) => monopoliRun(A, 'create'),
  'monopoli-bot': (A) => monopoliRun(A, 'bot'),
  'monopoli-bangun': (A) => monopoliRun(A, 'bangun'),
  'monopoli-bayar': (A) => monopoliRun(A, 'bayar'),
  'monopoli-beli': (A) => monopoliRun(A, 'beli'),
  'monopoli-board': (A) => monopoliRun(A, 'board'),
  'monopoli-help': (A) => monopoliRun(A, 'help'),
  'monopoli-join': (A) => monopoliRun(A, 'join'),
  'monopoli-jual': (A) => monopoliRun(A, 'jual'),
  'monopoli-lewat': (A) => monopoliRun(A, 'lewat'),
  'monopoli-roll': (A) => monopoliRun(A, 'roll'),
  'monopoli-start': (A) => monopoliRun(A, 'start'),
  'monopoli-stop': (A) => monopoliRun(A, 'stop')
}

const DESCS = {
  'monopoli': 'Buat permainan Monopoli',
  'monopoli-bot': 'Latihan lawan bot: monopoli-bot [1-3] [mudah|normal|sulit]',
  'monopoli-bangun': 'Bangun rumah',
  'monopoli-bayar': 'Bayar keluar penjara',
  'monopoli-beli': 'Beli petak',
  'monopoli-board': 'Status pemain',
  'monopoli-help': 'Aturan',
  'monopoli-join': 'Gabung',
  'monopoli-jual': 'Jual petak ke bank',
  'monopoli-lewat': 'Lewati pembelian',
  'monopoli-roll': 'Lempar dadu',
  'monopoli-start': 'Mulai',
  'monopoli-stop': 'Hentikan'
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  const rbPlugin = rpgCmd(NAMES, (A) => {
    const route = ROUTES[A.command]
    return route ? route(A) : false
  }, { tags: 'boardgame', group: true, desc: 'Buat permainan Monopoli' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/monopoli", feature)

let handler = (m, ctx) => rbRun("boardgame/monopoli", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Buat permainan Monopoli (13 perintah)'
handler.descriptions = DESCS
handler.group = true

export default handler
