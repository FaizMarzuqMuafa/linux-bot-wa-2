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

import { store, tag, send, addCoin, coinOf, fmt, rnd, num } from '../shared/game-helpers.js'
import { bgRecord, bgRegister } from './board-meta.js'
import { withBots, parseLobbyBotArgs, botIds, headline, randOf, LEVEL_LABEL } from './board-bots.js'

const COLORS = ['🔴', '🟢', '🟡', '🔵']
const SLOT = [0, 2, 1, 3]
const DONE = 57
const abs = (seat, prog) => (SLOT[seat] * 13 + prog - 1) % 52
const safe = (a) => a % 13 === 0 || a % 13 === 8
const data = () => { const s = store('ludo'); s.games ||= {}; return s }
bgRegister({ key: 'ludo', label: 'Ludo', games: () => data().games, started: (g) => g.started, turnId: (g) => g.players[g.turn]?.id, kick: (A) => ludoRun(A, 'afk') })

const legalMoves = (g, seat, roll) => {
    const out = []
    g.players[seat].t.forEach((p, i) => {
        if (p === DONE) return
        if (p === 0) { if (roll === 6) out.push(i) } else if (p + roll <= DONE) out.push(i)
    })
    return out
}

const render = (g) => {
    const lines = g.players.map((pl, seat) => {
        const t = pl.t.map(p => p === 0 ? '🏠' : p === DONE ? '✅' : p > 51 ? `🏁${p - 51}` : `#${abs(seat, p)}`).join('  ')
        return `${COLORS[seat]} ${tag(pl.id)}${pl.out ? ' ❌ keluar (AFK)' : (g.started && g.turn === seat ? ' 👈' : '')}\n   [1] [2] [3] [4]\n   ${t}`
    })
    return lines.join('\n') + `\n\n#n = nomor kotak jalur (0-51) • 🏁 = jalan masuk • ✅ = sampai`
}

