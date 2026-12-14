import { membalasPesanBot } from './balasanBot.js'
import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import gameUi from "./gameUi.cjs";
import { getFirstAvailableAudio } from './guessAudio.js'
import * as sources from './tebakSources.js'
import { sendDifficultyPicker as sharedDifficultyPicker, sendDifficultyChosen } from './difficultyPicker.js'
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict'

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)

const DB_DIR = path.join(__dirname, 'database')
const DB_FILE = path.join(DB_DIR, 'games.json')
const DB_TMP = `${DB_FILE}.tmp`
const ROOM_TTL = 24 * 60 * 60 * 1000

const WORDS = [
  'xeryuu', 'whatsapp', 'javascript', 'pixel', 'adventure',
  'monster', 'keyboard', 'komputer', 'developer', 'indonesia',
  'server', 'database', 'challenge', 'strategy', 'fantasy'
]

const OPERATIONS = ['+', '-', '×']

function ensureDbFile() {
  fs.mkdirSync(DB_DIR, { recursive: true })
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ version: 1, players: {}, rooms: {}, scores: {} }, null, 2))
  }
}

function loadDb() {
  ensureDbFile()
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
    return {
      version: 1,
      players: parsed.players && typeof parsed.players === 'object' ? parsed.players : {},
      rooms: parsed.rooms && typeof parsed.rooms === 'object' ? parsed.rooms : {},
      scores: parsed.scores && typeof parsed.scores === 'object' ? parsed.scores : {}
    }
  } catch (error) {
    console.error('[GAMES DB] Failed to load:', error.message)
    return { version: 1, players: {}, rooms: {}, scores: {} }
  }
}

const db = loadDb()

function pruneRooms() {
  const now = Date.now()
  let changed = false
  for (const [key, room] of Object.entries(db.rooms)) {
    if (!room || now - (Number(room.updatedAt) || 0) > ROOM_TTL) {
      delete db.rooms[key]
      changed = true
    }
  }
  return changed
}

function saveDb() {
  pruneRooms()
  const payload = JSON.stringify(db, null, 2)
  const fd = fs.openSync(DB_TMP, 'w')
  try {
    fs.writeFileSync(fd, payload, 'utf8')
    fs.fsyncSync(fd)
  } finally {
    fs.closeSync(fd)
  }
  fs.renameSync(DB_TMP, DB_FILE)
}

function now() {
  return Date.now()
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function cleanJid(jid) {
  return String(jid || '').trim()
}

function mention(jid) {
  return `@${cleanJid(jid).split('@')[0]}`
}

function uniquePlayers(players) {
  return [...new Set((players || []).filter(Boolean))]
}

function getPlayer(jid) {
  const id = cleanJid(jid)
  if (!db.players[id]) {
    db.players[id] = {
      games: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      xp: 0,
      coins: 0,
      streak: 0,
      bestStreak: 0,
      byGame: {}
    }
  }
  return db.players[id]
}

function addStat(jid, game, result, reward = 0) {
  const p = getPlayer(jid)
  p.games += 1
  p.byGame[game] = p.byGame[game] || { played: 0, wins: 0, losses: 0, draws: 0 }
  p.byGame[game].played += 1
  if (result === 'win') {
    p.wins += 1
    p.byGame[game].wins += 1
    p.streak += 1
    p.bestStreak = Math.max(p.bestStreak, p.streak)
    p.xp += 100
  } else if (result === 'loss') {
    p.losses += 1
    p.byGame[game].losses += 1
    p.streak = 0
    p.xp += 25
  } else {
    p.draws += 1
    p.byGame[game].draws += 1
    p.xp += 50
  }
  p.coins += Number(reward) || 0
}

function addSoloProgress(jid, game, success, reward = 0, xp = 50) {
  const p = getPlayer(jid)
  p.games += 1
  p.byGame[game] = p.byGame[game] || { played: 0, wins: 0, losses: 0, draws: 0 }
  p.byGame[game].played += 1
  p.xp += success ? xp : Math.floor(xp / 3)
  if (success) {
    p.wins += 1
    p.byGame[game].wins += 1
    p.streak += 1
    p.bestStreak = Math.max(p.bestStreak, p.streak)
    p.coins += Number(reward) || 0
  } else {
    p.losses += 1
    p.byGame[game].losses += 1
    p.streak = 0
  }
}

function boardTtt(board) {
  return [0, 1, 2].map(row => {
    const cells = [0, 1, 2].map(col => {
      const i = row * 3 + col
      return board[i] || String(i + 1)
    })
    return ` ${cells[0]} │ ${cells[1]} │ ${cells[2]} `
  }).join('\n───┼───┼───\n')
}

function checkWinner3(board) {
  const lines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ]
  for (const [a,b,c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a]
  }
  return board.every(Boolean) ? 'draw' : null
}

function renderConnect4(board) {
  const rows = []
  for (let r = 0; r < 6; r++) {
    const row = []
    for (let c = 0; c < 7; c++) {
      const value = board[r * 7 + c]
      row.push(value === 'R' ? '🔴' : value === 'Y' ? '🟡' : '⚪')
    }
    rows.push(row.join(''))
  }
  rows.push('1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣')
  return rows.join('\n')
}

function checkConnect4(board, token) {
  const directions = [[1,0],[0,1],[1,1],[1,-1]]
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 7; c++) {
      if (board[r * 7 + c] !== token) continue
      for (const [dr, dc] of directions) {
        let count = 1
        for (let step = 1; step < 4; step++) {
          const nr = r + dr * step
          const nc = c + dc * step
          if (nr < 0 || nr >= 6 || nc < 0 || nc >= 7) break
          if (board[nr * 7 + nc] !== token) break
          count++
        }
        if (count >= 4) return true
      }
    }
  }
  return false
}

function parseMentionTarget(m, args) {
  const mentioned = Array.isArray(m?.mentionedJid) ? m.mentionedJid.filter(Boolean) : []
  if (mentioned[0]) return mentioned[0]
  const raw = (args || []).find(v => /@?\d{6,}/.test(String(v)))
  if (!raw) return null
  const digits = String(raw).replace(/\D/g, '')
  return digits ? `${digits}@s.whatsapp.net` : null
}

function gameRoom(chat, type) {
  return `${cleanJid(chat)}::${type}`
}

function setRoom(key, data) {
  db.rooms[key] = { ...data, updatedAt: now() }
  return db.rooms[key]
}

function getRoom(key) {
  const room = db.rooms[key]
  if (!room) return null
  if (now() - (Number(room.updatedAt) || 0) > ROOM_TTL) {
    delete db.rooms[key]
    saveDb()
    return null
  }
  return room
}

function deleteRoom(key) {
  delete db.rooms[key]
}

async function send(ctx, text, extra = {}) {
  const options = { ...extra }
  if (Array.isArray(options.mentions) && options.mentions.length && !options.contextInfo) {
    options.contextInfo = { mentionedJid: options.mentions }
  }
  return ctx.reply(text, options)
}

const ui = gameUi

function tttCell(value, index) {
  if (value === 'X') return '❌'
  if (value === 'O') return '⭕'
  return ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'][index]
}

function boardTttPretty(board) {
  return [0, 1, 2].map(row => [0, 1, 2].map(col => tttCell(board[row * 3 + col], row * 3 + col)).join(' ')).join('\n')
}

async function cmdTtt(ctx) {
  const key = gameRoom(ctx.m.chat, 'ttt')
  let room = getRoom(key)
  const moveArg = String(ctx.args?.[0] || '').trim()
  const target = parseMentionTarget(ctx.m, ctx.args || [])

  if (!room) {
    if (!target || target === ctx.m.sender) {
      return send(ctx, ui.card({
        emoji: '⭕', title: 'TIC TAC TOE',
        body: ['Tantang temanmu dalam duel 3 kotak segaris!', '', `▸ Mulai  : *${ctx.prefix}ttt @user*`, `▸ Giliran: *${ctx.prefix}ttt 1-9*`],
        foot: ['🎁 Menang +200 coin · Seri +75 coin']
      }))
    }
    room = setRoom(key, {
      game: 'ttt', chat: ctx.m.chat,
      players: [ctx.m.sender, target],
      marks: { [ctx.m.sender]: 'X', [target]: 'O' },
      board: Array(9).fill(null),
      turn: ctx.m.sender,
      createdAt: now()
    })
    saveDb()
    return send(ctx, ui.card({
      emoji: '⭕', title: 'TIC TAC TOE',
      body: [`❌ ${mention(ctx.m.sender)}`, `⭕ ${mention(target)}`, '', boardTttPretty(room.board), '', `🎯 Giliran: ${mention(ctx.m.sender)}`],
      foot: [`Ketik *${ctx.prefix}ttt 1* sampai *${ctx.prefix}ttt 9*`]
    }), { mentions: [ctx.m.sender, target] })
  }

  if (!room.players.includes(ctx.m.sender)) return send(ctx, '❌ Kamu bukan pemain di room Tic Tac Toe ini.')
  if (!moveArg) {
    return send(ctx, ui.card({
      emoji: '⭕', title: 'TIC TAC TOE',
      body: [boardTttPretty(room.board), '', `🎯 Giliran: ${mention(room.turn)}`]
    }), { mentions: [room.turn] })
  }
  if (ctx.m.sender !== room.turn) return send(ctx, `⏳ Belum giliranmu. Giliran ${mention(room.turn)}.`, { mentions: [room.turn] })
  const pos = Number(moveArg) - 1
  if (!Number.isInteger(pos) || pos < 0 || pos > 8 || room.board[pos]) return send(ctx, '❌ Posisi tidak valid atau sudah terisi. Gunakan angka 1-9.')

  room.board[pos] = room.marks[ctx.m.sender]
  const winner = checkWinner3(room.board)
  if (winner) {
    const textBoard = boardTttPretty(room.board)
    const players = room.players.slice()
    if (winner === 'draw') {
      players.forEach(p => addStat(p, 'ttt', 'draw', 75))
      deleteRoom(key)
      saveDb()
      return send(ctx, ui.card({
        emoji: '🤝', title: 'HASIL SERI',
        body: [textBoard, '', 'Kekuatan kalian seimbang!'],
        foot: ['🎁 Masing-masing +75 coin · +50 XP']
      }), { mentions: players })
    }
    const winnerJid = players.find(p => room.marks[p] === winner)
    const loserJid = players.find(p => p !== winnerJid)
    addStat(winnerJid, 'ttt', 'win', 200)
    addStat(loserJid, 'ttt', 'loss', 50)
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.card({
      emoji: '🏆', title: 'TIC TAC TOE SELESAI',
      body: [textBoard, '', `👑 Pemenang: ${mention(winnerJid)}`, `🥈 Lawan   : ${mention(loserJid)}`],
      foot: ['🎁 Pemenang +200 coin', '🎁 Lawan +50 coin']
    }), { mentions: [winnerJid, loserJid] })
  }

  room.turn = room.players.find(p => p !== ctx.m.sender)
  room.updatedAt = now()
  saveDb()
  return send(ctx, ui.card({
    emoji: '⭕', title: 'TIC TAC TOE',
    body: [boardTttPretty(room.board), '', `🎯 Giliran: ${mention(room.turn)}`]
  }), { mentions: [room.turn] })
}

