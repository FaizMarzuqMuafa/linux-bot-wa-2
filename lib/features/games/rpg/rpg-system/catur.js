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

import { isBot, chessPick, sqName, BOT_ID, parseBotArgs, LEVEL_LABEL, chessEval } from '../../board/board-ai.js'
import { bgRecord, bgParseBet } from '../../board/board-meta.js'
import { saveSoon } from './rpg-core.js'
import { bgAddCoin, bgCoin, fmt, game } from './rpg-state.js'


const CT_WHITE = '♙♖♘♗♕♔'
const CT_BLACK = '♟♜♞♝♛♚'
const CT_VAL = { '♙': 1, '♟': 1, '♘': 3, '♞': 3, '♗': 3, '♝': 3, '♖': 5, '♜': 5, '♕': 9, '♛': 9 }
const CT_WAIT = 3 * 60 * 1000
const ctTimers = new Map()

const ctSide = (p) => (p && CT_WHITE.includes(p) ? 'white' : p && CT_BLACK.includes(p) ? 'black' : null)
const ctStore = () => { const c = game().catur; c.games ||= {}; c.skor ||= {}; return c }
const ctNum = (jid) => String(jid || '').split('@')[0]
const ctTag = (jid) => (isBot(jid) ? '🤖 Bot' : '@' + ctNum(jid))
const ctPoin = (s) => (s.menang || 0) * 3 + (s.seri || 0)