async function ludoCore(A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    if (!m.isGroup) return reply(global.mess.group)
    const chat = m.chat
    const s = data()
    const g = s.games[chat]
    const say = (t, men) => send(A, t, men || (g ? g.players.map(p => p.id) : []))
    const seatOf = (jid) => g ? g.players.findIndex(p => p.id === jid) : -1
    const refund = () => { if (g.bet) for (const p of g.players) if (!p.out) addCoin(p.id, g.bet) }

    if (sub === 'help' || sub === 'info') {
        return say(`🎲 *Ludo*\n\n• ${P}ludo [taruhan] — buat permainan (opsional taruhan koin per pemain)\n• ${P}ludo-bot [1-3] [mudah|normal|sulit] — latihan lawan bot\n• ${P}ludo-join — bergabung (2-4 pemain)\n• ${P}ludo-start — mulai\n• ${P}ludo-roll — kocok dadu saat giliranmu\n• ${P}ludo-move <1-4> — jalankan bidak nomor tertentu\n• ${P}ludo-board — lihat papan\n• ${P}ludo-stop — hentikan (host/admin)\n\nAturan: perlu *6* untuk keluar kandang. Dadu 6, menangkap lawan, atau bidak sampai tujuan = giliran tambahan. 3x angka 6 berturut-turut = giliran hangus. Kotak 0, 8, 13, 21, 26, 34, 39, 47 aman dari tangkapan. Bidak harus pas masuk ke tujuan (57). Pemenang membawa pulang semua taruhan.`, [])
    }

    if (sub === 'create') {
        if (g) return reply(`Sudah ada permainan Ludo di grup ini. Ketik *${P}ludo-join* atau *${P}ludo-board*.`)
        const bet = Math.max(0, num(A.args[0], 0))
        if (bet && coinOf(sender) < bet) return reply(`Koinmu kurang untuk taruhan ${fmt(bet)}.`)
        if (bet) addCoin(sender, -bet)
        s.games[chat] = { host: sender, bet, players: [{ id: sender, t: [0, 0, 0, 0] }], started: false, turn: 0, roll: null, sixes: 0 }
        return say(`🎲 *Ludo* dibuat oleh ${tag(sender)}${bet ? ` • taruhan ${fmt(bet)} koin/pemain` : ''}\nKetik *${P}ludo-join* untuk bergabung (maks 4). Mulai dengan *${P}ludo-start*.`, [sender])
    }

    if (sub === 'bot') {
        if (g) return reply(`Sudah ada permainan Ludo di grup ini. Selesaikan dulu atau ketik *${P}ludo-stop*.`)
        const { level, n } = parseLobbyBotArgs(A.args, 3)
        const players = [{ id: sender, t: [0, 0, 0, 0] }, ...botIds(n).map(id => ({ id, t: [0, 0, 0, 0] }))]
        const ng = s.games[chat] = { host: sender, bet: 0, players, started: true, turn: 0, roll: null, sixes: 0, bot: { level } }
        return say(`🤖 *Ludo vs Bot* — ${n} bot • level ${LEVEL_LABEL[level]}\n_Mode latihan: tanpa taruhan, exp, atau misi._\n\n${render(ng)}\n\nGiliran kamu — *${P}ludo-roll*`, [sender])
    }

    if (!g) return reply(`Belum ada permainan Ludo. Ketik *${P}ludo* untuk membuat.`)
    const me = seatOf(sender)

    if (sub === 'afk') {
        if (!g.started || me < 0 || me !== g.turn || g.players[me].out) return null
        const gone = g.players[me]
        gone.out = true; gone.t = [0, 0, 0, 0]
        const head = `⏰ ${tag(gone.id)} AFK terlalu lama dan dikeluarkan dari Ludo.${g.bet ? ' Taruhannya tetap di pot.' : ''}`
        const left = g.players.filter(p => !p.out)
        if (left.length === 1) {
            const pl = left[0]
            const pot = g.bet * g.players.length
            if (pot) addCoin(pl.id, pot)
            const note = bgRecord('ludo', { chat, winners: [pl.id], losers: g.players.filter(p => p !== pl).map(p => p.id), bet: g.bet })
            delete s.games[chat]
            return say(`${head}\n🏆 ${tag(pl.id)} MENANG Ludo karena lawan habis!${pot ? `\n🎁 Hadiah ${fmt(pot)} koin` : ''}${note}`, [pl.id, gone.id])
        }
        g.roll = null; g.sixes = 0
        do { g.turn = (g.turn + 1) % g.players.length } while (g.players[g.turn].out)
        return say(`${head}\n\n${render(g)}\n\nGiliran ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
    }

    switch (sub) {
        case 'join': {
            if (g.started) return reply('Permainan sudah berjalan.')
            if (me >= 0) return reply('Kamu sudah bergabung.')
            if (g.players.length >= 4) return reply('Pemain sudah penuh (4).')
            if (g.bet) { if (coinOf(sender) < g.bet) return reply(`Koinmu kurang untuk taruhan ${fmt(g.bet)}.`); addCoin(sender, -g.bet) }
            g.players.push({ id: sender, t: [0, 0, 0, 0] })
            return say(`✅ ${tag(sender)} bergabung sebagai ${COLORS[g.players.length - 1]} (${g.players.length}/4)`)
        }
        case 'start': {
            if (g.started) return reply('Permainan sudah dimulai.')
            if (sender !== g.host && !A.isAdmins && !A.isOwner) return reply('Hanya host/admin yang bisa memulai.')
            if (g.players.length < 2) return reply('Minimal 2 pemain.')
            g.started = true; g.turn = 0; g.roll = null; g.sixes = 0
            return say(`🎲 Ludo dimulai!\n\n${render(g)}\n\nGiliran ${tag(g.players[0].id)} — ketik *${P}ludo-roll*`)
        }
        case 'board':
            return say(`🎲 *Ludo*${g.bet ? ` • pot ${fmt(g.bet * g.players.length)} koin` : ''}\n\n${render(g)}${g.started ? `\n\nGiliran ${tag(g.players[g.turn].id)}${g.roll ? ` (dadu ${g.roll}, pilih bidak: ${P}ludo-move <nomor>)` : ''}` : ''}`)
        case 'stop': {
            if (sender !== g.host && !A.isAdmins && !A.isOwner) return reply('Hanya host/admin yang bisa menghentikan.')
            refund(); delete s.games[chat]
            return say(`🛑 Ludo dihentikan.${g.bet ? ' Taruhan dikembalikan.' : ''}`)
        }
    }

    if (!g.started) return reply(`Permainan belum dimulai. Host ketik *${P}ludo-start*.`)
    if (me !== g.turn) return reply(`Sekarang giliran ${tag(g.players[g.turn].id)}.`)
    const seat = g.turn
    const nextTurn = () => { do { g.turn = (g.turn + 1) % g.players.length } while (g.players[g.turn].out); g.roll = null; g.sixes = 0 }

    const doMove = async (idx) => {
        const pl = g.players[seat]
        const roll = g.roll
        let note = ''
        let bonus = roll === 6
        pl.t[idx] = pl.t[idx] === 0 ? 1 : pl.t[idx] + roll
        const p = pl.t[idx]
        if (p === DONE) { note += `\n🎉 Bidak ${idx + 1} sampai tujuan!`; bonus = true }
        else if (p <= 51) {
            const a = abs(seat, p)
            if (!safe(a)) {
                g.players.forEach((o, os) => {
                    if (os === seat) return
                    o.t.forEach((q, qi) => {
                        if (q > 0 && q <= 51 && abs(os, q) === a) { o.t[qi] = 0; note += `\n💥 Bidak ${tag(o.id)} ditangkap & kembali ke kandang!`; bonus = true }
                    })
                })
            }
        }
        if (pl.t.every(x => x === DONE)) {
            const pot = g.bet * g.players.length
            if (pot) addCoin(pl.id, pot)
            const note = bgRecord('ludo', { chat, winners: [pl.id], losers: g.players.map(p => p.id), bet: g.bet })
            delete s.games[chat]
            return say(`🏆 ${tag(pl.id)} (${COLORS[seat]}) MENANG Ludo!${pot ? `\n🎁 Hadiah ${fmt(pot)} koin` : ''}${note}`, [pl.id])
        }
        g.roll = null
        if (bonus && g.sixes < 3) {
            return say(`🎲 ${tag(pl.id)} jalan ${roll} (bidak ${idx + 1}).${note}\n➕ Giliran tambahan! Ketik *${P}ludo-roll*`)
        }
        nextTurn()
        return say(`🎲 ${tag(pl.id)} jalan ${roll} (bidak ${idx + 1}).${note}\n\n${render(g)}\n\nGiliran ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
    }

    if (sub === 'roll') {
        if (g.roll) return reply(`Kamu sudah melempar dadu (${g.roll}). Pilih bidak: *${P}ludo-move <1-4>*`)
        const roll = rnd(1, 6)
        g.roll = roll
        g.sixes = roll === 6 ? g.sixes + 1 : 0
        if (g.sixes >= 3) {
            nextTurn()
            return say(`🎲 ${tag(sender)} dapat 6 tiga kali berturut-turut — giliran hangus!\nGiliran ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
        }
        const opts = legalMoves(g, seat, roll)
        if (!opts.length) {
            nextTurn()
            return say(`🎲 ${tag(sender)} dapat *${roll}* — tidak ada bidak yang bisa jalan.\nGiliran ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
        }
        if (opts.length === 1) { await say(`🎲 ${tag(sender)} dapat *${roll}*. Hanya 1 langkah mungkin, otomatis dijalankan.`); return doMove(opts[0]) }
        return say(`🎲 ${tag(sender)} dapat *${roll}*! Pilih bidak: ${opts.map(i => i + 1).join(', ')}\nKetik *${P}ludo-move <nomor>*`)
    }

    if (sub === 'move') {
        if (!g.roll) return reply(`Lempar dadu dulu: *${P}ludo-roll*`)
        const idx = num(A.args[0]) - 1
        if (!legalMoves(g, seat, g.roll).includes(idx)) return reply(`Bidak itu tidak bisa jalan. Pilihan: ${legalMoves(g, seat, g.roll).map(i => i + 1).join(', ')}`)
        return doMove(idx)
    }

    return reply(`Perintah tidak dikenal. Ketik *${P}ludo-help*.`)
}


const threat = (g, seat, a) => {
    if (safe(a)) return 0
    let n = 0
    g.players.forEach((o, os) => {
        if (os === seat || o.out) return
        for (const q of o.t) {
            if (q > 0 && q <= 51) { const d = (a - abs(os, q) + 52) % 52; if (d >= 1 && d <= 6) n++ }
        }
    })
    return n
}

function pickLudoMove(g, seat, roll, opts, level) {
    if (level === 'easy' && Math.random() < 0.5) return randOf(opts)
    const pl = g.players[seat]
    const hard = level === 'hard'
    let best = opts[0], bs = -Infinity
    for (const i of opts) {
        const p = pl.t[i]
        const p2 = p === 0 ? 1 : p + roll
        let s = p2
        if (p2 === DONE) s += 1000
        else if (p2 <= 51) {
            const a = abs(seat, p2)
            if (safe(a)) s += 100
            else {
                let cap = 0
                g.players.forEach((o, os) => { if (os !== seat && !o.out) for (const q of o.t) if (q > 0 && q <= 51 && abs(os, q) === a) cap += q })
                if (cap) s += 500 + cap * 2
                s -= threat(g, seat, a) * (hard ? 160 : 80)
            }
        } else s += 250
        if (p === 0) s += 350
        if (p > 0 && p <= 51) s += threat(g, seat, abs(seat, p)) * (hard ? 140 : 60)
        if (!hard) s += Math.random() * 40
        if (s > bs) { bs = s; best = i }
    }
    return best
}

const ludoCfg = {
    key: 'ludo',
    get: (chat) => data().games[chat] || null,
    started: (g) => g.started,
    turnId: (g) => g.players[g.turn]?.id,
    players: (g) => g.players.filter(p => !p.out).map(p => p.id),
    drop: (chat) => { delete data().games[chat] },
    clean: (text, actor) => (actor === 'bot' && /Pilih bidak:/.test(text) ? '' : headline(text, 'ludo')),
    step: (g, id) => {
        const seat = g.players.findIndex(p => p.id === id)
        if (seat < 0) return null
        if (!g.roll) return { sub: 'roll' }
        const opts = legalMoves(g, seat, g.roll)
        if (!opts.length) return null
        return { sub: 'move', args: [String(pickLudoMove(g, seat, g.roll, opts, g.bot?.level) + 1)] }
    }
}

export const ludoRun = withBots(ludoCfg, ludoCore)