function compareSuit(a, b) {
  if (a === b) return 'draw'
  if ((a === 'batu' && b === 'gunting') || (a === 'gunting' && b === 'kertas') || (a === 'kertas' && b === 'batu')) return 'a'
  return 'b'
}

const SUIT_ICON = { batu: '🪨', gunting: '✂️', kertas: '📄' }

async function cmdSuit(ctx) {
  const key = gameRoom(ctx.m.chat, 'suit')
  let room = getRoom(key)
  const choice = String(ctx.args?.[0] || '').toLowerCase().trim()
  const choices = ['batu', 'gunting', 'kertas']
  const target = parseMentionTarget(ctx.m, ctx.args || [])

  if (!room) {
    if (!target || target === ctx.m.sender) {
      return send(ctx, ui.card({
        emoji: '✊', title: 'SUIT 1v1',
        body: ['Adu pilihan rahasia dengan temanmu!', '', `▸ Mulai: *${ctx.prefix}suit @user*`, `▸ Pilih: *${ctx.prefix}suit batu|gunting|kertas*`],
        foot: ['🎁 Menang +150 coin · Seri +75 coin']
      }))
    }
    room = setRoom(key, {
      game: 'suit', chat: ctx.m.chat,
      players: [ctx.m.sender, target],
      choices: {},
      createdAt: now()
    })
    saveDb()
    return send(ctx, ui.card({
      emoji: '✊', title: 'SUIT DIMULAI',
      body: [`🥊 ${mention(ctx.m.sender)}  VS  ${mention(target)}`, '', 'Kirim pilihan rahasia kalian:', `*${ctx.prefix}suit batu* · *${ctx.prefix}suit gunting* · *${ctx.prefix}suit kertas*`],
      foot: ['Pilihan disimpan sampai kedua pemain memilih']
    }), { mentions: [ctx.m.sender, target] })
  }

  if (!room.players.includes(ctx.m.sender)) return send(ctx, '❌ Kamu bukan pemain di room suit ini.')
  if (!choices.includes(choice)) return send(ctx, '❌ Pilihan tidak valid. Gunakan batu, gunting, atau kertas.')
  if (room.choices[ctx.m.sender]) return send(ctx, '❌ Kamu sudah memilih. Tunggu lawan.')
  room.choices[ctx.m.sender] = choice
  const ready = room.players.every(p => room.choices[p])
  if (!ready) {
    room.updatedAt = now()
    saveDb()
    return send(ctx, '✅ Pilihanmu tersimpan. Menunggu pilihan lawan...')
  }

  const [a, b] = room.players
  const result = compareSuit(room.choices[a], room.choices[b])
  const lines = [`${SUIT_ICON[room.choices[a]]} ${mention(a)} : ${room.choices[a]}`, `${SUIT_ICON[room.choices[b]]} ${mention(b)} : ${room.choices[b]}`, '']
  let foot
  if (result === 'draw') {
    addStat(a, 'suit', 'draw', 75)
    addStat(b, 'suit', 'draw', 75)
    lines.push('🤝 *SERI!*')
    foot = ['🎁 Masing-masing +75 coin']
  } else {
    const winner = result === 'a' ? a : b
    const loser = result === 'a' ? b : a
    addStat(winner, 'suit', 'win', 150)
    addStat(loser, 'suit', 'loss', 50)
    lines.push(`👑 Pemenang: ${mention(winner)}`)
    foot = ['🎁 Pemenang +150 coin', '🎁 Lawan +50 coin']
  }
  deleteRoom(key)
  saveDb()
  return send(ctx, ui.card({ emoji: '✊', title: 'HASIL SUIT', body: lines, foot }), { mentions: [a, b] })
}

async function cmdConnect4(ctx) {
  const key = gameRoom(ctx.m.chat, 'connect4')
  let room = getRoom(key)
  const move = Number(ctx.args?.[0])
  const target = parseMentionTarget(ctx.m, ctx.args || [])

  if (!room) {
    if (!target || target === ctx.m.sender) {
      return send(ctx, ui.card({
        emoji: '🔴', title: 'CONNECT 4',
        body: ['Susun 4 bola segaris sebelum lawanmu!', '', `▸ Mulai: *${ctx.prefix}connect4 @user*`, `▸ Jatuhkan bola: *${ctx.prefix}connect4 1-7*`],
        foot: ['🎁 Menang +250 coin · Seri +100 coin']
      }))
    }
    room = setRoom(key, {
      game: 'connect4', chat: ctx.m.chat,
      players: [ctx.m.sender, target],
      tokens: { [ctx.m.sender]: 'R', [target]: 'Y' },
      board: Array(42).fill(null),
      turn: ctx.m.sender,
      createdAt: now()
    })
    saveDb()
    return send(ctx, ui.card({
      emoji: '🔴', title: 'CONNECT 4',
      body: [`🔴 ${mention(ctx.m.sender)}`, `🟡 ${mention(target)}`, '', renderConnect4(room.board), '', `🎯 Giliran: ${mention(room.turn)}`],
      foot: [`Ketik *${ctx.prefix}connect4 1-7*`]
    }), { mentions: [ctx.m.sender, target, room.turn] })
  }

  if (!room.players.includes(ctx.m.sender)) return send(ctx, '❌ Kamu bukan pemain di room Connect 4 ini.')
  if (ctx.m.sender !== room.turn) return send(ctx, `⏳ Giliran ${mention(room.turn)}.`, { mentions: [room.turn] })
  if (!Number.isInteger(move) || move < 1 || move > 7) return send(ctx, '❌ Kolom harus 1-7.')

  const col = move - 1
  let placedIndex = -1
  for (let row = 5; row >= 0; row--) {
    const idx = row * 7 + col
    if (!room.board[idx]) {
      placedIndex = idx
      break
    }
  }
  if (placedIndex === -1) return send(ctx, '❌ Kolom itu penuh.')

  room.board[placedIndex] = room.tokens[ctx.m.sender]
  const token = room.tokens[ctx.m.sender]
  const board = renderConnect4(room.board)
  if (checkConnect4(room.board, token)) {
    const winner = ctx.m.sender
    const loser = room.players.find(p => p !== winner)
    addStat(winner, 'connect4', 'win', 250)
    addStat(loser, 'connect4', 'loss', 60)
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.card({
      emoji: '🏆', title: 'CONNECT 4 SELESAI',
      body: [board, '', `👑 Pemenang: ${mention(winner)}`],
      foot: ['🎁 Pemenang +250 coin', '🎁 Lawan +60 coin']
    }), { mentions: [winner, loser] })
  }
  if (room.board.every(Boolean)) {
    room.players.forEach(p => addStat(p, 'connect4', 'draw', 100))
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.card({
      emoji: '🤝', title: 'CONNECT 4 SERI',
      body: [board, '', 'Papan penuh tanpa pemenang.'],
      foot: ['🎁 Masing-masing +100 coin']
    }), { mentions: room.players })
  }

  room.turn = room.players.find(p => p !== ctx.m.sender)
  room.updatedAt = now()
  saveDb()
  return send(ctx, ui.card({
    emoji: '🔴', title: 'CONNECT 4',
    body: [board, '', `🎯 Giliran: ${mention(room.turn)}`]
  }), { mentions: [room.turn] })
}

const GUESS_NUMBER_MAX_TRIES = 8

async function cmdGuessNumber(ctx) {
  const key = gameRoom(`${ctx.m.chat}:${ctx.m.sender}`, 'guess')
  let room = getRoom(key)
  const guess = Number(ctx.args?.[0])

  if (!room) {
    room = setRoom(key, {
      game: 'guess', player: ctx.m.sender,
      secret: randomInt(1, 100), attempts: 0, hints: [], createdAt: now()
    })
    saveDb()
    return send(ctx, ui.tebakCard({
      emoji: '🔢', title: 'TEBAK ANGKA',
      body: ['Aku sudah memilih angka rahasia *1 - 100*.', `▸ Tebak: *${ctx.prefix}tebakangka <angka>*`],
      foot: ['🎁 Hadiah sampai 120 coin (makin sedikit percobaan, makin besar)', `🎯 ${GUESS_NUMBER_MAX_TRIES} kesempatan menebak`]
    }))
  }

  if (!Number.isInteger(guess) || guess < 1 || guess > 100) return send(ctx, '❌ Tebakan harus angka 1-100.')
  room.attempts += 1
  if (guess === room.secret) {
    const reward = Math.max(60, 120 - (room.attempts - 1) * 8)
    addSoloProgress(ctx.m.sender, 'tebakangka', true, reward, 90)
    const attempts = room.attempts
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.tebakCard({
      emoji: '🎉', title: 'TEBAKAN BENAR!',
      body: [`Angka rahasia: *${guess}*`, `🎯 Percobaan: ${attempts}x`],
      foot: [`🎁 +${reward} coin · ⭐ +90 XP`]
    }))
  }

  if (room.attempts >= GUESS_NUMBER_MAX_TRIES) {
    const secret = room.secret
    addSoloProgress(ctx.m.sender, 'tebakangka', false, 0, 90)
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.tebakCard({
      emoji: '💀', title: 'GAME OVER',
      body: [`Kesempatan habis ${ui.lives(0, GUESS_NUMBER_MAX_TRIES)}`, `Angka rahasia: *${secret}*`],
      tail: `Main lagi: ${ctx.prefix}tebakangka`
    }))
  }
  const diff = Math.abs(room.secret - guess)
  const direction = guess < room.secret ? '📈 Terlalu kecil, naikkan!' : '📉 Terlalu besar, turunkan!'
  const temperature = diff <= 5 ? '🔥 Panas banget!' : diff <= 15 ? '🌡️ Lumayan dekat' : '🧊 Masih jauh'
  room.updatedAt = now()
  saveDb()
  return send(ctx, ui.tebakCard({
    emoji: '🔢', title: 'BELUM TEPAT',
    body: [`Tebakanmu: *${guess}*`, direction, temperature],
    foot: [`🎯 Kesempatan: ${ui.lives(GUESS_NUMBER_MAX_TRIES - room.attempts, GUESS_NUMBER_MAX_TRIES)} (${GUESS_NUMBER_MAX_TRIES - room.attempts}/${GUESS_NUMBER_MAX_TRIES})`]
  }))
}

