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
import { pokerRun } from '../../lib/features/group/group-social.js'

const ROUTES = {
  'poker': (m, ctx) => pokerRun(m, ctx, 'create'),
  'poker-allin': (m, ctx) => pokerRun(m, ctx, 'allin'),
  'poker-call': (m, ctx) => pokerRun(m, ctx, 'call'),
  'poker-check': (m, ctx) => pokerRun(m, ctx, 'check'),
  'poker-fold': (m, ctx) => pokerRun(m, ctx, 'fold'),
  'poker-hand': (m, ctx) => pokerRun(m, ctx, 'hand'),
  'poker-help': (m, ctx) => pokerRun(m, ctx, 'help'),
  'poker-join': (m, ctx) => pokerRun(m, ctx, 'join'),
  'poker-leave': (m, ctx) => pokerRun(m, ctx, 'leave'),
  'poker-raise': (m, ctx) => pokerRun(m, ctx, 'raise'),
  'poker-start': (m, ctx) => pokerRun(m, ctx, 'start'),
  'poker-stop': (m, ctx) => pokerRun(m, ctx, 'stop'),
  'poker-table': (m, ctx) => pokerRun(m, ctx, 'table'),
  'poker-top': (m, ctx) => pokerRun(m, ctx, 'top')
}

const DESCS = {
  'poker': '',
  'poker-allin': '',
  'poker-call': '',
  'poker-check': '',
  'poker-fold': '',
  'poker-hand': '',
  'poker-help': '',
  'poker-join': '',
  'poker-leave': '',
  'poker-raise': '',
  'poker-start': '',
  'poker-stop': '',
  'poker-table': '',
  'poker-top': ''
}
const GROUP_ONLY = new Set(['poker', 'poker-allin', 'poker-call', 'poker-check', 'poker-fold', 'poker-help', 'poker-join', 'poker-leave', 'poker-raise', 'poker-start', 'poker-stop', 'poker-table', 'poker-top'])
const NAMES = Object.keys(ROUTES)

const feature = async ({ rbG, rbLib }) => {
  let handler = (m, ctx) => {
    if (GROUP_ONLY.has(ctx.command) && !m.isGroup) return ctx.reply(global.mess?.group || 'Perintah ini hanya bisa digunakan di grup.')
    const route = ROUTES[ctx.command]
    return route ? route(m, ctx) : false
  }
  handler.command = NAMES
  handler.help = NAMES
  handler.tags = ['boardgame']
  handler.group = false
  handler.native = true
  return handler
}

rbRegister("boardgame/poker", feature)

let handler = (m, ctx) => rbRun("boardgame/poker", m, ctx)

handler.command = NAMES
handler.help = NAMES
handler.tags = ['boardgame']
handler.description = 'Poker (14 perintah)'
handler.descriptions = DESCS
handler.group = false

export default handler
