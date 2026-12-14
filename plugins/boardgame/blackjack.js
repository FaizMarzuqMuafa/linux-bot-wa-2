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
import { blackjackRun } from '../../lib/features/group/group-social.js'

const ROUTES = {
  'blackjack': (m, ctx) => blackjackRun(m, ctx, 'create'),
  'bj': (m, ctx) => blackjackRun(m, ctx, 'create'),
  'bj-double': (m, ctx) => blackjackRun(m, ctx, 'double'),
  'bj-hand': (m, ctx) => blackjackRun(m, ctx, 'hand'),
  'bj-help': (m, ctx) => blackjackRun(m, ctx, 'help'),
  'bj-hit': (m, ctx) => blackjackRun(m, ctx, 'hit'),
  'bj-join': (m, ctx) => blackjackRun(m, ctx, 'join'),
  'bj-stand': (m, ctx) => blackjackRun(m, ctx, 'stand'),
  'bj-start': (m, ctx) => blackjackRun(m, ctx, 'start'),
  'bj-stop': (m, ctx) => blackjackRun(m, ctx, 'stop'),
  'bj-top': (m, ctx) => blackjackRun(m, ctx, 'top')
}

const DESCS = {
  'blackjack': '',
  'bj': '',
  'bj-double': '',
  'bj-hand': '',
  'bj-help': '',
  'bj-hit': '',
  'bj-join': '',
  'bj-stand': '',
  'bj-start': '',
  'bj-stop': '',
  'bj-top': ''
}
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  let handler = (m, ctx) => {
    const route = ROUTES[ctx.command]
    return route ? route(m, ctx) : false
  }
  handler.command = NAMES
  handler.help = NAMES
  handler.tags = ['boardgame']
  handler.group = true
  handler.native = true
  return handler
}

rbRegister("boardgame/blackjack", feature)

let handler = (m, ctx) => rbRun("boardgame/blackjack", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Blackjack (11 perintah)'
handler.descriptions = DESCS
handler.group = true

export default handler