async function cmdDice(ctx) {
  const sides = Math.max(2, Math.min(1000, Number(ctx.args?.[0]) || 6))
  const rolls = Math.max(1, Math.min(6, Number(ctx.args?.[1]) || 1))
  const results = Array.from({ length: rolls }, () => randomInt(1, sides))
  return send(ctx, ui.card({
    emoji: '🎲', title: 'LEMPAR DADU',
    body: [`🎲 Dadu ${sides} sisi × ${rolls}`, `📜 Hasil: ${results.join(' · ')}`, `✨ Total: *${results.reduce((a, b) => a + b, 0)}*`],
    foot: [`Coba: *${ctx.prefix}dadu 20 3*`]
  }))
}

async function cmdHighLow(ctx) {
  const key = gameRoom(`${ctx.m.chat}:${ctx.m.sender}`, 'highlow')
  let room = getRoom(key)
  const answer = String(ctx.args?.[0] || '').toLowerCase()
  if (!room) {
    room = setRoom(key, {
      game: 'highlow', player: ctx.m.sender,
      current: randomInt(1, 13), streak: 0, createdAt: now()
    })
    saveDb()
    return send(ctx, ui.card({
      emoji: '🃏', title: 'HIGH / LOW',
      body: [`Kartu sekarang: *${room.current}*`, 'Tebak kartu berikutnya lebih tinggi atau lebih rendah?', '', `▸ *${ctx.prefix}highlow high*  📈`, `▸ *${ctx.prefix}highlow low*   📉`],
      foot: ['🔥 Makin panjang streak, makin besar hadiah']
    }))
  }
  if (!['high', 'low'].includes(answer)) return send(ctx, '❌ Gunakan *high* atau *low*.')
  const next = randomInt(1, 13)
  const correct = (answer === 'high' && next > room.current) || (answer === 'low' && next < room.current)
  if (next === room.current) {
    room.updatedAt = now()
    saveDb()
    return send(ctx, `🃏 Kartu berikutnya juga *${next}*. Push! Coba lagi.`)
  }
  if (!correct) {
    addSoloProgress(ctx.m.sender, 'highlow', false, 0, 60)
    const old = room.current
    const streak = room.streak
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.card({
      emoji: '💥', title: 'TEBAKAN SALAH',
      body: [`🃏 ${old}  ➜  ${next}`, `Pilihanmu: ${answer}`, `🔥 Streak berakhir di ${streak}`],
      foot: [`Main lagi: *${ctx.prefix}highlow*`]
    }))
  }
  room.current = next
  room.streak += 1
  room.updatedAt = now()
  const reward = Math.min(500, 50 + room.streak * 25)
  getPlayer(ctx.m.sender).coins += reward
  getPlayer(ctx.m.sender).xp += 40
  saveDb()
  return send(ctx, ui.card({
    emoji: '✅', title: 'TEBAKAN BENAR',
    body: [`🃏 Kartu baru: *${next}*`, `🔥 Streak: *${room.streak}*`],
    foot: [`🎁 +${reward} coin`, `Lanjut: *${ctx.prefix}highlow high* / *low*`]
  }))
}

const KEYCAPS = ['1\uFE0F\u20E3', '2\uFE0F\u20E3', '3\uFE0F\u20E3', '4\uFE0F\u20E3', '5\uFE0F\u20E3', '6\uFE0F\u20E3', '7\uFE0F\u20E3', '8\uFE0F\u20E3']

function memoryGrid(values, openIndexes) {
  const cells = values.map((v, i) => `${KEYCAPS[i] || i + 1}${openIndexes.has(i) ? v : '❓'}`)
  const rows = []
  for (let i = 0; i < cells.length; i += 4) rows.push(cells.slice(i, i + 4).join('  '))
  return rows.join('\n')
}

async function cmdMemory(ctx) {
  const key = gameRoom(`${ctx.m.chat}:${ctx.m.sender}`, 'memory')
  let room = getRoom(key)
  if (!room) {
    const values = ['🍎', '🍎', '🍌', '🍌', '🍇', '🍇', '🍉', '🍉'].sort(() => Math.random() - 0.5)
    room = setRoom(key, {
      game: 'memory', player: ctx.m.sender, values,
      revealed: [], matched: [], moves: 0, createdAt: now()
    })
    saveDb()
    return send(ctx, ui.card({
      emoji: '🧠', title: 'MEMORY MATCH',
      body: ['Temukan semua pasangan emoji!', '', memoryGrid(room.values, new Set()), '', `▸ Buka dua kartu: *${ctx.prefix}memory 1 2*`],
      foot: ['🎁 Reward lebih besar bila langkah lebih sedikit']
    }))
  }
  const picks = (ctx.args || []).map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= room.values.length)
  if (picks.length !== 2 || picks[0] === picks[1]) return send(ctx, `❌ Pilih dua angka berbeda, contoh *${ctx.prefix}memory 2 7*.`)
  if (room.matched.includes(picks[0] - 1) || room.matched.includes(picks[1] - 1)) return send(ctx, '❌ Salah satu kartu sudah terbuka.')
  room.moves += 1
  const a = picks[0] - 1
  const b = picks[1] - 1
  const match = room.values[a] === room.values[b]
  const open = new Set([...room.matched, a, b])
  if (match) {
    room.matched.push(a, b)
    room.matched = [...new Set(room.matched)]
  }
  room.updatedAt = now()
  if (room.matched.length === room.values.length) {
    const reward = Math.max(150, 350 - room.moves * 20)
    addSoloProgress(ctx.m.sender, 'memory', true, reward, 100)
    const moves = room.moves
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.card({
      emoji: '🎉', title: 'MEMORY SELESAI!',
      body: ['Semua pasangan berhasil ditemukan!', `👣 Langkah: ${moves}`],
      foot: [`🎁 +${reward} coin · ⭐ +100 XP`]
    }))
  }
  saveDb()
  return send(ctx, ui.card({
    emoji: '🧠', title: 'MEMORY MATCH',
    body: [memoryGrid(room.values, open), '', match ? '✅ Pasangan cocok!' : '❌ Belum cocok, ingat posisinya.'],
    foot: [`👣 Langkah ${room.moves}`, `${ui.bar(room.matched.length / 2, room.values.length / 2)} ${room.matched.length / 2}/${room.values.length / 2} pasangan`]
  }))
}

async function cmdSpeedType(ctx) {
  const key = gameRoom(`${ctx.m.chat}:${ctx.m.sender}`, 'speedtype')
  let room = getRoom(key)
  const answer = String(ctx.args?.join(' ') || '').trim()
  if (!room) {
    const word = pick(WORDS)
    const startedAt = now()
    room = setRoom(key, {
      game: 'speedtype', player: ctx.m.sender, phrase: word, startedAt, createdAt: startedAt
    })
    saveDb()
    return send(ctx, ui.card({
      emoji: '⚡', title: 'SPEED TYPE',
      body: ['Ketik kata ini secepat mungkin:', '', `✍️ *${word}*`, '', `▸ *${ctx.prefix}speedtype ${word}*`],
      foot: ['⏱️ Batas waktu 20 detik']
    }))
  }
  if (now() - room.startedAt > 20000) {
    addSoloProgress(ctx.m.sender, 'speedtype', false, 0, 70)
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.card({
      emoji: '⏰', title: 'WAKTU HABIS',
      body: [`Kata yang benar: *${room.phrase}*`],
      foot: [`Coba lagi: *${ctx.prefix}speedtype*`]
    }))
  }
  if (!ui.isCorrect(answer, room.phrase, { exact: true })) return send(ctx, '❌ Masih salah. Perhatikan penulisan dan kirim lagi sebelum waktu habis.')
  const seconds = (now() - room.startedAt) / 1000
  const reward = Math.max(80, Math.round(300 - seconds * 12))
  addSoloProgress(ctx.m.sender, 'speedtype', true, reward, 110)
  deleteRoom(key)
  saveDb()
  return send(ctx, ui.card({
    emoji: '⚡', title: 'BERHASIL!',
    body: [`⏱️ Waktu: *${seconds.toFixed(2)} detik*`],
    foot: [`🎁 +${reward} coin · ⭐ +110 XP`]
  }))
}

function randomMath() {
  const op = pick(OPERATIONS)
  let a = randomInt(3, 25)
  let b = randomInt(2, 20)
  if (op === '×') return { text: `${a} × ${b}`, answer: a * b }
  if (op === '+') return { text: `${a} + ${b}`, answer: a + b }
  if (b > a) [a, b] = [b, a]
  return { text: `${a} - ${b}`, answer: a - b }
}

