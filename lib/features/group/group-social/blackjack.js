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

import { bgRecord } from '../../games/board/board-meta.js'
import { persist } from '../../../core/plugin-engine.js'
import { groupData, num, rememberSock, rpgUser, rupiah, save, shuffle } from './group-data-jpm.js'


export const { blackjackRun } = (() => {

  const MIN_BET = 100
  const MAX_BET = 500_000
  const MAX_PLAYERS = 6
  const TURN_MS = 60_000
  const LOBBY_MS = 5 * 60_000
  const SUBS = ['join', 'start', 'hit', 'stand', 'double', 'hand', 'info', 'stop', 'top', 'help']

  const games = new Map()

  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
  const SUITS = ['♠', '♥', '♦', '♣']
  const newShoe = () => shuffle(Array.from({ length: 4 }, () => RANKS.flatMap(r => SUITS.map(s => ({ r, s })))).flat())
  const label = (c) => `${c.r}${c.s}`

  function handValue(cards) {
      let total = 0, aces = 0
      for (const c of cards) {
          if (c.r === 'A') { aces++; total += 11 }
          else if (['J', 'Q', 'K'].includes(c.r)) total += 10
          else total += Number(c.r)
      }
      while (total > 21 && aces) { total -= 10; aces-- }
      return total
  }
  const isNatural = (cards) => cards.length === 2 && handValue(cards) === 21

  const say = (game, text, mentions = []) =>
      game.sock.sendMessage(game.jid, { text, mentions }).catch(() => null)

  function playerRow(p, now) {
      const v = handValue(p.cards)
      const tag = p.state === 'bust' ? ' 💥 BUST' : p.state === 'bj' ? ' 🌟 BLACKJACK' : p.state === 'stand' ? ' ✋' : ''
      return `${now ? '▸' : '•'} @${num(p.jid)} : ${p.cards.map(label).join(' ')} = ${v}${tag}${p.doubled ? ' (x2)' : ''}`
  }

  function tableText(game, revealDealer = false) {
      const d = game.dealer
      const dealerLine = revealDealer
          ? `${d.map(label).join(' ')} = ${handValue(d)}`
          : `${label(d[0])} 🂠`
      const cur = game.players[game.turn]
      return [
          `╭─「 ♠ *BLACKJACK* ♥ 」`,
          `│ Taruhan : Rp ${rupiah(game.bet)} / orang`,
          `│ Dealer  : ${dealerLine}`,
          `│`,
          ...game.players.map(p => `│ ${playerRow(p, !revealDealer && p === cur && p.state === 'play')}`),
          `╰──────────────`
      ].join('\n')
  }

  const mentionsOf = (game) => game.players.map(p => p.jid)

  const HELP = [
      '♠ *BLACKJACK* ♥',
      '',
      'Kalahkan dealer (bot): total kartumu mendekati 21 tanpa lewat.',
      'A = 1 atau 11, J/Q/K = 10.',
      '',
      '*Perintah*',
      '.bj <taruhan>  buat meja (maks 6 pemain)',
      '.bj-join       ikut meja',
      '.bj-start      mulai ronde',
      '.bj-hit        ambil kartu',
      '.bj-stand      berhenti',
      '.bj-double     taruhan x2 + 1 kartu terakhir',
      '.bj-hand       lihat meja',
      '.bj-stop       batalkan meja',
      '.bj-top        peringkat untung',
      '',
      `Taruhan ${rupiah(MIN_BET)} - ${rupiah(MAX_BET)}. Blackjack bayar 1,5x. Dealer berhenti di 17.`,
      `Tiap giliran ${TURN_MS / 1000} detik, lewat itu otomatis stand.`
  ].join('\n')

  const drop = (game) => {
      clearTimeout(game.timer)
      clearTimeout(game.lobbyTimer)
      if (games.get(game.jid) === game) games.delete(game.jid)
  }

  const canDouble = (game, p) => p.cards.length === 2 && !p.doubled && p.state === 'play'

  async function next(game) {
      clearTimeout(game.timer)
      const idx = game.players.findIndex(p => p.state === 'play')
      if (idx === -1) return finish(game)

      game.turn = idx
      const p = game.players[idx]
      const opts = canDouble(game, p) ? '*.bj-hit*, *.bj-stand*, *.bj-double*' : '*.bj-hit*, *.bj-stand*'
      await say(game, `${tableText(game)}\n\n👉 Giliran @${num(p.jid)} — ${opts} (${TURN_MS / 1000} dtk)`, mentionsOf(game))

      game.timer = setTimeout(async () => {
          if (games.get(game.jid) !== game || game.turn !== idx || p.state !== 'play') return
          p.state = 'stand'
          await say(game, `⏰ @${num(p.jid)} kehabisan waktu, otomatis *stand*.`, [p.jid])
          next(game).catch(() => null)
      }, TURN_MS)
      game.timer.unref?.()
  }

  async function finish(game) {
      clearTimeout(game.timer)
      if (game.players.some(p => p.state !== 'bust') && !isNatural(game.dealer)) {
          while (handValue(game.dealer) < 17) game.dealer.push(game.shoe.pop())
      }
      const dv = handValue(game.dealer)
      const dNat = isNatural(game.dealer)
      const dBust = dv > 21

      const stats = (groupData(game.jid).blackjack ||= { users: {} })
      const lines = []
      const bgW = [], bgL = [], bgD = []

      for (const p of game.players) {
          const pv = handValue(p.cards)
          let result
          if (p.state === 'bust') result = 'lose'
          else if (p.state === 'bj') result = dNat ? 'push' : 'bj'
          else if (dNat) result = 'lose'
          else if (dBust || pv > dv) result = 'win'
          else if (pv === dv) result = 'push'
          else result = 'lose'

          const { user } = await rpgUser(game.sock, { sender: p.jid, pushName: p.name })
          let delta = 0
          if (result === 'bj') delta = Math.floor(p.bet * 1.5)
          else if (result === 'win') delta = p.bet
          else if (result === 'lose') delta = -Math.min(p.bet, Number(user.money) || 0)
          user.money = (Number(user.money) || 0) + delta

          const s = (stats.users[p.pn] ||= { name: p.name, win: 0, lose: 0, push: 0, net: 0 })
          s.name = p.name
          s.net += delta
          if (result === 'lose') s.lose++
          else if (result === 'push') s.push++
          else s.win++
          ;(result === 'lose' ? bgL : result === 'push' ? bgD : bgW).push(p.jid)

          const txt = { bj: '🌟 Blackjack!', win: '✅ Menang', push: '🤝 Seri', lose: p.state === 'bust' ? '💥 Bust' : '❌ Kalah' }[result]
          lines.push(`${txt} @${num(p.jid)} : ${delta > 0 ? '+' : ''}${rupiah(delta)}`)
      }

      bgRecord('blackjack', { chat: game.jid, winners: bgW, losers: bgL, draws: bgD, solo: true, statsOnly: true })
      persist()
      save()
      const text = [
          tableText(game, true),
          '',
          dNat ? '🃏 Dealer blackjack!' : dBust ? '🃏 Dealer bust!' : `🃏 Dealer berhenti di ${dv}`,
          ...lines,
          '',
          '_Main lagi: .bj <taruhan>_'
      ].join('\n')
      drop(game)
      return say(game, text, game.players.map(p => p.jid))
  }

  async function startRound(game) {
      const keep = []
      for (const p of game.players) {
          const { user } = await rpgUser(game.sock, { sender: p.jid, pushName: p.name })
          if ((Number(user.money) || 0) >= game.bet) keep.push(p)
          else await say(game, `@${num(p.jid)} uangnya kurang, dikeluarkan dari meja.`, [p.jid])
      }
      if (!keep.length) {
          drop(game)
          return say(game, 'Semua pemain kehabisan uang, meja dibatalkan.')
      }
      game.players = keep
      clearTimeout(game.lobbyTimer)
      game.status = 'play'
      game.shoe = newShoe()
      game.dealer = [game.shoe.pop(), game.shoe.pop()]
      for (const p of game.players) {
          p.cards = [game.shoe.pop(), game.shoe.pop()]
          p.state = isNatural(p.cards) ? 'bj' : 'play'
      }

      if (isNatural(game.dealer)) {
          for (const p of game.players) if (p.state === 'play') p.state = 'stand'
          return finish(game)
      }
      return next(game)
  }

  async function blackjackRun(m, { sock, text, jid, reply, isAdmin, isOwner }, cmd = 'create') {
      rememberSock(sock)
      let arg = String(text || '').trim()
      if (cmd === 'create') {
          const first = arg.split(/\s+/)[0]?.toLowerCase()
          if (SUBS.includes(first)) { cmd = first; arg = arg.slice(first.length).trim() }
      }

      const game = games.get(jid)
      const canManage = (g) => isAdmin || isOwner || g.host === m.sender

      if (cmd === 'help') return reply(HELP)

      if (cmd === 'top') {
          const users = Object.values(groupData(jid).blackjack?.users || {})
              .sort((a, b) => b.net - a.net).slice(0, 10)
          if (!users.length) return reply('Belum ada yang main blackjack di grup ini. Mulai dengan .bj <taruhan>')
          return reply(`♠ *TOP BLACKJACK*\n\n${users.map((u, i) =>
              `${i + 1}. ${u.name} — ${u.net >= 0 ? '+' : ''}${rupiah(u.net)} (${u.win}M ${u.lose}K ${u.push}S)`).join('\n')}`)
      }

      if (cmd === 'create') {
          if (game) return reply(`Sudah ada meja di grup ini (${game.status === 'lobby' ? 'menunggu pemain, ketik .bj-join' : 'sedang main'}).`)
          const bet = parseInt(arg.replace(/[^\d]/g, ''), 10)
          if (!bet || bet < MIN_BET || bet > MAX_BET) {
              return reply(`Format: .bj <taruhan>\nContoh: .bj 5000\nTaruhan ${rupiah(MIN_BET)} - ${rupiah(MAX_BET)}. Aturan: .bj-help`)
          }
          const { pn, user } = await rpgUser(sock, m)
          if ((Number(user.money) || 0) < bet) return reply(`Uang kamu kurang. Saldo: Rp ${rupiah(user.money)}`)
          if (games.has(jid)) return reply('Sudah ada meja di grup ini.')

          const g = {
              jid, sock, bet, host: m.sender, status: 'lobby', turn: 0, dealer: [], shoe: [],
              players: [{ pn, jid: m.sender, name: m.pushName || num(m.sender), cards: [], bet, state: 'play', doubled: false }]
          }
          g.lobbyTimer = setTimeout(() => {
              if (games.get(jid) !== g || g.status !== 'lobby') return
              drop(g)
              say(g, 'Meja blackjack ditutup karena tidak dimulai dalam 5 menit.')
          }, LOBBY_MS)
          g.lobbyTimer.unref?.()
          games.set(jid, g)
          return sock.sendMessage(jid, {
              text: `♠ *MEJA BLACKJACK DIBUKA* ♥\n\n👤 @${num(m.sender)} (host)\n💰 Taruhan: Rp ${rupiah(bet)} / orang\n\nIkut: *.bj-join*  (maks ${MAX_PLAYERS} pemain)\nMulai: *.bj-start*`,
              mentions: [m.sender]
          }, { quoted: m })
      }

      if (!game) return reply('Belum ada meja blackjack di grup ini. Buat dengan .bj <taruhan>')

      if (cmd === 'info' || cmd === 'hand') {
          if (game.status === 'lobby') {
              return sock.sendMessage(jid, {
                  text: `♠ *MEJA BLACKJACK* (menunggu)\n💰 Taruhan: Rp ${rupiah(game.bet)}\n\n${game.players.map((p, i) => `${i + 1}. @${num(p.jid)}`).join('\n')}\n\nIkut: .bj-join | Mulai: .bj-start`,
                  mentions: mentionsOf(game)
              }, { quoted: m })
          }
          return sock.sendMessage(jid, { text: tableText(game), mentions: mentionsOf(game) }, { quoted: m })
      }

      if (cmd === 'stop') {
          if (!canManage(game)) return reply('Hanya pembuat meja atau admin yang bisa membatalkan.')
          drop(game)
          return reply('Meja blackjack dibatalkan. Tidak ada uang yang berpindah.')
      }

      if (cmd === 'join') {
          if (game.status !== 'lobby') return reply('Ronde sudah berjalan, tunggu ronde berikutnya.')
          if (game.players.some(p => p.jid === m.sender)) return reply('Kamu sudah ikut meja ini.')
          if (game.players.length >= MAX_PLAYERS) return reply(`Meja penuh (maks ${MAX_PLAYERS} pemain).`)
          const { pn, user } = await rpgUser(sock, m)
          if ((Number(user.money) || 0) < game.bet) return reply(`Uang kamu kurang untuk taruhan Rp ${rupiah(game.bet)}. Saldo: Rp ${rupiah(user.money)}`)
          if (game.status !== 'lobby' || game.players.some(p => p.pn === pn)) return
          game.players.push({ pn, jid: m.sender, name: m.pushName || num(m.sender), cards: [], bet: game.bet, state: 'play', doubled: false })
          return sock.sendMessage(jid, {
              text: `✅ @${num(m.sender)} ikut meja. Pemain: ${game.players.length}/${MAX_PLAYERS}`,
              mentions: [m.sender]
          }, { quoted: m })
      }

      if (cmd === 'start') {
          if (game.status !== 'lobby') return reply('Ronde sudah berjalan.')
          if (!canManage(game)) return reply('Hanya pembuat meja atau admin yang bisa memulai.')
          game.status = 'starting'
          try { return await startRound(game) } catch (e) { drop(game); return reply(`[ ! ] ${e.message}`) }
      }

      if (['hit', 'stand', 'double'].includes(cmd)) {
          if (game.status !== 'play') return reply('Ronde belum dimulai.')
          const p = game.players[game.turn]
          if (!p || p.jid !== m.sender) {
              const mine = game.players.find(x => x.jid === m.sender)
              return reply(mine ? 'Belum giliranmu.' : 'Kamu tidak ikut meja ini.')
          }
          if (p.state !== 'play') return reply('Kamu sudah selesai di ronde ini.')

          if (cmd === 'double') {
              if (!canDouble(game, p)) return reply('Double hanya bisa di 2 kartu pertama.')
              const { user } = await rpgUser(sock, m)
              if ((Number(user.money) || 0) < p.bet * 2) return reply('Uangmu kurang untuk double.')
              if (p.state !== 'play' || game.players[game.turn] !== p) return
              p.bet *= 2
              p.doubled = true
          }

          if (cmd === 'hit' || cmd === 'double') {
              p.cards.push(game.shoe.pop())
              const v = handValue(p.cards)
              if (v > 21) p.state = 'bust'
              else if (v === 21 || cmd === 'double') p.state = 'stand'
          } else {
              p.state = 'stand'
          }

          if (p.state === 'play') {
              clearTimeout(game.timer)
              return next(game)
          }
          return next(game)
      }
  }

  return { blackjackRun }
})()
