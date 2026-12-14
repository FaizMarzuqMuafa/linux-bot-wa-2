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
import { cmd, targetOf } from '../../lib/features/games/shared/game-helpers.js'
import { bgLast, BG_GAMES } from '../../lib/features/games/board/board-meta.js'
import { unoRun, gapleRun, caturRun } from '../../lib/features/games/rpg/rpg-system.js'
import { ludoRun } from '../../lib/features/games/board/ludo.js'
import { ulartanggaRun } from '../../lib/features/games/board/ulartangga.js'
import { monopoliRun } from '../../lib/features/games/board/monopoli.js'
import { damRun } from '../../lib/features/games/board/dam.js'
import { othelloRun } from '../../lib/features/games/board/othello.js'

const LOBBY = { ludo: ludoRun, ulartangga: ulartanggaRun, monopoli: monopoliRun, uno: unoRun, gaple: gapleRun }
const AUTOJOIN = ['uno', 'gaple']
const PVP = { catur: (A) => caturRun(A, 'challenge'), dam: (A) => damRun(A, 'create'), othello: (A) => othelloRun(A, 'create') }
const withArgs = (A, args, extra = {}) => Object.create(A, {
  args: { value: args, writable: true, configurable: true },
  text: { value: args.join(' '), writable: true, configurable: true },
  ...extra
})
const tagOf = (jid) => '@' + String(jid).split('@')[0].split(':')[0]

const rematch = async (A) => {
  const last = bgLast(A.m.chat)
  if (!last) return A.reply('🔁 Tidak ada game yang bisa diulang. Rematch hanya tersedia 15 menit setelah game selesai di grup ini.')
  if (!last.players.includes(A.sender)) return A.reply('Hanya pemain game sebelumnya yang bisa meminta rematch.')
  const label = BG_GAMES[last.game]?.label || last.game
  const args = last.bet ? [String(last.bet)] : []

  if (PVP[last.game]) {
    if (last.players.length !== 2) return A.reply('Rematch hanya untuk game 2 pemain.')
    const opp = last.players.find(p => p !== A.sender)
    const m2 = Object.create(A.m, { mentionedJid: { value: [opp], enumerable: true } })
    return PVP[last.game](withArgs(A, args, { m: { value: m2, configurable: true } }))
  }
  if (LOBBY[last.game]) {
    const run = LOBBY[last.game]
    await run(withArgs(A, args), 'create')
    if (AUTOJOIN.includes(last.game)) await run(withArgs(A, []), 'join')
    const others = last.players.filter(p => p !== A.sender).map(tagOf).join(' ')
    return A.reply(`🔁 *Rematch ${label}*${last.bet ? ` • taruhan ${last.bet} koin/pemain` : ''}\nAyo gabung lagi: ${others}\nKetik *.${last.game}-join*`)
  }
  return A.reply(`Game ${label} belum mendukung rematch. Buat permainan baru dengan perintah biasa.`)
}


const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('boardgame', 'boardgame-rematch', rematch, "Ulangi game terakhir di grup dengan pemain & taruhan sama", { group: true })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/boardgame-rematch", feature)

let handler = (m, ctx) => rbRun("boardgame/boardgame-rematch", m, ctx)

handler.command = ['boardgame-rematch']
handler.help = ['boardgame-rematch']
handler.tags = ['boardgame']
handler.description = 'Ulangi game terakhir di grup dengan pemain & taruhan sama'
handler.group = true

export default handler