async function cmdMathBattle(ctx) {
  const key = gameRoom(`${ctx.m.chat}:${ctx.m.sender}`, 'mathbattle')
  let room = getRoom(key)
  const answer = Number(ctx.args?.[0])
  if (!room) {
    const problem = randomMath()
    room = setRoom(key, {
      game: 'mathbattle', player: ctx.m.sender, problem, startedAt: now(), createdAt: now()
    })
    saveDb()
    return send(ctx, ui.card({
      emoji: '🧮', title: 'MATH BATTLE',
      body: ['Berapa hasilnya?', '', `🔢 *${problem.text} = ?*`, '', `▸ *${ctx.prefix}mathbattle <angka>*`],
      foot: ['⏱️ Batas waktu 15 detik']
    }))
  }
  if (now() - room.startedAt > 15000) {
    addSoloProgress(ctx.m.sender, 'mathbattle', false, 0, 60)
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.card({ emoji: '⏰', title: 'WAKTU HABIS', body: [`Jawaban yang benar: *${room.problem.answer}*`] }))
  }
  if (!Number.isFinite(answer)) return send(ctx, `❌ Masukkan angka. Contoh *${ctx.prefix}mathbattle 42*.`)
  if (answer !== room.problem.answer) {
    addSoloProgress(ctx.m.sender, 'mathbattle', false, 0, 60)
    const correctAnswer = room.problem.answer
    deleteRoom(key)
    saveDb()
    return send(ctx, ui.card({ emoji: '❌', title: 'JAWABAN SALAH', body: [`Jawaban yang benar: *${correctAnswer}*`] }))
  }
  const reward = Math.max(70, Math.round(220 - (now() - room.startedAt) / 50))
  addSoloProgress(ctx.m.sender, 'mathbattle', true, reward, 100)
  deleteRoom(key)
  saveDb()
  return send(ctx, ui.card({ emoji: '✅', title: 'JAWABAN BENAR!', foot: [`🎁 +${reward} coin · ⭐ +100 XP`] }))
}

async function cmdStats(ctx) {
  const p = getPlayer(ctx.m.sender)
  const total = Object.values(db.players).reduce((sum, x) => sum + (Number(x.xp) || 0), 0)
  const rate = p.games ? Math.round((p.wins / p.games) * 100) : 0
  return send(ctx, ui.card({
    emoji: '📊', title: 'PROFIL GAME',
    body: [
      `👤 ${mention(ctx.m.sender)}`, '',
      `🎮 Main     : ${p.games}`, `🏆 Menang   : ${p.wins}`, `💔 Kalah    : ${p.losses}`, `🤝 Seri     : ${p.draws}`,
      `📈 Win rate : ${rate}%  ${ui.bar(rate, 100)}`,
      `🔥 Streak terbaik: ${p.bestStreak}`, `⭐ XP : ${ui.money(p.xp)}`, `🪙 Coin: ${ui.money(p.coins)}`
    ],
    foot: [`🌍 Total XP seluruh pemain: ${ui.money(total)}`]
  }), { mentions: [ctx.m.sender] })
}

async function cmdRank(ctx) {
  const rows = Object.entries(db.players)
    .sort((a, b) => (Number(b[1].xp) || 0) - (Number(a[1].xp) || 0))
    .slice(0, 10)
  if (!rows.length) return send(ctx, ui.card({ emoji: '🏆', title: 'RANKING GAME', body: ['Belum ada data ranking game.', `Mulai main dengan *${ctx.prefix}gamehelp*`] }))
  const text = rows.map(([jid, p], i) => `${ui.medal(i)} ${mention(jid)}\n    ⭐ ${ui.money(p.xp)} XP · ${p.wins}W/${p.losses}L`)
  return send(ctx, ui.card({ emoji: '🏆', title: 'RANKING GAME TOP 10', body: text }), { mentions: rows.map(([jid]) => jid) })
}

function gameHelpText(prefix) {
  return ui.card({
    emoji: '🎮', title: 'GAME CENTER',
    body: [
      '*🤝 PvP (lawan teman)*',
      `▸ ${prefix}ttt @user`, `▸ ${prefix}suit @user`, `▸ ${prefix}connect4 @user`, '',
      '*🧠 Solo*',
      `▸ ${prefix}tebakangka`, `▸ ${prefix}dadu`, `▸ ${prefix}highlow`, `▸ ${prefix}memory`, `▸ ${prefix}speedtype`, `▸ ${prefix}mathbattle`, '',
      '*❓ Tebak-tebakan (🎧 = pakai audio)*',
      `▸ ${prefix}tebakkata  ▸ ${prefix}tebakibukota`, `▸ ${prefix}tebakhitung  ▸ ${prefix}tebakperibahasa`,
      `▸ ${prefix}asahotak  ▸ ${prefix}susunkata`, `▸ ${prefix}tebakgambar  ▸ ${prefix}tebakbendera`,
      `▸ ${prefix}tebakkimia  ▸ ${prefix}tebakemoji`, `▸ ${prefix}siapaaku  ▸ ${prefix}cepattepat`,
      `▸ ${prefix}family100  🎧 ${prefix}tebaklagu`, `🎧 ${prefix}tebakanime  🎧 ${prefix}tebakanimasi`, '',
      '*🛟 Bantuan saat bermain*',
      `▸ ${prefix}petunjuk  ▸ ${prefix}nyerah  ▸ ${prefix}skortebak`, '',
      '*📊 Statistik*',
      `▸ ${prefix}gamestats  ▸ ${prefix}gamerank`
    ],
    foot: ['💡 Jawaban tidak peka huruf besar/kecil']
  })
}

async function handle(command, ctx) {
  pruneRooms()
  const cmd = String(command || '').toLowerCase()
  switch (cmd) {
    case 'ttt': return cmdTtt(ctx)
    case 'suit': return cmdSuit(ctx)
    case 'connect4':
    case 'c4': return cmdConnect4(ctx)
    case 'tebakangka': return cmdGuessNumber(ctx)
    case 'dadu': return cmdDice(ctx)
    case 'highlow': return cmdHighLow(ctx)
    case 'memory':
    case 'memorygame': return cmdMemory(ctx)
    case 'speedtype': return cmdSpeedType(ctx)
    case 'mathbattle': return cmdMathBattle(ctx)
    case 'gamestats': return cmdStats(ctx)
    case 'gamerank': return cmdRank(ctx)
    case 'gamehelp':
      return send(ctx, gameHelpText(ctx.prefix || '.'))
    default:
      return quizCommand(cmd, ctx)
  }
}

const LEGACY_GAMES = {
  asahotak: { file: 'asahotak.json', icon: '🧠', title: 'ASAH OTAK', prompt: 'Pertanyaan', hint: true, allowPrivate: true },
  tebakkata: { file: 'tebakkata.json', icon: '🧩', title: 'TEBAK KATA', prompt: 'Petunjuk kata', hint: true, allowPrivate: true },
  tebakemoji: { file: 'tebakemoji.json', icon: '😎', title: 'TEBAK EMOJI', prompt: 'Tebak arti emoji ini', hint: true, bigQuestion: true, allowPrivate: true },
  siapaaku: { file: 'siapaaku.json', icon: '🕵️', title: 'SIAPA AKU?', prompt: 'Petunjuk', hint: true, allowPrivate: true },
  cepattepat: { file: 'cepattepat.json', icon: '⚡', title: 'CEPAT TEPAT', prompt: 'Pertanyaan', hint: false, allowPrivate: true },
  susunkata: { file: 'susunkata.json', icon: '🔤', title: 'SUSUN KATA', prompt: 'Susun huruf ini jadi kata', hint: true, bigQuestion: true, allowPrivate: true },
  tebakgambar: { file: 'tebakgambar.json', icon: '🖼️', title: 'TEBAK GAMBAR', image: true, hint: true, allowPrivate: true },
  tebakbendera: { file: 'tebakbendera.json', icon: '🚩', title: 'TEBAK BENDERA', prompt: 'Bendera negara apa ini?', hint: true, image: true, flag: true, splitAlias: true, exactAnswer: true, allowPrivate: true },
  tebakkimia: { file: 'tebakkimia.json', icon: '🧪', title: 'TEBAK KIMIA', prompt: 'Soal', hint: true, strictAnswer: true, allowPrivate: true },
  tebakibukota: { file: 'tebakibukota.json', icon: '🏛️', title: 'TEBAK IBU KOTA', prompt: 'Pertanyaan', hint: true, splitAlias: true, allowPrivate: true },
  tebakperibahasa: { file: 'tebakperibahasa.json', icon: '📜', title: 'TEBAK PERIBAHASA', prompt: 'Lengkapi peribahasa', hint: true, bigQuestion: true, splitAlias: true, allowPrivate: true },
  tebakhitung: { generator: 'math', icon: '🧮', title: 'TEBAK HITUNG', prompt: 'Hitung secepatnya', hint: false, bigQuestion: true, strictAnswer: true, allowPrivate: true },
  family100: { file: 'family100.json', icon: '👨‍👩‍👧‍👦', title: 'FAMILY 100', family: true },

  tebaklagu: { file: 'tebaklagu.json', icon: '🎵', title: 'TEBAK LAGU', prompt: 'Dengarkan potongan lagu ini, apa judulnya?', hint: true, audio: true, showArtistOnEasy: true, allowPrivate: true },
  tebakanime: { file: 'tebakanime.json', icon: '🎌', title: 'TEBAK ANIME', prompt: 'Dengarkan lagu opening/ending ini, ini dari anime apa?', hint: true, audio: true, allowPrivate: true },
  tebakanimasi: { file: 'tebakanimasi.json', icon: '🎬', title: 'TEBAK ANIMASI', prompt: 'Dengarkan lagu dari film/kartun animasi ini, apa judul animasinya?', hint: true, audio: true, allowPrivate: true },

  tebakheroml: { file: 'tebakheroml.json', icon: '🦸', title: 'TEBAK HERO ML', prompt: 'Hero Mobile Legends siapakah ini?', hint: true, splitAlias: true, allowPrivate: true },
  tebakan: { file: 'tebakan.json', icon: '🤔', title: 'TEBAK-TEBAKAN', prompt: 'Tebak-tebakan', hint: true, splitAlias: true, allowPrivate: true },
  tekateki: { file: 'asahotak.json', icon: '🧩', title: 'TEKA-TEKI', prompt: 'Teka-teki', hint: true, allowPrivate: true },
  tebakwarna: { generator: 'warna', icon: '🎨', title: 'TEBAK WARNA', prompt: 'Apa nama warna pada gambar ini?', image: true, hint: true, splitAlias: true, allowPrivate: true },

  tebakjkt: { icon: '🎀', title: 'TEBAK MEMBER JKT48', prompt: 'Siapakah member pada gambar ini?', image: true, hint: true, splitAlias: true, allowPrivate: true, remote: 'jkt' },
  tebaksurah: { icon: '📖', title: 'TEBAK SURAH', prompt: 'Ayat ini berasal dari surah apa?', hint: true, splitAlias: true, allowPrivate: true, remote: 'surah' },
  whowarna: { icon: '🎨', title: 'TES BUTA WARNA', prompt: 'Angka berapa yang kamu lihat pada gambar ini?', image: true, hint: false, strictAnswer: true, allowPrivate: true, remote: 'ishihara' },
  caklontong: { icon: '🧠', title: 'CAK LONTONG', prompt: 'Soal', hint: true, allowPrivate: false, remote: 'caklontong' }
}