function ctBoard() {
    return [
        ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'],
        ['♟', '♟', '♟', '♟', '♟', '♟', '♟', '♟'],
        ['', '', '', '', '', '', '', ''], ['', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', ''], ['', '', '', '', '', '', '', ''],
        ['♙', '♙', '♙', '♙', '♙', '♙', '♙', '♙'],
        ['♖', '♘', '♗', '♕', '♔', '♗', '♘', '♖']
    ]
}

export function caturPapan(board) {
    let s = ''
    for (let r = 0; r < 8; r++) {
        s += (8 - r) + ' '
        for (let c = 0; c < 8; c++) s += board[r][c] || '⬛'
        s += '\n'
    }
    return s + '  A B C D E F G H'
}

function ctCheckMove(board, fx, fy, tx, ty) {
    const piece = board[fx][fy], dest = board[tx][ty], side = ctSide(piece)
    if (fx === tx && fy === ty) return 'Bidak harus berpindah tempat.'
    if (dest && ctSide(dest) === side) return 'Kotak tujuan berisi bidakmu sendiri.'
    const dx = tx - fx, dy = ty - fy, adx = Math.abs(dx), ady = Math.abs(dy)
    const clear = () => {
        const sx = Math.sign(dx), sy = Math.sign(dy)
        for (let x = fx + sx, y = fy + sy; x !== tx || y !== ty; x += sx, y += sy) if (board[x][y]) return false
        return true
    }
    const kind = '♙♟'.includes(piece) ? 'p' : '♖♜'.includes(piece) ? 'r' : '♘♞'.includes(piece) ? 'n' : '♗♝'.includes(piece) ? 'b' : '♕♛'.includes(piece) ? 'q' : 'k'
    if (kind === 'p') {
        const dir = side === 'white' ? -1 : 1, start = side === 'white' ? 6 : 1
        if (dy === 0 && dx === dir && !dest) return null
        if (dy === 0 && dx === 2 * dir && fx === start && !dest && !board[fx + dir][fy]) return null
        if (ady === 1 && dx === dir && dest) return null
        return 'Langkah pion tidak valid.'
    }
    if (kind === 'n') return (adx === 2 && ady === 1) || (adx === 1 && ady === 2) ? null : 'Langkah kuda tidak valid.'
    if (kind === 'k') return adx <= 1 && ady <= 1 ? null : 'Raja hanya boleh melangkah 1 kotak.'
    const straight = dx === 0 || dy === 0, diag = adx === ady
    if ((kind === 'r' && !straight) || (kind === 'b' && !diag) || (kind === 'q' && !straight && !diag)) return 'Langkah bidak tidak valid.'
    return clear() ? null : 'Jalur terhalang bidak lain.'
}

function ctMaterial(board) {
    let w = 0, b = 0
    for (const row of board) for (const p of row) { if (CT_VAL[p]) (ctSide(p) === 'white' ? (w += CT_VAL[p]) : (b += CT_VAL[p])) }
    return { w, b }
}

function ctClear(chat) {
    const t = ctTimers.get(chat)
    if (t) { clearTimeout(t.timer); clearTimeout(t.notif); ctTimers.delete(chat) }
}

function ctScore(jid) { const s = ctStore().skor; return (s[jid] ||= { menang: 0, kalah: 0, seri: 0 }) }

function ctBotPlay(g) {
    const side = g.bot.side
    const mv = chessPick(g.board, side, g.bot.level)
    if (!mv) { g.turn = side === 'white' ? 'black' : 'white'; return { text: '🤖 Bot tidak punya langkah dan melewatkan giliran.', kingTaken: false } }
    const piece = g.board[mv.fx][mv.fy], taken = g.board[mv.tx][mv.ty]
    let placed = piece
    if (piece === '♙' && mv.tx === 0) placed = '♕'
    if (piece === '♟' && mv.tx === 7) placed = '♛'
    g.board[mv.tx][mv.ty] = placed
    g.board[mv.fx][mv.fy] = ''
    const from = sqName(mv.fx, mv.fy), to = sqName(mv.tx, mv.ty)
    g.hist.push(`${piece} ${from}${taken ? '✕' : '→'}${to}${placed !== piece ? ' (promosi ♛)' : ''}`)
    g.turn = side === 'white' ? 'black' : 'white'
    g.last = Date.now()
    return {
        text: `🤖 Bot (${side === 'white' ? 'Putih' : 'Hitam'}): ${piece} *${from}→${to}*${taken ? ` (memakan ${taken})` : ''}${placed !== piece ? ' (promosi ♛)' : ''}`,
        kingTaken: taken === '♚' || taken === '♔'
    }
}

function ctFinish(chat, winner, loser, draw) {
    const c = ctStore()
    const g = c.games[chat]
    if (g && g.bot) {
        const human = g.p1 === BOT_ID ? g.p2 : g.p1
        const rec = ((c.vsBot ||= {})[human] ||= { menang: 0, kalah: 0, seri: 0 })
        if (winner && loser) { if (winner === human) rec.menang++; else rec.kalah++ } else if (draw) rec.seri++
        delete c.games[chat]
        ctClear(chat)
        saveSoon()
        return `\n\n📊 Rekor lawan Bot: ${rec.menang}M • ${rec.kalah}K • ${rec.seri}S\n_Mode latihan: tanpa hadiah, skor, dan taruhan._`
    }
    let note = ''
    if (winner && loser) { ctScore(winner).menang++; ctScore(loser).kalah++ }
    if (g && g.status === 'ongoing') {
        const bet = g.bet || 0
        if (bet) {
            if (winner && loser) { bgAddCoin(winner, bet * 2); note += `\n💰 Pot taruhan: +${fmt(bet * 2)} koin untuk ${ctTag(winner)}` }
            else { bgAddCoin(g.p1, bet); bgAddCoin(g.p2, bet); note += `\n💰 Taruhan ${fmt(bet)} koin dikembalikan ke masing-masing.` }
        }
        if (winner && loser) note += bgRecord('catur', { chat, winners: [winner], losers: [loser], bet, moves: g.hist.length, minMoves: 6 })
        else if (draw) note += bgRecord('catur', { chat, draws: [g.p1, g.p2], bet, moves: g.hist.length, minMoves: 6 })
    }
    delete c.games[chat]
    ctClear(chat)
    saveSoon()
    return note
}

function ctArm(sock, chat) {
    ctClear(chat)
    const g = ctStore().games[chat]
    if (!g || g.status !== 'ongoing' || (!g.timer && !g.notif)) return
    const slot = {}
    const turnId = g.hist.length + (g.skips || 0)
    const cur = () => (g.turn === 'white' ? g.p1 : g.p2)
    const still = () => ctStore().games[chat] === g && g.hist.length + (g.skips || 0) === turnId
    if (g.notif) slot.notif = setTimeout(() => {
        if (!still()) return
        sock.sendMessage(chat, { text: `⏳ ${ctTag(cur())}, giliranmu belum dimainkan selama 3 menit.`, mentions: [cur()] }).catch(() => {})
    }, CT_WAIT)
    if (g.timer) slot.timer = setTimeout(() => {
        if (!still()) return
        const kalah = cur(), menang = kalah === g.p1 ? g.p2 : g.p1
        const note = ctFinish(chat, menang, kalah)
        sock.sendMessage(chat, { text: `⏰ Waktu habis! ${ctTag(kalah)} dianggap kalah.\n🏆 Pemenang: ${ctTag(menang)}${note}`, mentions: [menang, kalah] }).catch(() => {})
    }, CT_WAIT)
    ctTimers.set(chat, slot)
}

function ctHelp(P) {
    const c = `${P}catur`
    return `┌───⌈ *📖 PANDUAN CATUR MULTIPLAYER* ⌋
│
│ ♟️ Bermain catur langsung di grup bersama temanmu!
│
│ 🎮 *Cara Memulai:*
│ ➤ ${c} @tag — Tantang pemain lain
│ ➤ ${c}-terima / ${c}-tolak — Jawab tantangan
│ ➤ ${c}-langkah e2 e4 — Jalankan bidak
│ ➤ ${c}-bot [mudah|normal|sulit] [kedua] — Lawan bot (latihan)
│
│ ⚙️ *Kontrol Permainan:*
│ ➤ ${c}-status — Status permainan
│ ➤ ${c}-skip — Lewati giliran
│ ➤ ${c}-draw — Ajukan / terima seri
│ ➤ ${c}-menyerah — Menyerah
│ ➤ ${c}-hapus — (Admin) Hapus pertandingan
│
│ 📊 *Skor & Ranking:*
│ ➤ ${c}-nilai — Statistik menang, kalah, seri kamu
│ ➤ ${c}-rank — Posisi kamu dalam peringkat
│ ➤ ${c}-top10 — Top 10 pemain terbaik
│ ➤ ${c}-skorreset — (Owner) Reset skor pemain
│
│ ♟️ *Papan & Analisa:*
│ ➤ ${c}-next — Siapa giliran sekarang?
│ ➤ ${c}-board — Lihat papan
│ ➤ ${c}-history — Riwayat langkah
│ ➤ ${c}-analisa — Langkah terakhir & material
│
│ ⏱️ *Timer & Notifikasi:*
│ ➤ ${c}-timer — (Admin) Timer giliran 3 menit
│ ➤ ${c}-notif — (Admin) Notif jika pemain diam > 3 menit
│
│ ℹ️ Raja yang dimakan = kalah. Rokade, en passant, dan
│ deteksi skak belum didukung. Pion promosi jadi Ratu.
└─────⌈ ♟️ Jadilah legenda catur grupmu! ⌋`
}

export async function caturRun(A, sub) {
    const { m, reply, sender, prefix, isOwner, isAdmins, text } = A
    const P = prefix || '.'
    const chat = m.chat
    const c = ctStore()
    let g = c.games[chat]
    if (g && g.bot && Date.now() - (g.last || g.at) > 15 * 60 * 1000) { delete c.games[chat]; ctClear(chat); g = undefined }
    const say = (t) => reply(t)
    const noGame = () => say('❌ Tidak ada pertandingan di chat ini.')
    const ongoing = () => g && g.status === 'ongoing'
    const nameOf = (side) => `${ctTag(side === 'white' ? g.p1 : g.p2)} (${side === 'white' ? 'Putih' : 'Hitam'})`
    const target = m.mentionedJid?.[0] || m.quoted?.sender || null

    switch (sub) {
        case 'bot': {
            if (g) return say('❌ Masih ada game di chat ini.')
            const { level, second } = parseBotArgs(A.args)
            c.games[chat] = { p1: second ? BOT_ID : sender, p2: second ? sender : BOT_ID, turn: 'white', board: ctBoard(), status: 'ongoing', hist: [], skips: 0, draw: null, timer: false, notif: false, at: Date.now(), last: Date.now(), bet: 0, bot: { side: second ? 'white' : 'black', level } }
            const gg = c.games[chat]
            const pre = second ? ctBotPlay(gg).text + '\n\n' : ''
            return say(`🤖 *Catur vs Bot* — level ${LEVEL_LABEL[level]}\nKamu main sebagai *${second ? 'Hitam' : 'Putih'}*.\nLangkah: *${P}catur-langkah e2 e4*\n\n${pre}${caturPapan(gg.board)}\nGiliran: ${ctTag(sender)} (${second ? 'Hitam' : 'Putih'})`)
        }
        case 'challenge': {
            if (!target) return say(`❌ Tag pengguna untuk ditantang!\nContoh: *${P}catur @user*`)
            if (target === sender) return say('Kamu tidak bisa menantang dirimu sendiri.')
            if (g) return say('❌ Masih ada game di chat ini.')
            const bet = bgParseBet(A.args)
            if (bet && bgCoin(sender) < bet) return say(`❌ Koinmu kurang untuk taruhan ${fmt(bet)}.`)
            c.games[chat] = { p1: sender, p2: target, turn: 'white', board: ctBoard(), status: 'pending', hist: [], skips: 0, draw: null, timer: false, notif: false, at: Date.now(), bet }
            return say(`♟️ Tantangan dikirim ke ${ctTag(target)}!${bet ? `\n💰 Taruhan ${fmt(bet)} koin/pemain (pemenang bawa ${fmt(bet * 2)}). Timer otomatis aktif.` : ''}\n\nBalas dengan *${P}catur-terima* untuk main atau *${P}catur-tolak* untuk menolak.\nGunakan *${P}catur-help* untuk panduan lengkap.`)
        }
        case 'terima': {
            if (!g || g.status !== 'pending') return say('❌ Tidak ada tantangan aktif.')
            if (g.p2 !== sender) return say('Kamu bukan yang ditantang.')
            if (g.bet) {
                if (bgCoin(g.p1) < g.bet) { delete c.games[chat]; return say(`❌ ${ctTag(g.p1)} sudah tidak punya cukup koin untuk taruhan ${fmt(g.bet)}. Tantangan dibatalkan.`) }
                if (bgCoin(g.p2) < g.bet) return say(`❌ Koinmu kurang untuk taruhan ${fmt(g.bet)}.`)
                bgAddCoin(g.p1, -g.bet); bgAddCoin(g.p2, -g.bet)
                g.timer = true
            }
            g.status = 'ongoing'
            ctArm(A.Bot, chat)
            return say(`♟️ Game dimulai!${g.bet ? `\n💰 Pot taruhan: ${fmt(g.bet * 2)} koin` : ''}\nPutih: ${ctTag(g.p1)}\nHitam: ${ctTag(g.p2)}\nGiliran: *Putih*\n\n${caturPapan(g.board)}\n\nJalankan bidak: *${P}catur-langkah e2 e4*`)
        }
        case 'tolak': {
            if (!g || g.status !== 'pending') return say('❌ Tidak ada tantangan aktif.')
            if (g.p2 !== sender && g.p1 !== sender) return say('Kamu bukan bagian dari tantangan ini.')
            delete c.games[chat]
            return say('❌ Tantangan ditolak/dibatalkan.')
        }
        case 'langkah': {
            if (!ongoing()) return say('❌ Tidak ada game berjalan.')
            const mv = String(text || '').toLowerCase().replace(/[\s\-→x]/g, '')
            const mm = /^([a-h])([1-8])([a-h])([1-8])$/.exec(mv)
            if (!mm) return say(`Gunakan: *${P}catur-langkah e2 e4*`)
            const cur = g.turn === 'white' ? g.p1 : g.p2
            if (sender !== cur) return say(sender === g.p1 || sender === g.p2 ? '⏳ Bukan giliranmu.' : 'Kamu bukan pemain di game ini.')
            const col = 'abcdefgh'
            const fx = 8 - Number(mm[2]), fy = col.indexOf(mm[1]), tx = 8 - Number(mm[4]), ty = col.indexOf(mm[3])
            const piece = g.board[fx][fy]
            if (!piece) return say('❌ Tidak ada bidak di posisi itu.')
            if (ctSide(piece) !== g.turn) return say('Itu bukan bidakmu.')
            const bad = ctCheckMove(g.board, fx, fy, tx, ty)
            if (bad) return say(`❌ ${bad}`)
            const taken = g.board[tx][ty]
            let placed = piece
            if (piece === '♙' && tx === 0) placed = '♕'
            if (piece === '♟' && tx === 7) placed = '♛'
            g.board[tx][ty] = placed
            g.board[fx][fy] = ''
            g.hist.push(`${piece} ${mm[1]}${mm[2]}${taken ? '✕' : '→'}${mm[3]}${mm[4]}${placed !== piece ? ' (promosi ♛)' : ''}`)
            g.draw = null
            if (taken === '♚' || taken === '♔') {
                const kalah = g.turn === 'white' ? g.p2 : g.p1
                const board = caturPapan(g.board)
                const note = ctFinish(chat, sender, kalah)
                return say(`🏁 *SKAKMAT!* Raja dimakan.\n🏆 Pemenang: ${ctTag(sender)}\n\n${board}${note}`)
            }
            g.turn = g.turn === 'white' ? 'black' : 'white'
            g.last = Date.now()
            if (g.bot) {
                const b = ctBotPlay(g)
                if (b.kingTaken) {
                    const board = caturPapan(g.board)
                    const note = ctFinish(chat, BOT_ID, sender)
                    return say(`✅ Langkah berhasil!${taken ? ` (memakan ${taken})` : ''}\n\n${b.text}\n🏁 *SKAKMAT!* Raja dimakan.\n🤖 Bot menang\n\n${board}${note}`)
                }
                return say(`✅ Langkah berhasil!${taken ? ` (memakan ${taken})` : ''}\n\n${b.text}\n\n${caturPapan(g.board)}\nGiliran: ${nameOf(g.turn)}`)
            }
            ctArm(A.Bot, chat)
            return say(`✅ Langkah berhasil!${taken ? ` (memakan ${taken})` : ''}\n\n${caturPapan(g.board)}\nGiliran: ${nameOf(g.turn)}`)
        }
        case 'status': {
            if (!g) return noGame()
            const st = g.status === 'pending' ? '🕐 Menunggu lawan menerima...' : '♟️ Sedang berlangsung'
            return say(`♟️ *Status Game Catur:*\n• Putih: ${ctTag(g.p1)}\n• Hitam: ${ctTag(g.p2)}\n• Status: ${st}\n• Langkah: ${g.hist.length}\n• Timer: ${g.timer ? 'aktif' : 'mati'} | Notif: ${g.notif ? 'aktif' : 'mati'}`)
        }
        case 'skip': {
            if (!ongoing()) return noGame()
            const cur = g.turn === 'white' ? g.p1 : g.p2
            if (sender !== cur) return say('❌ Bukan giliranmu.')
            g.turn = g.turn === 'white' ? 'black' : 'white'
            g.skips = (g.skips || 0) + 1
            g.draw = null
            if (g.bot) {
                const b = ctBotPlay(g)
                if (b.kingTaken) {
                    const board = caturPapan(g.board)
                    const note = ctFinish(chat, BOT_ID, sender)
                    return say(`⏩ ${ctTag(sender)} melewatkan giliran.\n\n${b.text}\n🏁 *SKAKMAT!* Raja dimakan.\n🤖 Bot menang\n\n${board}${note}`)
                }
                return say(`⏩ ${ctTag(sender)} melewatkan giliran.\n\n${b.text}\n\n${caturPapan(g.board)}\nGiliran: ${nameOf(g.turn)}`)
            }
            ctArm(A.Bot, chat)
            return say(`⏩ ${ctTag(sender)} melewatkan giliran.\n🔁 Giliran selanjutnya: ${nameOf(g.turn)}`)
        }
        case 'draw': {
            if (!ongoing()) return noGame()
            if (sender !== g.p1 && sender !== g.p2) return say('Kamu bukan pemain di game ini.')
            if (g.bot) {
                if (g.hist.length >= 20 && chessEval(g.board, g.bot.side) < -300) { const note = ctFinish(chat, undefined, undefined, true); return say(`🤝 Bot menerima tawaran seri.${note}`) }
                return say('🤖 Bot menolak seri. Lanjut main!')
            }
            if (!g.draw) {
                g.draw = sender
                return say(`🤝 ${ctTag(sender)} mengajukan hasil seri.\nJika lawan setuju, ketik *${P}catur-draw* juga.`)
            }
            if (g.draw === sender) return say('❌ Kamu sudah mengajukan seri, tunggu respon lawan.')
            ctScore(g.p1).seri++; ctScore(g.p2).seri++
            const [a, b] = [g.p1, g.p2]
            const note = ctFinish(chat, undefined, undefined, true)
            return say(`🤝 Pertandingan diakhiri dengan hasil *Seri* antara ${ctTag(a)} dan ${ctTag(b)}.${note}`)
        }
        case 'menyerah': {
            if (!ongoing()) return noGame()
            if (sender !== g.p1 && sender !== g.p2) return say('Kamu bukan pemain di game ini.')
            const menang = sender === g.p1 ? g.p2 : g.p1
            const note = ctFinish(chat, menang, sender)
            return say(`🏳️ ${ctTag(sender)} menyerah.\n🏆 Pemenang: ${ctTag(menang)}${note}`)
        }
        case 'hapus': {
            if (!isOwner && !isAdmins) return say('❌ Hanya admin atau owner yang bisa menghapus pertandingan.')
            if (!g) return say('❌ Tidak ada pertandingan untuk dihapus.')
            const note = ctFinish(chat)
            return say(`✅ Pertandingan catur dihapus.${note}`)
        }
        case 'nilai': {
            const s = c.skor[sender] || { menang: 0, kalah: 0, seri: 0 }
            return say(`📊 *Skor Catur Kamu*\n\n🏆 Menang : ${s.menang || 0}\n💀 Kalah : ${s.kalah || 0}\n🤝 Seri : ${s.seri || 0}\n⭐ Poin : ${ctPoin(s)}`)
        }
        case 'rank': {
            const list = Object.entries(c.skor).sort((a, b) => ctPoin(b[1]) - ctPoin(a[1]))
            if (!list.length) return say('❌ Belum ada pemain yang memiliki skor.')
            const i = list.findIndex(([id]) => id === sender)
            if (i < 0) return say('❌ Kamu belum punya skor. Main dulu: ' + `${P}catur @user`)
            return say(`🏁 *Peringkat Catur Kamu*\n\nPosisi: *#${i + 1}* dari ${list.length} pemain\n⭐ Poin: ${ctPoin(list[i][1])} (W:${list[i][1].menang || 0}, D:${list[i][1].seri || 0}, L:${list[i][1].kalah || 0})`)
        }
        case 'top10': {
            const top = Object.entries(c.skor).map(([jid, s]) => ({ jid, ...s, poin: ctPoin(s) })).sort((a, b) => b.poin - a.poin).slice(0, 10)
            if (!top.length) return say('❌ Belum ada skor.')
            return say('🏆 *Top 10 Pemain Catur*\n\n' + top.map((p, i) => `${i + 1}. ${ctTag(p.jid)} | ${p.poin} pts (W:${p.menang || 0}, D:${p.seri || 0}, L:${p.kalah || 0})`).join('\n'))
        }
        case 'skorreset': {
            if (!isOwner) return say('❌ Hanya owner yang bisa reset skor.')
            const t = target || sender
            if (!c.skor[t]) return say('❌ Pengguna belum punya skor.')
            delete c.skor[t]
            return say(`✅ Skor catur ${ctTag(t)} telah di-reset.`)
        }
        case 'next': {
            if (!ongoing()) return noGame()
            return say(`🔁 Sekarang giliran: ${nameOf(g.turn)}`)
        }
        case 'board': {
            if (!g || !g.board) return noGame()
            return say(`♟️ Papan Catur Saat Ini:\n\n${caturPapan(g.board)}${g.status === 'ongoing' ? `\nGiliran: ${nameOf(g.turn)}` : ''}`)
        }
        case 'history': {
            if (!g) return noGame()
            if (!g.hist.length) return say('📜 Belum ada langkah yang dilakukan.')
            return say('📜 Riwayat Langkah:\n' + g.hist.map((h, i) => `${i + 1}. ${h}`).join('\n'))
        }
        case 'analisa': {
            if (!g) return noGame()
            if (!g.hist.length) return say('📜 Belum ada langkah yang dilakukan.')
            const { w, b } = ctMaterial(g.board)
            const lead = w === b ? 'Seimbang' : w > b ? `Putih unggul +${w - b}` : `Hitam unggul +${b - w}`
            return say(`📊 *Analisa*\nLangkah terakhir: *${g.hist[g.hist.length - 1]}*\nTotal langkah: ${g.hist.length}\nMaterial: Putih ${w} vs Hitam ${b} (${lead})`)
        }
        case 'timer':
        case 'notif': {
            if (!isOwner && !isAdmins) return say(`❌ Hanya owner/admin yang bisa menyalakan ${sub}.`)
            if (!g) return noGame()
            if (g.bot) return say('⏱️ Timer/notif tidak berlaku di mode bot.')
            const key = sub === 'timer' ? 'timer' : 'notif'
            g[key] = !g[key]
            ctArm(A.Bot, chat)
            return say(key === 'timer'
                ? (g.timer ? '⏱️ Timer giliran *dinyalakan* (3 menit per giliran, habis = kalah).' : '⏱️ Timer giliran *dimatikan*.')
                : (g.notif ? '🔔 Notifikasi diam *dinyalakan* (giliran tidak dimainkan >3 menit).' : '🔕 Notifikasi diam *dimatikan*.'))
        }
        case 'help':
            return say(ctHelp(P))
        default:
            return say(`⚠️ Perintah catur tidak dikenal. Ketik *${P}catur-help*.`)
    }
}
