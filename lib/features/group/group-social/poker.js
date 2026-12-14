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


export const { pokerRun } = (() => {

  const MIN_BUYIN = 1_000
  const MAX_BUYIN = 1_000_000
  const MAX_PLAYERS = 8
  const TURN_MS = 60_000
  const NEXT_MS = 7_000
  const LOBBY_MS = 10 * 60_000
  const BLIND_UP_EVERY = 6
  const SUBS = ['join', 'start', 'check', 'call', 'raise', 'fold', 'allin', 'hand', 'table', 'info', 'leave', 'stop', 'top', 'help']

  const games = new Map()

  const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
  const SUITS = ['♠', '♥', '♦', '♣']
  const newDeck = () => shuffle(SUITS.flatMap(s => RANKS.map((r, i) => ({ r, s, v: i + 2 }))))
  const label = (c) => `${c.r}${c.s}`
  const HAND_NAMES = ['High Card', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight', 'Flush', 'Full House', 'Four of a Kind', 'Straight Flush']

  function eval5(cs) {
      const v = cs.map(c => c.v).sort((a, b) => b - a)
      const flush = cs.every(c => c.s === cs[0].s)
      let straight = 0
      if (new Set(v).size === 5) {
          if (v[0] - v[4] === 4) straight = v[0]
          else if (v[0] === 14 && v[1] === 5 && v[2] === 4 && v[3] === 3 && v[4] === 2) straight = 5
      }
      const cnt = {}
      for (const x of v) cnt[x] = (cnt[x] || 0) + 1
      const g = Object.entries(cnt).map(([k, c]) => [c, Number(k)]).sort((a, b) => b[0] - a[0] || b[1] - a[1])
      if (straight && flush) return [8, straight]
      if (g[0][0] === 4) return [7, g[0][1], g[1][1]]
      if (g[0][0] === 3 && g[1][0] === 2) return [6, g[0][1], g[1][1]]
      if (flush) return [5, ...v]
      if (straight) return [4, straight]
      if (g[0][0] === 3) return [3, g[0][1], g[1][1], g[2][1]]
      if (g[0][0] === 2 && g[1][0] === 2) return [2, g[0][1], g[1][1], g[2][1]]
      if (g[0][0] === 2) return [1, g[0][1], g[1][1], g[2][1], g[3][1]]
      return [0, ...v]
  }

  const cmpScore = (a, b) => {
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
          const d = (a[i] || 0) - (b[i] || 0)
          if (d) return d
      }
      return 0
  }

  function combos(arr, k, start = 0, cur = [], out = []) {
      if (cur.length === k) { out.push([...cur]); return out }
      for (let i = start; i < arr.length; i++) { cur.push(arr[i]); combos(arr, k, i + 1, cur, out); cur.pop() }
      return out
  }

  function bestHand(cards) {
      let best = null
      for (const c of combos(cards, 5)) {
          const s = eval5(c)
          if (!best || cmpScore(s, best) > 0) best = s
      }
      return best
  }

  const handName = (s) => (s[0] === 8 && s[1] === 14 ? 'Royal Flush' : HAND_NAMES[s[0]])

  function buildPots(players) {
      const levels = [...new Set(players.map(p => p.total).filter(t => t > 0))].sort((a, b) => a - b)
      const pots = []
      let prev = 0
      for (const lv of levels) {
          const amount = players.reduce((n, p) => n + Math.max(0, Math.min(p.total, lv) - prev), 0)
          const eligible = players.filter(p => !p.folded && p.total >= lv)
          prev = lv
          if (amount <= 0) continue
          if (eligible.length) pots.push({ amount, eligible })
          else if (pots.length) pots[pots.length - 1].amount += amount
          else pots.push({ amount, eligible: players.filter(p => !p.folded) })
      }
      return pots
  }

  const say = (game, text, mentions = []) => game.sock.sendMessage(game.jid, { text, mentions }).catch(() => null)
  const mentionsOf = (game) => game.players.map(p => p.jid)
  const STREET = { preflop: 'Pre-flop', flop: 'Flop', turn: 'Turn', river: 'River' }

  const potOf = (game) => game.players.reduce((n, p) => n + p.total, 0)

  function tableText(game, cur) {
      const n = game.players.length
      const sbI = n === 2 ? game.btn : (game.btn + 1) % n
      const bbI = n === 2 ? (game.btn + 1) % n : (game.btn + 2) % n
      const rows = game.players.map((p, i) => {
          const pos = [i === game.btn && 'D', i === sbI && 'SB', i === bbI && 'BB'].filter(Boolean).join('/')
          const state = p.folded ? ' ❌ fold' : p.allin ? ' 🔥 ALL-IN' : ''
          const bet = p.bet && !p.folded ? ` | bet ${rupiah(p.bet)}` : ''
          return `│ ${cur === p ? '▸' : '•'} @${num(p.jid)}${pos ? ` (${pos})` : ''} — ${rupiah(p.chips)}${bet}${state}`
      })
      return [
          `╭─「 ♣ *POKER* · Hand #${game.handNo} 」`,
          `│ Blind  : ${rupiah(game.sb)} / ${rupiah(game.bb)}`,
          `│ Board  : ${game.board.length ? game.board.map(label).join(' ') : '—'}  (${STREET[game.street] || ''})`,
          `│ Pot    : ${rupiah(potOf(game))}${game.currentBet ? `  | taruhan sekarang ${rupiah(game.currentBet)}` : ''}`,
          '│',
          ...rows,
          '╰──────────────'
      ].join('\n')
  }

  const HELP = [
      '♣ *POKER (Texas Hold\'em)* ♠',
      '',
      'Tiap pemain dapat 2 kartu pribadi (dikirim lewat chat pribadi bot), ada 5 kartu bersama di meja.',
      'Bentuk tangan terbaik dari 7 kartu menang. Main sampai tinggal satu pemain.',
      '',
      '*Perintah*',
      '.poker <buy-in>   buat meja (contoh: .poker 10000)',
      '.poker-join       ikut meja',
      '.poker-start      mulai (pembuat meja / admin, min 2 pemain)',
      '.poker-check      lewat tanpa taruhan',
      '.poker-call       samakan taruhan',
      '.poker-raise <x>  naikkan taruhan MENJADI x (contoh: .poker-raise 400)',
      '.poker-allin      semua chip',
      '.poker-fold       menyerah di hand ini',
      '.poker-hand       kirim ulang kartumu (boleh dipakai di chat pribadi bot)',
      '.poker-table      lihat meja',
      '.poker-leave      keluar & cash out',
      '.poker-stop       bubarkan meja (pembuat / admin)',
      '.poker-top        peringkat untung di grup ini',
      '',
      `Buy-in ${rupiah(MIN_BUYIN)} - ${rupiah(MAX_BUYIN)}, maks ${MAX_PLAYERS} pemain.`,
      'Blind awal = 1% / 2% dari buy-in, naik 2x tiap 6 hand.',
      `Tiap giliran ${TURN_MS / 1000} detik: lewat itu otomatis check (atau fold kalau harus bayar).`,
      'Uang RPG baru berpindah saat cash out: untung/rugi = chip akhir - buy-in.'
  ].join('\n')

  async function cashout(game, p) {
      const { user } = await rpgUser(game.sock, { sender: p.jid, pushName: p.name })
      let delta = p.chips - game.buyin
      if (delta < 0) delta = -Math.min(-delta, Number(user.money) || 0)
      user.money = (Number(user.money) || 0) + delta
      const s = ((groupData(game.jid).poker ||= { users: {} }).users[p.pn] ||= { name: p.name, net: 0, games: 0, hands: 0 })
      s.name = p.name
      s.net += delta
      s.games++
      bgRecord('poker', { chat: game.jid, winners: delta > 0 ? [p.jid] : [], losers: delta < 0 ? [p.jid] : [], draws: delta === 0 ? [p.jid] : [], solo: true, statsOnly: true })
      persist()
      save()
      return delta
  }

  const fmtDelta = (d) => `${d > 0 ? '+' : ''}${rupiah(d)}`

  const drop = (game) => {
      clearTimeout(game.timer)
      clearTimeout(game.lobbyTimer)
      clearTimeout(game.nextTimer)
      if (games.get(game.jid) === game) games.delete(game.jid)
  }

  async function sendHole(game, p) {
      const text = `♠ *POKER* — kartumu: *${p.cards.map(label).join('  ')}*\nMeja: ${game.board.length ? game.board.map(label).join(' ') : 'belum ada kartu bersama'}`
      try {
          await game.sock.sendMessage(p.jid, { text })
          return true
      } catch { return false }
  }

  async function endGame(game, title) {
      const lines = []
      for (const p of game.players) lines.push(`@${num(p.jid)} : ${rupiah(p.chips)} chip → ${fmtDelta(await cashout(game, p))}`)
      const mentions = mentionsOf(game)
      drop(game)
      return say(game, `🏁 *${title}*\n\n${lines.join('\n')}\n\n_Main lagi: .poker <buy-in>_`, mentions)
  }

  async function startHand(game) {
      if (games.get(game.jid) !== game) return
      const out = game.players.filter(p => p.leaving || p.chips <= 0)
      if (out.length) {
          const lines = []
          for (const p of out) lines.push(`${p.chips <= 0 ? '💀' : '👋'} @${num(p.jid)} ${p.chips <= 0 ? 'tersingkir' : 'keluar'}: ${fmtDelta(await cashout(game, p))}`)
          game.players = game.players.filter(p => !out.includes(p))
          await say(game, lines.join('\n'), out.map(p => p.jid))
          if (games.get(game.jid) !== game) return
      }
      if (game.players.length < 2) return endGame(game, game.players.length ? `PEMENANG: @${num(game.players[0].jid)}` : 'Meja ditutup')

      game.handNo++
      if (game.handNo > 1 && (game.handNo - 1) % BLIND_UP_EVERY === 0) {
          game.sb *= 2; game.bb *= 2
          await say(game, `📈 Blind naik: ${rupiah(game.sb)} / ${rupiah(game.bb)}`)
      }
      game.status = 'hand'
      game.street = 'preflop'
      game.board = []
      game.deck = newDeck()
      game.btn = game.btn == null ? 0 : (game.btn + 1) % game.players.length
      const n = game.players.length
      for (const p of game.players) Object.assign(p, { cards: [], bet: 0, total: 0, folded: false, allin: false, acted: false })

      const sbI = n === 2 ? game.btn : (game.btn + 1) % n
      const bbI = n === 2 ? (game.btn + 1) % n : (game.btn + 2) % n
      const post = (p, amt) => {
          const pay = Math.min(amt, p.chips)
          p.chips -= pay; p.bet += pay; p.total += pay
          if (p.chips === 0) p.allin = true
      }
      post(game.players[sbI], game.sb)
      post(game.players[bbI], game.bb)
      game.currentBet = Math.max(...game.players.map(p => p.bet))
      game.minRaise = game.bb

      for (const p of game.players) p.cards = [game.deck.pop(), game.deck.pop()]
      const failed = []
      for (const p of game.players) if (!(await sendHole(game, p))) failed.push(p)

      await say(game, `🃏 *Hand #${game.handNo}* dimulai! Kartu pribadi dikirim lewat chat pribadi bot.` +
          (failed.length ? `\n⚠️ ${failed.map(p => '@' + num(p.jid)).join(', ')} belum bisa dikirimi — chat bot secara pribadi lalu ketik *.poker-hand*.` : ''),
          failed.map(p => p.jid))
      game.cur = bbI
      return advance(game)
  }

  const findNext = (game, from) => {
      const n = game.players.length
      for (let i = 1; i <= n; i++) {
          const idx = (from + i) % n
          const p = game.players[idx]
          if (!p.folded && !p.allin && (!p.acted || p.bet < game.currentBet)) return idx
      }
      return -1
  }

  async function advance(game) {
      game.waiting = false
      clearTimeout(game.timer)
      if (games.get(game.jid) !== game) return
      const live = game.players.filter(p => !p.folded)
      if (live.length <= 1) return endHand(game)
      const canAct = live.filter(p => !p.allin)
      const done = canAct.length === 0
          || (canAct.length === 1 && canAct[0].bet >= game.currentBet)
          || canAct.every(p => p.acted && p.bet === game.currentBet)
      if (done) return nextStreet(game)
      const idx = findNext(game, game.cur)
      if (idx === -1) return nextStreet(game)
      game.cur = idx
      return prompt(game)
  }

  async function prompt(game) {
      const p = game.players[game.cur]
      const toCall = game.currentBet - p.bet
      const minTo = game.currentBet + game.minRaise
      const opts = []
      opts.push(toCall === 0 ? '*.poker-check*' : p.chips > toCall ? `*.poker-call* (${rupiah(toCall)})` : null)
      if (p.chips > toCall + 0 && p.bet + p.chips > game.currentBet) opts.push(`*.poker-raise <total>* (min ${rupiah(Math.min(minTo, p.bet + p.chips))})`)
      opts.push(`*.poker-allin* (${rupiah(p.chips)})`, '*.poker-fold*')
      game.waiting = true
      const token = ++game.token
      await say(game, `${tableText(game, p)}\n\n👉 Giliran @${num(p.jid)} — ${opts.filter(Boolean).join(', ')} (${TURN_MS / 1000} dtk)`, mentionsOf(game))
      game.timer = setTimeout(async () => {
          if (games.get(game.jid) !== game || game.token !== token || !game.waiting) return
          game.waiting = false
          if (p.bet >= game.currentBet) { p.acted = true; await say(game, `⏰ @${num(p.jid)} kehabisan waktu → *check*.`, [p.jid]) }
          else { p.folded = true; await say(game, `⏰ @${num(p.jid)} kehabisan waktu → *fold*.`, [p.jid]) }
          advance(game).catch(() => null)
      }, TURN_MS)
      game.timer.unref?.()
  }

  async function nextStreet(game) {
      for (const p of game.players) { p.bet = 0; p.acted = false }
      game.currentBet = 0
      game.minRaise = game.bb
      if (game.street === 'river') return endHand(game)
      game.street = { preflop: 'flop', flop: 'turn', turn: 'river' }[game.street]
      game.board.push(...(game.street === 'flop' ? [game.deck.pop(), game.deck.pop(), game.deck.pop()] : [game.deck.pop()]))
      const canAct = game.players.filter(p => !p.folded && !p.allin)
      if (canAct.length < 2) {
          await say(game, `🃏 *${STREET[game.street]}*: ${game.board.map(label).join(' ')}`)
          return nextStreet(game)
      }
      await say(game, `🃏 *${STREET[game.street]}*: ${game.board.map(label).join(' ')}`)
      game.cur = game.btn
      return advance(game)
  }

  async function endHand(game) {
      game.waiting = false
      game.status = 'between'
      clearTimeout(game.timer)
      const live = game.players.filter(p => !p.folded)
      const pots = buildPots(game.players)
      const scores = new Map()
      if (live.length > 1) for (const p of live) scores.set(p, bestHand([...p.cards, ...game.board]))

      const won = new Map()
      for (const pot of pots) {
          let winners
          if (live.length === 1) winners = [live[0]]
          else if (pot.eligible.length === 1) winners = pot.eligible
          else {
              let best = null
              winners = []
              for (const p of pot.eligible) {
                  const c = best ? cmpScore(scores.get(p), best) : 1
                  if (c > 0) { best = scores.get(p); winners = [p] } else if (c === 0) winners.push(p)
              }
          }
          const share = Math.floor(pot.amount / winners.length)
          let rest = pot.amount - share * winners.length
          for (const w of winners) {
              const a = share + (rest > 0 ? 1 : 0)
              if (rest > 0) rest--
              w.chips += a
              won.set(w, (won.get(w) || 0) + a)
          }
      }

      const lines = []
      if (live.length > 1) {
          lines.push(`🃏 Board: ${game.board.map(label).join(' ')}`)
          for (const p of live) lines.push(`• @${num(p.jid)} : ${p.cards.map(label).join(' ')} — ${handName(scores.get(p))}`)
          lines.push('')
      }
      for (const [p, a] of won) lines.push(`🏆 @${num(p.jid)} menang ${rupiah(a)}${live.length === 1 ? ' (lawan fold)' : ''}`)

      const stats = (groupData(game.jid).poker ||= { users: {} })
      for (const p of won.keys()) { const s = (stats.users[p.pn] ||= { name: p.name, net: 0, games: 0, hands: 0 }); s.hands++ }
      save()

      await say(game, `${lines.join('\n')}\n\n_Hand berikutnya sebentar lagi..._`, mentionsOf(game))
      game.nextTimer = setTimeout(() => startHand(game).catch(() => null), NEXT_MS)
      game.nextTimer.unref?.()
  }

  function myTurn(game, m) {
      if (game.status !== 'hand') return { err: 'Belum ada hand yang berjalan.' }
      const p = game.players[game.cur]
      if (!game.waiting || !p || p.jid !== m.sender) {
          return { err: game.players.some(x => x.jid === m.sender) ? 'Belum giliranmu.' : 'Kamu tidak ikut meja ini.' }
      }
      return { p }
  }

  function raiseTo(game, p, to) {
      const maxTo = p.bet + p.chips
      to = Math.min(to, maxTo)
      const add = to - p.bet
      p.chips -= add; p.bet += add; p.total += add
      const inc = p.bet - game.currentBet
      if (inc >= game.minRaise) game.minRaise = inc
      game.currentBet = p.bet
      if (p.chips === 0) p.allin = true
      p.acted = true
      for (const q of game.players) if (q !== p && !q.folded && !q.allin) q.acted = false
  }

  function callBet(game, p) {
      const pay = Math.min(game.currentBet - p.bet, p.chips)
      p.chips -= pay; p.bet += pay; p.total += pay
      if (p.chips === 0) p.allin = true
      p.acted = true
      return pay
  }

  async function findGameFor(m, jid, sock) {
      if (String(jid).endsWith('@g.us')) return games.get(jid) || null
      const { pn } = await rpgUser(sock, m)
      return [...games.values()].find(g => g.players.some(p => p.pn === pn)) || null
  }

  async function pokerRun(m, { sock, text, jid, reply, isAdmin, isOwner }, cmd = 'create') {
      rememberSock(sock)
      let arg = String(text || '').trim()
      if (cmd === 'create') {
          const first = arg.split(/\s+/)[0]?.toLowerCase()
          if (SUBS.includes(first)) { cmd = first; arg = arg.slice(first.length).trim() }
      }

      if (cmd === 'help') return reply(HELP)

      if (cmd === 'hand') {
          const g = await findGameFor(m, jid, sock)
          if (!g) return reply('Kamu tidak sedang ikut meja poker.')
          const p = g.players.find(x => x.jid === m.sender) || (await (async () => { const { pn } = await rpgUser(sock, m); return g.players.find(x => x.pn === pn) })())
          if (!p) return reply('Kamu tidak ikut meja ini.')
          if (g.status === 'lobby' || !p.cards.length) return reply('Hand belum dimulai.')
          const text2 = `♠ *POKER* — kartumu: *${p.cards.map(label).join('  ')}*\nMeja: ${g.board.length ? g.board.map(label).join(' ') : 'belum ada kartu bersama'}`
          if (String(jid).endsWith('@g.us')) {
              const ok = await sendHole(g, p)
              return reply(ok ? 'Kartumu sudah dikirim ke chat pribadi.' : 'Gagal mengirim ke chat pribadi. Chat bot secara pribadi dulu, lalu ketik .poker-hand di sana.')
          }
          return reply(text2)
      }

      if (!String(jid).endsWith('@g.us')) return reply(global.mess.group)

      const game = games.get(jid)
      const canManage = (g) => isAdmin || isOwner || g.host === m.sender

      if (cmd === 'top') {
          const users = Object.values(groupData(jid).poker?.users || {}).sort((a, b) => b.net - a.net).slice(0, 10)
          if (!users.length) return reply('Belum ada yang main poker di grup ini. Mulai dengan .poker <buy-in>')
          return reply(`♣ *TOP POKER*\n\n${users.map((u, i) => `${i + 1}. ${u.name} — ${fmtDelta(u.net)} (${u.games} game, ${u.hands} hand menang)`).join('\n')}`)
      }

      if (cmd === 'create') {
          if (game) return reply(`Sudah ada meja di grup ini (${game.status === 'lobby' ? 'menunggu pemain, ketik .poker-join' : 'sedang main'}).`)
          const mm = arg.toLowerCase().match(/^(\d+)\s*(k)?$/)
          const buyin = mm ? Number(mm[1]) * (mm[2] ? 1000 : 1) : 0
          if (!buyin || buyin < MIN_BUYIN || buyin > MAX_BUYIN) {
              return reply(`Format: .poker <buy-in>\nContoh: .poker 10000\nBuy-in ${rupiah(MIN_BUYIN)} - ${rupiah(MAX_BUYIN)}. Aturan: .poker-help`)
          }
          const { pn, user } = await rpgUser(sock, m)
          if ((Number(user.money) || 0) < buyin) return reply(`Uang kamu kurang untuk buy-in. Saldo: Rp ${rupiah(user.money)}`)
          if (games.has(jid)) return reply('Sudah ada meja di grup ini.')
          const sb = Math.max(1, Math.floor(buyin / 100))
          const g = {
              jid, sock, buyin, sb, bb: sb * 2, host: m.sender, status: 'lobby', handNo: 0, btn: null,
              street: 'preflop', board: [], deck: [], currentBet: 0, minRaise: sb * 2, cur: 0, token: 0, waiting: false,
              players: [{ pn, jid: m.sender, name: m.pushName || num(m.sender), chips: buyin, cards: [], bet: 0, total: 0, folded: false, allin: false, acted: false }]
          }
          g.lobbyTimer = setTimeout(() => {
              if (games.get(jid) !== g || g.status !== 'lobby') return
              drop(g)
              say(g, 'Meja poker ditutup karena tidak dimulai dalam 10 menit.')
          }, LOBBY_MS)
          g.lobbyTimer.unref?.()
          games.set(jid, g)
          return sock.sendMessage(jid, {
              text: `♣ *MEJA POKER DIBUKA* ♠\n\n👤 @${num(m.sender)} (host)\n💰 Buy-in: Rp ${rupiah(buyin)}\n🔹 Blind: ${rupiah(g.sb)} / ${rupiah(g.bb)}\n\nIkut: *.poker-join* (maks ${MAX_PLAYERS})\nMulai: *.poker-start* (min 2 pemain)`,
              mentions: [m.sender]
          }, { quoted: m })
      }

      if (!game) return reply('Belum ada meja poker di grup ini. Buat dengan .poker <buy-in>')

      if (cmd === 'table' || cmd === 'info') {
          if (game.status === 'lobby') {
              return sock.sendMessage(jid, {
                  text: `♣ *MEJA POKER* (menunggu)\n💰 Buy-in: Rp ${rupiah(game.buyin)}\n\n${game.players.map((p, i) => `${i + 1}. @${num(p.jid)}`).join('\n')}\n\nIkut: .poker-join | Mulai: .poker-start`,
                  mentions: mentionsOf(game)
              }, { quoted: m })
          }
          return sock.sendMessage(jid, { text: tableText(game, game.waiting ? game.players[game.cur] : null), mentions: mentionsOf(game) }, { quoted: m })
      }

      if (cmd === 'stop') {
          if (!canManage(game)) return reply('Hanya pembuat meja atau admin yang bisa membubarkan.')
          if (game.status === 'lobby') { drop(game); return reply('Meja poker dibatalkan.') }
          for (const p of game.players) { p.chips += p.total; p.total = 0 }
          clearTimeout(game.timer); clearTimeout(game.nextTimer)
          game.waiting = false
          return endGame(game, 'MEJA DIBUBARKAN')
      }

      if (cmd === 'join') {
          if (game.status !== 'lobby') return reply('Permainan sudah berjalan.')
          if (game.players.some(p => p.jid === m.sender)) return reply('Kamu sudah ikut meja ini.')
          if (game.players.length >= MAX_PLAYERS) return reply(`Meja penuh (maks ${MAX_PLAYERS} pemain).`)
          const { pn, user } = await rpgUser(sock, m)
          if ((Number(user.money) || 0) < game.buyin) return reply(`Uang kamu kurang untuk buy-in Rp ${rupiah(game.buyin)}. Saldo: Rp ${rupiah(user.money)}`)
          if (game.status !== 'lobby' || game.players.some(p => p.pn === pn)) return
          game.players.push({ pn, jid: m.sender, name: m.pushName || num(m.sender), chips: game.buyin, cards: [], bet: 0, total: 0, folded: false, allin: false, acted: false })
          return sock.sendMessage(jid, { text: `✅ @${num(m.sender)} ikut meja. Pemain: ${game.players.length}/${MAX_PLAYERS}`, mentions: [m.sender] }, { quoted: m })
      }

      if (cmd === 'start') {
          if (game.status !== 'lobby') return reply('Permainan sudah berjalan.')
          if (!canManage(game)) return reply('Hanya pembuat meja atau admin yang bisa memulai.')
          if (game.players.length < 2) return reply('Minimal 2 pemain.')
          game.status = 'starting'
          clearTimeout(game.lobbyTimer)
          const ok = []
          for (const p of game.players) {
              const { user } = await rpgUser(sock, { sender: p.jid, pushName: p.name })
              if ((Number(user.money) || 0) >= game.buyin) ok.push(p)
              else await say(game, `@${num(p.jid)} uangnya kurang, dikeluarkan dari meja.`, [p.jid])
          }
          game.players = ok
          if (ok.length < 2) { drop(game); return say(game, 'Pemain kurang, meja dibatalkan.') }
          try { return await startHand(game) } catch (e) { drop(game); return reply(`[ ! ] ${e.message}`) }
      }

      if (cmd === 'leave') {
          const p = game.players.find(x => x.jid === m.sender)
          if (!p) return reply('Kamu tidak ikut meja ini.')
          if (game.status === 'lobby') {
              game.players = game.players.filter(x => x !== p)
              if (!game.players.length) { drop(game); return reply('Meja poker dibatalkan (tidak ada pemain).') }
              if (game.host === p.jid) game.host = game.players[0].jid
              return reply('Kamu keluar dari meja.')
          }
          if (p.leaving) return reply('Kamu sudah keluar, tinggal menunggu hand ini selesai.')
          p.leaving = true
          await say(game, `👋 @${num(p.jid)} keluar dari meja (cash out setelah hand ini).`, [p.jid])
          if (game.status === 'hand' && !p.folded) {
              const isCur = game.waiting && game.players[game.cur] === p
              p.folded = true
              if (isCur || game.players.filter(x => !x.folded).length <= 1) return advance(game)
          }
          return
      }

      if (['check', 'call', 'raise', 'fold', 'allin'].includes(cmd)) {
          const r = myTurn(game, m)
          if (r.err) return reply(r.err)
          const p = r.p
          game.waiting = false

          if (cmd === 'check') {
              if (p.bet < game.currentBet) { game.waiting = true; return reply(`Tidak bisa check, ada taruhan ${rupiah(game.currentBet - p.bet)}. Pakai .poker-call atau .poker-fold.`) }
              p.acted = true
              await say(game, `✔️ @${num(p.jid)} check.`, [p.jid])
          } else if (cmd === 'call') {
              if (p.bet >= game.currentBet) { game.waiting = true; return reply('Tidak ada yang perlu di-call, pakai .poker-check.') }
              const pay = callBet(game, p)
              await say(game, `📞 @${num(p.jid)} call ${rupiah(pay)}${p.allin ? ' (ALL-IN)' : ''}.`, [p.jid])
          } else if (cmd === 'fold') {
              p.folded = true
              await say(game, `🏳️ @${num(p.jid)} fold.`, [p.jid])
          } else if (cmd === 'allin') {
              const to = p.bet + p.chips
              if (to > game.currentBet) raiseTo(game, p, to)
              else callBet(game, p)
              p.acted = true
              await say(game, `🔥 @${num(p.jid)} ALL-IN (${rupiah(p.bet)}).`, [p.jid])
          } else {
              const mm = arg.toLowerCase().match(/^(\d+)\s*(k)?$/)
              const to = mm ? Number(mm[1]) * (mm[2] ? 1000 : 1) : 0
              const maxTo = p.bet + p.chips
              if (!to) { game.waiting = true; return reply(`Format: .poker-raise <total>\nContoh: .poker-raise ${rupiah(game.currentBet + game.minRaise)}`) }
              if (to <= game.currentBet) { game.waiting = true; return reply(`Raise harus lebih besar dari taruhan sekarang (${rupiah(game.currentBet)}).`) }
              if (to > maxTo) { game.waiting = true; return reply(`Chip kamu tidak cukup. Maksimal ${rupiah(maxTo)} (ALL-IN).`) }
              if (to < game.currentBet + game.minRaise && to < maxTo) { game.waiting = true; return reply(`Raise minimal sampai ${rupiah(game.currentBet + game.minRaise)}.`) }
              const had = game.currentBet
              raiseTo(game, p, to)
              await say(game, `⬆️ @${num(p.jid)} ${had ? 'raise' : 'bet'} jadi ${rupiah(p.bet)}${p.allin ? ' (ALL-IN)' : ''}.`, [p.jid])
          }
          return advance(game)
      }
  }

  return { pokerRun }
})()