const QUIZ_ALIASES = {
  f100: 'family100', cepat: 'cepattepat', tebakbenderav2: 'tebakbendera',
  tebakhitungan: 'tebakhitung', tebakperibahasa2: 'tebakperibahasa', ibukota: 'tebakibukota', peribahasa: 'tebakperibahasa',
  hitung: 'tebakhitung', kata: 'tebakkata',
  guesssong: 'tebaklagu', tebakkartun: 'tebakanimasi', tebakanimation: 'tebakanimasi',
  tbendera: 'tebakbendera', tk: 'tebakkata', emojiquiz: 'tebakemoji', siapakahaku: 'siapaaku', apakahaku: 'siapaaku',
  tebaktebakan: 'tebakan', riddle: 'tebakan', warnagame: 'tebakwarna', namawarna: 'tebakwarna',
  surah: 'tebaksurah'
}

const QUIZ_SECONDS = 60
const HINT_MAX_LEVEL = ui.MAX_HINTS
const wrongNoticeAt = new Map()

const DIFFICULTIES = {
  easy: { key: 'easy', label: 'Easy', icon: '🟢', seconds: 90, rewardMul: 0.75, hintStart: 'first', hints: true, bucket: 0, tier: 'mudah' },
  normal: { key: 'normal', label: 'Normal', icon: '🟡', seconds: 60, rewardMul: 1, hintStart: 'blank', hints: true, bucket: 1, tier: 'sedang' },
  hard: { key: 'hard', label: 'Hard', icon: '🔴', seconds: 40, rewardMul: 2, hintStart: null, hints: false, bucket: 2, tier: 'sulit' }
}
const DIFFICULTY_ALIASES = {
  easy: 'easy', mudah: 'easy', gampang: 'easy',
  normal: 'normal', sedang: 'normal', medium: 'normal', biasa: 'normal',
  hard: 'hard', sulit: 'hard', susah: 'hard'
}

function parseDifficulty(args) {
  const list = Array.isArray(args) ? args : []
  for (const raw of list) {
    const key = DIFFICULTY_ALIASES[String(raw || '').toLowerCase().trim()]
    if (key) return DIFFICULTIES[key]
  }
  return null
}

function pickByDifficulty(list, difficulty, answerOf) {
  if (!Array.isArray(list) || !list.length) return undefined
  if (!difficulty || list.length < 6) return pick(list)
  const sorted = list
    .map(item => ({ item, len: String(answerOf(item) || '').replace(/\s+/g, '').length }))
    .sort((a, b) => a.len - b.len)
  const third = Math.ceil(sorted.length / 3)
  const slice = difficulty.bucket === 0 ? sorted.slice(0, third)
    : difficulty.bucket === 1 ? sorted.slice(third, third * 2)
      : sorted.slice(third * 2)
  return pick((slice.length ? slice : sorted).map(entry => entry.item))
}

const legacyTimers = new Map()
let currentConnection = null
let activeLegacyReplySender = null

function normalizeAnswer(value) {
  return String(value || '').toLowerCase().trim()
}

function gameDataPath(file) {
  return path.join(__dirname, 'database', 'games', 'legacy', file)
}

function loadJsonArray(file) {
  try {
    const raw = JSON.parse(fs.readFileSync(gameDataPath(file), 'utf8'))
    return Array.isArray(raw) ? raw : []
  } catch (error) {
    console.error(`[GAMES DATA] ${file}:`, error.message)
    return []
  }
}

function clearLegacyTimer(key) {
  const timer = legacyTimers.get(key)
  if (timer) clearTimeout(timer)
  legacyTimers.delete(key)
}

function legacyRoomKey(chat) {
  return `${cleanJid(chat)}::legacy`
}

function chatScoreBoard(chat) {
  db.scores = db.scores && typeof db.scores === 'object' ? db.scores : {}
  const id = cleanJid(chat)
  db.scores[id] = db.scores[id] && typeof db.scores[id] === 'object' ? db.scores[id] : {}
  return db.scores[id]
}

function bumpChatScore(chat, jid, points = 1) {
  const board = chatScoreBoard(chat)
  board[jid] = (Number(board[jid]) || 0) + points
  return board[jid]
}

function legacyAnswerList(room) {
  if (Array.isArray(room?.aliases) && room.aliases.length) return room.aliases
  return [room?.answer]
}

function legacyDisplay(room) {
  return String(room?.display || room?.answer || '')
}

function familyBoard(room, { reveal = false } = {}) {
  const mentions = []
  const lines = (room.answers || []).map((item, i) => {
    const num = `${i + 1}.`
    if (item.by) {
      mentions.push(item.by)
      return `${num} ✅ *${String(item.display).toUpperCase()}*  ·  ${mention(item.by)}`
    }
    if (reveal) return `${num} ❌ ${String(item.display).toUpperCase()}`
    return `${num} ▫️ ${ui.slots(item.display)}`
  })
  return { lines, mentions }
}

function familyScoreLines(room) {
  const scores = Object.entries(room.scores || {}).sort((a, b) => b[1] - a[1])
  return {
    lines: scores.map(([jid, n], i) => `${ui.medal(i)} ${mention(jid)} — ${n} jawaban`),
    mentions: scores.map(([jid]) => jid)
  }
}

function legacyTimeoutCard(room) {
  if (room.game === 'family100') {
    const { lines } = familyBoard(room, { reveal: true })
    const found = (room.answers || []).filter(a => a.by).length
    const total = room.total || (room.answers || []).length
    const score = familyScoreLines(room)
    return {
      text: ui.tebakCard({
        emoji: '⏰', title: 'WAKTU HABIS',
        body: [`❓ *${room.question}*`, '', ...lines, ...(score.lines.length ? ['', '🏆 *Peringkat*', ...score.lines] : [])],
        foot: [`${ui.bar(found, total)} ${found}/${total} terjawab`]
      }),
      mentions: score.mentions
    }
  }
  const lines = []
  if (room.game !== 'tebakgambar' && !room.noQuestion && room.question) lines.push(`❓ ${room.question}`)
  lines.push(`✅ Jawaban: *${legacyDisplay(room)}*`)
  if (room.extra) lines.push(room.extra)
  return { text: ui.tebakCard({ emoji: '⏰', title: 'WAKTU HABIS', body: lines, foot: ['Tidak ada yang menjawab benar 😢'] }), mentions: [] }
}

async function deliverLegacyMessage(chat, text, quoteMessage, mentions = []) {
  const conn = currentConnection
  const options = mentions.length ? { mentions, contextInfo: { mentionedJid: mentions } } : {}
  if (typeof activeLegacyReplySender === 'function') {
    return activeLegacyReplySender(chat, text, quoteMessage, options)
  }
  if (!conn) return null
  return conn.sendMessage(chat, { text, ...(mentions.length ? { mentions } : {}) }, quoteMessage ? { quoted: quoteMessage } : undefined)
}

async function legacyTimeout(key) {
  const room = db.rooms[key]
  if (!room || room.kind !== 'legacy') return
  clearLegacyTimer(key)
  delete db.rooms[key]
  saveDb()
  if (!currentConnection && typeof activeLegacyReplySender !== 'function') return
  const quoteMessage = room.quoteMessage?.key && room.quoteMessage?.message ? room.quoteMessage : null
  const card = legacyTimeoutCard(room)
  try {
    await deliverLegacyMessage(room.chat, card.text, quoteMessage, card.mentions)
  } catch (error) {
    console.error('[LEGACY GAME TIMEOUT SEND]', error?.stack || error)
  }
}

function scheduleLegacyTimeout(key, room) {
  clearLegacyTimer(key)
  const delay = Math.max(50, Number(room.expiresAt) - now())
  legacyTimers.set(key, setTimeout(() => legacyTimeout(key), delay))
}

function restoreLegacyTimers(conn, replySender) {
  if (typeof replySender === 'function') activeLegacyReplySender = replySender
  if (currentConnection === conn && legacyTimers.size > 0) return
  currentConnection = conn
  const current = now()
  for (const [key, room] of Object.entries(db.rooms)) {
    if (room?.kind !== 'legacy') continue
    if (Number(room.expiresAt) <= current) {
      legacyTimeout(key).catch(() => {})
    } else {
      scheduleLegacyTimeout(key, room)
    }
  }
}

function createLegacyRoom(chat, game, payload, sourceMessage = null, config = {}) {
  const key = legacyRoomKey(chat)
  if (db.rooms[key]) return { key, room: db.rooms[key], active: true }
  const quoteMessage = sourceMessage?.key && sourceMessage?.message
    ? {
        key: sourceMessage.key,
        message: sourceMessage.message,
        pushName: String(sourceMessage.pushName || '')
      }
    : null
  const room = setRoom(key, {
    kind: 'legacy',
    game,
    chat,
    createdAt: now(),
    expiresAt: now() + (Number(config.seconds) > 0 ? Number(config.seconds) : QUIZ_SECONDS) * 1000,
    allowPrivate: Boolean(config.allowPrivate),
    starter: cleanJid(sourceMessage?.sender),
    ...payload,
    quoteMessage
  })
  scheduleLegacyTimeout(key, room)
  saveDb()
  return { key, room, active: false }
}

function legacyAnswerText(item) {
  return String(item?.jawaban ?? item?.answer ?? '').trim()
}

function generateMath(forcedTier = null) {
  const tier = forcedTier || pick(['mudah', 'sedang', 'sulit'])
  let expr
  let result
  if (tier === 'mudah') {
    const a = randomInt(10, 99)
    const b = randomInt(10, 99)
    if (Math.random() < 0.5) { expr = `${a} + ${b}`; result = a + b } else { const hi = Math.max(a, b); const lo = Math.min(a, b); expr = `${hi} - ${lo}`; result = hi - lo }
  } else if (tier === 'sedang') {
    const a = randomInt(3, 15)
    const b = randomInt(3, 12)
    const c = randomInt(2, 40)
    if (Math.random() < 0.5) { expr = `${a} × ${b}`; result = a * b } else { expr = `${a} × ${b} + ${c}`; result = a * b + c }
  } else {
    const a = randomInt(2, 30)
    const b = randomInt(2, 30)
    const c = randomInt(2, 9)
    const t = randomInt(0, 2)
    if (t === 0) { expr = `(${a} + ${b}) × ${c}`; result = (a + b) * c } else if (t === 1) { expr = `${a * c} - ${b} + ${c}`; result = a * c - b + c } else { expr = `${a} + ${b} × ${c}`; result = a + b * c }
  }
  return { soal: `${expr} = ?`, jawaban: String(result), level: tier, reward: tier === 'mudah' ? 15 : tier === 'sedang' ? 20 : 30 }
}

function resolveQuizGame(name) {
  const key = String(name || '').toLowerCase()
  const game = QUIZ_ALIASES[key] || key
  return LEGACY_GAMES[game] ? game : null
}

function quizReward(room) {
  return Number(room?.reward) > 0 ? Number(room.reward) : 20
}

async function sendDifficultyPicker(ctx, game, config) {
  return sharedDifficultyPicker(ctx, { command: game, icon: config.icon, title: config.title })
}

const AUDIO_MAX_ATTEMPTS = 6
const audioStarting = new Set()

function shuffled(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function audioCandidates(list, difficulty) {
  const sameLevel = list.filter(entry => Number(entry?.level) === difficulty.bucket)
  if (sameLevel.length < 3) return shuffled(list)
  const rest = list.filter(entry => !sameLevel.includes(entry))
  return [...shuffled(sameLevel), ...shuffled(rest)]
}

async function prepareAudioQuestion(candidates) {
  try {
    return await getFirstAvailableAudio(candidates, { maxAttempts: AUDIO_MAX_ATTEMPTS })
  } catch (error) {
    console.error('[GAMES AUDIO]', error?.stack || error)
    return null
  }
}

function buildQuestionCard({ config, difficulty, prefix, display, reward, bodyLines = [] }) {
  const body = [...bodyLines, `📶 Tingkat: ${difficulty.icon} ${difficulty.label}`]
  if (config.hint && difficulty.hintStart) {
    const hint = ui.hintView(display, { level: 0, start: difficulty.hintStart })
    body.push(`💡 Petunjuk: \`${hint.text}\``, `🔠 ${hint.letters} huruf`)
  } else if (config.hint) {
    body.push(`🔠 ${ui.countLetters(display)} huruf · tanpa petunjuk`)
  }
  const canHint = Boolean(config.hint && difficulty.hints)
  return ui.tebakCard({
    emoji: config.icon, title: config.title, body,
    foot: [`⏱️ ${difficulty.seconds} detik · 🎁 +${reward} limit`],
    tail: canHint
      ? `✍️ Reply pesan soal ini untuk menjawab · ${prefix}petunjuk · ${prefix}nyerah`
      : `✍️ Reply pesan soal ini untuk menjawab · ${prefix}nyerah`
  })
}

async function startAudioGame(ctx, game, config, difficulty) {
  const prefix = ctx.prefix || '.'
  const key = legacyRoomKey(ctx.m.chat)
  if (audioStarting.has(key)) {
    await send(ctx, '⏳ Audio soal sedang disiapkan, tunggu sebentar ya.')
    return true
  }
  const list = loadJsonArray(config.file)
  if (!list.length) {
    await send(ctx, `❌ Data game *${game}* tidak tersedia.`)
    return true
  }

  audioStarting.add(key)
  try {
    try { await ctx.conn?.sendPresenceUpdate?.('recording', ctx.m.chat) } catch {}
    const prepared = await prepareAudioQuestion(audioCandidates(list, difficulty))
    if (!prepared) {
      await send(ctx, ui.tebakCard({
        emoji: '⚠️', title: config.title,
        body: ['Semua sumber audio sedang tidak bisa diakses.', 'Ini hanya sementara, bukan salahmu.'],
        foot: [`Coba lagi sebentar: ${prefix}${game}`]
      }))
      return true
    }

    const { item, found, buffer, mimetype } = prepared
    const rawAnswer = String(item.jawaban || '').trim()
    const aliases = ui.splitAliases(rawAnswer)
    const display = aliases[0] || rawAnswer
    const baseReward = Number(item.reward) > 0 ? Number(item.reward) : 20
    const payload = {
      question: '', noQuestion: true, answer: display, display, aliases,
      hintLevel: 0,
      hintStart: difficulty.hintStart || null,
      chances: {},
      difficulty: difficulty.key,
      reward: Math.max(1, Math.round(baseReward * difficulty.rewardMul)),
      extra: `🎵 Lagu: *${found.title}* — ${found.artist}`
    }
    const created = createLegacyRoom(ctx.m.chat, game, payload, ctx.m, { ...config, seconds: difficulty.seconds })
    if (created.active) {
      await send(ctx, '⏳ Masih ada game aktif di chat ini.')
      return true
    }

    const bodyLines = [`🎧 *${config.prompt}*`]
    if (config.showArtistOnEasy && difficulty.bucket === 0 && found.artist) bodyLines.push(`🎤 Penyanyi: *${found.artist}*`)
    await send(ctx, buildQuestionCard({ config, difficulty, prefix, display, reward: payload.reward, bodyLines }))

    try {
      await ctx.conn.sendMessage(ctx.m.chat, { audio: buffer, mimetype: mimetype || 'audio/mpeg', ptt: false }, { quoted: ctx.m })
    } catch (error) {
      console.error('[GAMES AUDIO SEND]', error?.stack || error)
      clearLegacyTimer(created.key)
      delete db.rooms[created.key]
      saveDb()
      await send(ctx, `❌ Audio gagal dikirim, game dibatalkan. Coba lagi: ${prefix}${game}`)
    }
    return true
  } finally {
    audioStarting.delete(key)
    try { await ctx.conn?.sendPresenceUpdate?.('paused', ctx.m.chat) } catch {}
  }
}

async function startLegacyGame(ctx, gameName) {
  const game = resolveQuizGame(gameName)
  const config = game ? LEGACY_GAMES[game] : null
  if (!config) return false
  if (!ctx.m.isGroup && !config.allowPrivate) {
    await send(ctx, ui.tebakCard({ emoji: '🚫', title: config.title, body: ['Game ini hanya bisa dimainkan di grup.'] }))
    return true
  }
  const key = legacyRoomKey(ctx.m.chat)
  const active = getRoom(key)
  if (active?.kind === 'legacy') {
    const left = Math.max(0, Math.ceil((Number(active.expiresAt) - now()) / 1000))
    await send(ctx, ui.tebakCard({
      emoji: '⏳', title: 'GAME MASIH AKTIF',
      body: [`*${String(LEGACY_GAMES[active.game]?.title || active.game)}* masih berjalan di chat ini.`, 'Selesaikan dulu sebelum membuat game baru.'],
      foot: [`⏱️ Sisa ${left} detik`, `Menyerah: *${ctx.prefix || '.'}nyerah*`]
    }))
    return true
  }
  const prefix = ctx.prefix || '.'

  const difficulty = config.family ? null : parseDifficulty(ctx.args)
  if (!config.family && !difficulty) return sendDifficultyPicker(ctx, game, config)
  if (difficulty) await sendDifficultyChosen(ctx, difficulty, config.title)

  if (config.audio) return startAudioGame(ctx, game, config, difficulty)

  let item
  try {
    if (config.generator === 'math') item = generateMath(difficulty?.tier)
    else if (config.generator === 'warna') item = pick(sources.WARNA)
    else if (config.family) item = pick(loadJsonArray(config.file))
    else {
      const items = config.remote ? await loadRemoteItems(config.remote) : loadJsonArray(config.file)
      item = pickByDifficulty(items, difficulty, entry => String(mapRemoteQuestion(config, entry).answer).split('/')[0])
    }
  } catch (error) {
    console.error(`[GAMES DATA] ${game}:`, error?.message || error)
    await send(ctx, ui.tebakCard({
      emoji: '⚠️', title: config.title,
      body: ['Sumber soal sedang tidak bisa diakses.', 'Ini hanya sementara, bukan salahmu.'],
      tail: `🔁 Coba lagi sebentar: ${prefix}${game}`
    }))
    return true
  }
  if (!item) {
    await send(ctx, `❌ Data game *${game}* tidak tersedia.`)
    return true
  }

  if (config.family) {
    const raw = Array.isArray(item.jawaban) ? item.jawaban : []
    const answers = raw.map(value => {
      const aliases = String(value).split('/').map(v => v.trim()).filter(Boolean)
      return { display: aliases[0] || String(value).trim(), aliases, by: null }
    }).filter(v => v.display && v.aliases.length)
    if (!answers.length) {
      await send(ctx, `❌ Data game *${game}* tidak valid.`)
      return true
    }
    const created = createLegacyRoom(ctx.m.chat, game, {
      question: String(item.soal || ''), answers, total: answers.length, scores: {}, hintLevel: 0
    }, ctx.m, config)
    if (created.active) {
      await send(ctx, '⏳ Masih ada game aktif di chat ini.')
      return true
    }
    const board = familyBoard(created.room)
    await send(ctx, ui.tebakCard({
      emoji: config.icon, title: config.title,
      body: [`❓ *${created.room.question}*`, '', ...board.lines],
      foot: [`🎯 ${answers.length} jawaban tersembunyi`, `⏱️ ${QUIZ_SECONDS} detik · 🎁 +20 limit tiap jawaban`],
      tail: `✍️ Reply pesan soal ini untuk menjawab · ${prefix}petunjuk · ${prefix}nyerah`
    }))
    return true
  }

  const mapped = mapRemoteQuestion(config, item)
  if (config.generator === 'warna') {
    try { mapped.imageBuffer = await sources.makeSwatch(item.hex) } catch (error) {
      console.error('[GAMES WARNA]', error?.message || error)
      await send(ctx, `❌ Gambar warna gagal dibuat. Coba lagi: ${prefix}${game}`)
      return true
    }
  }
  const rawAnswer = mapped.answer
  const aliases = mapped.aliases || (config.splitAlias ? ui.splitAliases(rawAnswer) : [rawAnswer])
  const display = aliases[0] || rawAnswer
  const question = mapped.question
  const baseReward = Number(item.reward) > 0 ? Number(item.reward) : 20
  const rewardMul = config.generator === 'math' ? 1 : difficulty.rewardMul
  const payload = {
    question, answer: display, display, aliases,
    hintLevel: 0,
    hintStart: difficulty.hintStart || null,
    chances: {},
    difficulty: difficulty.key,
    reward: Math.max(1, Math.round(baseReward * rewardMul))
  }
  if (mapped.extra) payload.extra = mapped.extra
  if (typeof mapped.image === 'string') payload.image = mapped.image

  const created = createLegacyRoom(ctx.m.chat, game, payload, ctx.m, { ...config, seconds: difficulty.seconds })
  if (created.active) {
    await send(ctx, '⏳ Masih ada game aktif di chat ini.')
    return true
  }

  const bodyLines = []
  if (config.image) {
    if (config.prompt) bodyLines.push(`❓ *${config.prompt}*`)
    if (question) bodyLines.push(`📝 ${question}`)
  } else if (config.bigQuestion) {
    bodyLines.push(`❓ *${config.prompt}*`, `    ${question}`)
  } else {
    bodyLines.push(`❓ *${config.prompt || 'Soal'}*`, question)
  }
  const card = buildQuestionCard({ config, difficulty, prefix, display, reward: payload.reward, bodyLines })
  const imageSource = mapped.imageBuffer || mapped.image
  if (config.image && imageSource) {
    const candidates = mapped.imageBuffer ? [mapped.imageBuffer] : [mapped.image, ...(mapped.imageFallbacks || [])]
    let sent = false
    let lastError
    for (const candidate of candidates) {
      try {
        await ctx.conn.sendMessage(ctx.m.chat, { image: Buffer.isBuffer(candidate) ? candidate : { url: candidate }, caption: card }, { quoted: ctx.m })
        sent = true
        break
      } catch (error) {
        lastError = error
      }
    }
    if (sent) return true
    console.error('[GAMES IMAGE SEND]', lastError?.stack || lastError)
    if (config.flag && mapped.emoji) {
      // Semua sumber gambar bendera gagal: game tetap jalan memakai emoji bendera.
      const fallbackCard = buildQuestionCard({
        config, difficulty, prefix, display, reward: payload.reward,
        bodyLines: [`❓ *${config.prompt}*`, `    ${mapped.emoji}`]
      })
      await send(ctx, fallbackCard)
      return true
    }
    clearLegacyTimer(created.key)
    delete db.rooms[created.key]
    saveDb()
    await send(ctx, `❌ Gambar gagal dikirim, game dibatalkan. Coba lagi: ${prefix}${game}`)
    return true
  }
  await send(ctx, card)
  if (mapped.audioUrl) {
    try { await ctx.conn.sendMessage(ctx.m.chat, { audio: { url: mapped.audioUrl }, mimetype: 'audio/mpeg' }, { quoted: ctx.m }) } catch (error) {
      console.warn('[GAMES AUDIO URL SEND]', error?.message || error)
    }
  }
  return true
}

async function loadRemoteItems(kind) {
  if (kind === 'jkt') return sources.loadJkt()
  if (kind === 'ishihara') return sources.loadIshihara()
  if (kind === 'caklontong') return sources.loadCakLontong()
  if (kind === 'surah') return sources.loadSurah()
  return []
}

// Kode negara (ISO 3166-1 alpha-2, atau gb-sct dst. untuk Skotlandia/Inggris/Wales) dari emoji bendera.
function flagCodeFromEmoji(emoji) {
  const cps = Array.from(String(emoji || '')).map(char => char.codePointAt(0))
  if (cps.length === 2 && cps.every(cp => cp >= 0x1F1E6 && cp <= 0x1F1FF)) {
    return String.fromCharCode(...cps.map(cp => cp - 0x1F1E6 + 97))
  }
  if (cps[0] === 0x1F3F4) {
    const tag = cps.filter(cp => cp >= 0xE0061 && cp <= 0xE007A).map(cp => String.fromCharCode(cp - 0xE0000)).join('')
    if (tag.length > 2) return `${tag.slice(0, 2)}-${tag.slice(2)}`
  }
  return ''
}

// Gambar bendera: sumber utama flagcdn, cadangan flagpedia (CDN yang sama dengan bot versi lama).
function flagImageUrls(emoji) {
  const code = flagCodeFromEmoji(emoji)
  if (!code) return []
  return [`https://flagcdn.com/w640/${code}.png`, `https://flagpedia.net/data/flags/w580/${code}.png`]
}

function mapRemoteQuestion(config, item) {
  if (config.flag) {
    const urls = flagImageUrls(item.soal)
    return { answer: legacyAnswerText(item), question: '', image: urls[0] || '', imageFallbacks: urls.slice(1), emoji: String(item.soal || '') }
  }
  if (config.remote === 'jkt') return { answer: String(item.jawaban || '').trim(), question: '', image: item.gambar }
  if (config.remote === 'ishihara') return { answer: String(item.correct ?? '').trim(), question: '', image: item.image }
  if (config.remote === 'caklontong') return { answer: String(item.jawaban || '').trim(), question: String(item.soal || ''), extra: item.deskripsi ? `📖 ${item.deskripsi}` : '' }
  if (config.remote === 'surah') {
    const info = sources.surahInfo(item.surahNumber)
    const question = item.kind === 'ayat' ? `"${item.text}"` : `Surah nomor *${info.number}* bernama apa?`
    return { answer: info.name, aliases: info.aliases, question, audioUrl: item.audio || '', extra: `📖 Surah ke-${info.number}` }
  }
  if (config.generator === 'warna') return { answer: item.names[0], aliases: item.names, question: '', hex: item.hex }
  return {
    answer: legacyAnswerText(item),
    question: config.image ? String(item.deskripsi || '') : String(item.soal || ''),
    image: config.image ? String(item.img || '') : '',
    extra: item.deskripsi && !config.image ? `📖 ${item.deskripsi}` : ''
  }
}

async function cmdQuizHint(ctx) {
  const key = legacyRoomKey(ctx.m.chat)
  const room = getRoom(key)
  const prefix = ctx.prefix || '.'
  if (!room || room.kind !== 'legacy') return send(ctx, ui.tebakCard({ emoji: '💡', title: 'PETUNJUK', body: ['Belum ada game yang berjalan.'], tail: `Mulai dengan *${prefix}gamehelp*` }))
  const config = LEGACY_GAMES[room.game] || {}
  const left = Math.max(0, Math.ceil((Number(room.expiresAt) - now()) / 1000))
  if (config.family) {
    const hidden = (room.answers || []).filter(a => !a.by)
    if (!hidden.length) return send(ctx, '✅ Semua jawaban sudah ditemukan.')
    if ((Number(room.hintLevel) || 0) >= HINT_MAX_LEVEL) {
      return send(ctx, ui.tebakCard({ emoji: '💡', title: 'PETUNJUK HABIS', body: [`Petunjuk sudah dipakai ${HINT_MAX_LEVEL}x di soal ini.`], tail: `🏳️ ${prefix}nyerah` }))
    }
    room.hintLevel = (Number(room.hintLevel) || 0) + 1
    room.updatedAt = now()
    saveDb()
    const target = pick(hidden)
    const view = ui.hintView(target.display, { level: 0, start: 'first' })
    return send(ctx, ui.tebakCard({
      emoji: '💡', title: 'PETUNJUK FAMILY 100',
      body: ['Salah satu jawaban yang belum ketemu:', `\`${view.text}\``, `🔠 ${view.letters} huruf`],
      foot: [`🔎 Petunjuk ${room.hintLevel}/${HINT_MAX_LEVEL} · ⏱️ Sisa ${left} detik`],
      tail: '✍️ Reply pesan soal ini untuk menjawab'
    }))
  }
  if (!config.hint) return send(ctx, ui.tebakCard({ emoji: '💡', title: 'PETUNJUK', body: ['Soal ini tidak punya petunjuk.'], tail: `🏳️ ${prefix}nyerah` }))
  if (room.difficulty === 'hard') return send(ctx, ui.tebakCard({ emoji: '🔴', title: 'MODE HARD', body: ['Mode Hard tidak menyediakan petunjuk.'], tail: `🏳️ ${prefix}nyerah` }))

  const start = room.hintStart || 'blank'
  const current = ui.hintView(legacyDisplay(room), { level: Number(room.hintLevel) || 0, start })
  if (current.exhausted) {
    return send(ctx, ui.tebakCard({
      emoji: '💡', title: 'PETUNJUK HABIS',
      body: [`\`${current.text}\``, `🔠 ${current.letters} huruf`],
      foot: [`🔎 Petunjuk ${current.level}/${current.max} · ⏱️ Sisa ${left} detik`],
      tail: `✍️ Reply pesan soal ini untuk menjawab · ${prefix}nyerah`
    }))
  }
  room.hintLevel = current.level + 1
  room.updatedAt = now()
  saveDb()
  const view = ui.hintView(legacyDisplay(room), { level: room.hintLevel, start })
  const note = view.words > 1 ? `Kata ke-${view.level} dibuka` : `Huruf ke-${view.level} dibuka`
  return send(ctx, ui.tebakCard({
    emoji: '💡', title: 'PETUNJUK',
    body: [`\`${view.text}\``, `🔠 ${view.letters} huruf`],
    foot: [`🔎 ${note} · Petunjuk ${view.level}/${view.max} · ⏱️ Sisa ${left} detik`],
    tail: `✍️ Reply pesan soal ini untuk menjawab · ${prefix}nyerah`
  }))
}

async function cmdQuizGiveUp(ctx) {
  const key = legacyRoomKey(ctx.m.chat)
  const room = getRoom(key)
  const prefix = ctx.prefix || '.'
  if (!room || room.kind !== 'legacy') return send(ctx, ui.tebakCard({ emoji: '🏳️', title: 'MENYERAH', body: ['Tidak ada game yang sedang berjalan.'] }))
  clearLegacyTimer(key)
  delete db.rooms[key]
  saveDb()
  const card = legacyTimeoutCard(room)
  const text = card.text.replace('⏰ *WAKTU HABIS*', '🏳️ *MENYERAH*').replace('Tidak ada yang menjawab benar 😢', `Main lagi: ${prefix}${room.game}`)
  return send(ctx, text, { mentions: card.mentions })
}

async function cmdQuizScore(ctx) {
  const board = chatScoreBoard(ctx.m.chat)
  const rows = Object.entries(board).sort((a, b) => b[1] - a[1]).slice(0, 10)
  if (!rows.length) {
    return send(ctx, ui.tebakCard({ emoji: '🏆', title: 'SKOR TEBAK-TEBAKAN', body: ['Belum ada skor di chat ini.', `Mulai dengan *${ctx.prefix || '.'}gamehelp*`] }))
  }
  return send(ctx, ui.tebakCard({
    emoji: '🏆', title: 'SKOR TEBAK-TEBAKAN',
    body: rows.map(([jid, n], i) => `${ui.medal(i)} ${mention(jid)} — *${n}* kemenangan`),
    foot: ['Skor khusus chat ini']
  }), { mentions: rows.map(([jid]) => jid) })
}

async function cmdQuizMenu(ctx) {
  const p = ctx.prefix || '.'
  return send(ctx, ui.tebakCard({
    emoji: '🎯', title: 'TEBAK-TEBAKAN',
    body: [
      '*Pilih permainan:*',
      `▸ ${p}tebak kata — 🧩 Tebak kata`,
      `▸ ${p}tebak ibukota — 🏛️ Ibu kota negara`,
      `▸ ${p}tebak hitung — 🧮 Hitung cepat`,
      `▸ ${p}tebak peribahasa — 📜 Peribahasa`,
      '',
      'Atau langsung: *.tebakkata*, *.tebakibukota*, *.tebakhitung*, *.tebakperibahasa*'
    ],
    foot: ['Setelah memilih game, pilih tingkat: Easy / Normal / Hard', 'Jawab langsung di chat tanpa perintah', 'Huruf besar/kecil dianggap sama'],
    tail: `${p}petunjuk · ${p}nyerah · ${p}skortebak`
  }))
}

async function quizCommand(command, ctx) {
  const cmd = String(command || '').toLowerCase()
  if (cmd === 'petunjuk' || cmd === 'hint') return cmdQuizHint(ctx)
  if (cmd === 'nyerah' || cmd === 'menyerah') return cmdQuizGiveUp(ctx)
  if (cmd === 'skortebak' || cmd === 'skorgame') return cmdQuizScore(ctx)
  if (cmd === 'tebak') {
    const mode = String(ctx.args?.[0] || '').toLowerCase()
    const target = resolveQuizGame(mode === 'kata' || mode === 'ibukota' || mode === 'hitung' || mode === 'peribahasa' ? mode : '')
    if (!target) return cmdQuizMenu(ctx)
    return startLegacyGame(ctx, target)
  }
  const game = resolveQuizGame(cmd)
  if (game) return startLegacyGame(ctx, game)
  return false
}

async function handleWrongAttempt({ ctx, room, key, rawBody, sender, reply, prefix }) {
  const config = LEGACY_GAMES[room.game] || {}
  const hiddenAnswers = config.family ? (room.answers || []).filter(a => !a.by).map(a => a.display) : []
  const referenceAnswer = config.family ? (hiddenAnswers.sort((a, b) => b.length - a.length)[0] || '') : legacyDisplay(room)
  if (!ui.looksLikeAttempt(rawBody, referenceAnswer)) return false

  // Salah menjawab tidak dibatasi: pemain boleh mencoba lagi sampai waktu habis atau ada yang benar.
  room.updatedAt = now()

  const chat = ctx.m.chat
  const lastAt = Number(wrongNoticeAt.get(chat) || 0)
  const throttled = now() - lastAt < 1200
  if (wrongNoticeAt.size > 500) wrongNoticeAt.clear()
  if (throttled) {
    try { await ctx.conn?.sendMessage?.(chat, { react: { text: '❌', key: ctx.m.key } }) } catch {}
    return true
  }
  wrongNoticeAt.set(chat, now())
  const tag = mention(sender)
  const canHint = Boolean(config.family || (config.hint && room.difficulty !== 'hard'))
  const text = ui.wrongCard({ mention: tag, prefix, canHint })
  await reply(text, { mentions: [sender] })
  return true
}

async function processLegacyAnswer(ctx) {
  if (!ctx?.m || ctx.m?.key?.fromMe) return false
  const key = legacyRoomKey(ctx.m.chat)
  const room = getRoom(key)
  if (!room || room.kind !== 'legacy') return false
  if (!ctx.m.isGroup && !room.allowPrivate) return false
  if (room.expiresAt <= now()) {
    await legacyTimeout(key)
    return true
  }

  const rawBody = String(ctx.body ?? '').trim()
  if (!rawBody) return false
  if (ctx.isCmd === true || /^[.!#/$][a-zA-Z]/.test(rawBody)) return false

  if (!membalasPesanBot(ctx.conn, ctx.m)) return false
  const prefix = ctx.prefix || '.'
  const sender = ctx.m.sender
  const reply = async (message, options = {}) => {
    const opts = { ...options }
    if (Array.isArray(opts.mentions) && opts.mentions.length && !opts.contextInfo) opts.contextInfo = { mentionedJid: opts.mentions }
    if (typeof ctx.reply === 'function') return ctx.reply(message, opts)
    return ctx.conn.sendMessage(ctx.m.chat, { text: message, ...(opts.mentions ? { mentions: opts.mentions } : {}) }, { quoted: ctx.m })
  }

  if (room.game === 'family100') {
    const answers = Array.isArray(room.answers) ? room.answers : []
    const hitIndex = answers.findIndex(item => !item.by && ui.isCorrect(rawBody, item.aliases))
    if (hitIndex === -1) return handleWrongAttempt({ ctx, room, key, rawBody, sender, reply, prefix })
    const hit = answers[hitIndex]
    hit.by = sender
    room.scores = room.scores || {}
    room.scores[sender] = (Number(room.scores[sender]) || 0) + 1
    room.updatedAt = now()
    if (ctx.rewardLimit) ctx.rewardLimit(sender, 20)
    const total = room.total || answers.length
    const found = answers.filter(a => a.by).length
    const board = familyBoard(room)
    if (found >= total) {
      const score = familyScoreLines(room)
      addStat(sender, 'family100', 'win', 0)
      Object.keys(room.scores).forEach(jid => bumpChatScore(room.chat, jid, room.scores[jid]))
      clearLegacyTimer(key)
      delete db.rooms[key]
      saveDb()
      await reply(ui.tebakCard({
        emoji: '🎉', title: 'FAMILY 100 SELESAI!',
        body: [`❓ *${room.question}*`, '', ...board.lines, '', '🏆 *Peringkat*', ...score.lines],
        foot: [`${ui.bar(total, total)} ${total}/${total} terjawab`, '🎁 +20 limit tiap jawaban benar'],
        tail: `Main lagi: ${prefix}family100`
      }), { mentions: [...new Set([...board.mentions, ...score.mentions])] })
      return true
    }
    saveDb()
    await reply(ui.tebakCard({
      emoji: '✅', title: 'JAWABAN BENAR!',
      body: [
        `👤 ${mention(sender)} menemukan *${String(hit.display).toUpperCase()}*`, '',
        `❓ *${room.question}*`, ...board.lines
      ],
      foot: [`${ui.bar(found, total)} ${found}/${total} terjawab`, '🎁 +20 limit'],
      tail: `${prefix}petunjuk · ${prefix}nyerah`
    }), { mentions: [...new Set([sender, ...board.mentions])] })
    return true
  }

  if (!ui.isCorrect(rawBody, legacyAnswerList(room), { exact: Boolean(LEGACY_GAMES[room.game]?.exactAnswer), strict: Boolean(LEGACY_GAMES[room.game]?.strictAnswer) })) {
    return handleWrongAttempt({ ctx, room, key, rawBody, sender, reply, prefix })
  }

  const reward = quizReward(room)
  const seconds = Math.max(1, Math.round((now() - Number(room.createdAt || now())) / 1000))
  addStat(sender, room.game, 'win', 0)
  const score = bumpChatScore(room.chat, sender, 1)
  if (ctx.rewardLimit) ctx.rewardLimit(sender, reward)
  clearLegacyTimer(key)
  delete db.rooms[key]
  saveDb()
  const lines = [`👤 ${mention(sender)}`]
  if (room.game !== 'tebakgambar' && !room.noQuestion && room.question) lines.push(`❓ ${room.question}`)
  lines.push('', `✅ Jawaban: *${legacyDisplay(room)}*`)
  if (room.extra) lines.push(room.extra)
  await reply(ui.tebakCard({
    emoji: '🎉', title: 'JAWABAN BENAR!',
    body: lines,
    foot: [`⚡ Dijawab dalam ${seconds} detik`, `🎁 +${reward} limit · 🏅 Skor chat: ${score}`],
    tail: `Main lagi: ${prefix}${room.game}`
  }), { mentions: [sender] })
  return true
}

const legacyCommands = Object.keys(LEGACY_GAMES).concat(['f100', 'cepat', 'tebak', 'petunjuk', 'nyerah', 'skortebak'])

function getActiveGame(chat) {
  const room = getRoom(legacyRoomKey(chat))
  if (!room || room.kind !== 'legacy') return null
  return { game: room.game, title: LEGACY_GAMES[room.game]?.title || room.game, starter: room.starter, left: Math.max(0, Math.ceil((Number(room.expiresAt) - now()) / 1000)) }
}

export default {
  getActiveGame,
  handle,
  startLegacyGameForCase: (game, ctx) => startLegacyGame(ctx, game),
  processLegacyAnswer,
  quizCommand,
  restoreLegacyTimers,
  legacyCommands,
  commands: [
    ...legacyCommands,
    'ttt','suit','connect4','c4','tebakangka','dadu','highlow',
    'memory','memorygame','speedtype','mathbattle','gamestats','gamerank','gamehelp','tebak','petunjuk','nyerah','skortebak'
  ]
}

