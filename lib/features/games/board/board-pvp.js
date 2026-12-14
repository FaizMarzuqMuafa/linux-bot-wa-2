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

import { store, tag, send, now, addCoin, coinOf, fmt, targetOf, num, eloUpdate, clamp, timeLeft } from '../shared/game-helpers.js'
import { bgRecord, bgRegister, bgParseBet } from './board-meta.js'
import { BOT_ID, isBot, parseBotArgs, pickDefMove, LEVEL_LABEL } from './board-ai.js'

const PENDING_MS = 5 * 60 * 1000
const BOT_LIMIT = 15 * 60 * 1000
const tg = (j) => (isBot(j) ? '🤖 Bot' : tag(j))
const DEFAULT_LIMIT = 30 * 60 * 1000

const data = (def) => {
    const s = store(def.key)
    s.games ||= {}
    s.stats ||= {}
    s.hist ||= []
    return s
}

const statOf = (s, jid) => (s.stats[jid] ||= { w: 0, l: 0, d: 0, elo: 1000 })

export function registerPvp(def) {
    bgRegister({ key: def.key, label: def.title, lazy: true, games: () => store(def.key).games || {}, started: (g) => g.on, due: (g) => Date.now() - g.last > g.limit, kick: (A) => pvpRun(def, A, 'board') })
}

export async function pvpRun(def, A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    const K = def.key
    if (!m.isGroup) return reply(global.mess.group)
    const chat = m.chat
    const s = data(def)
    const say = (t, men) => send(A, t, (men || []).filter(j => !isBot(j)))
    let g = s.games[chat]

    const finish = async (game, winner, reason) => {
        if (game.bot) {
            delete s.games[game.chat]
            const human = game.p.find(j => !isBot(j))
            const hi = game.p.indexOf(human)
            const bs = ((s.bot ||= {})[human] ||= { w: 0, l: 0, d: 0 })
            if (winner === -1) bs.d++; else if (winner === hi) bs.w++; else bs.l++
            const head = winner === -1 ? `🤝 *${def.title}* berakhir SERI` : winner === hi ? `🎉 *${def.title}* — kamu menang melawan Bot!` : `🤖 *${def.title}* — Bot menang. Coba lagi!`
            return say(`${head}\n${reason}\n\n📊 Rekor lawan Bot ${tg(human)}: ${bs.w}M • ${bs.l}K • ${bs.d}S\n_Mode latihan: tanpa hadiah, Elo, dan taruhan._`, [human])
        }
        const [a, b] = game.p
        const sa = statOf(s, a), sb = statOf(s, b)
        const score = winner === -1 ? 0.5 : winner === 0 ? 1 : 0
        const ea = sa.elo, eb = sb.elo
        sa.elo = eloUpdate(ea, eb, score)
        sb.elo = eloUpdate(eb, ea, 1 - score)
        if (winner === -1) { sa.d++; sb.d++ } else if (winner === 0) { sa.w++; sb.l++ } else { sb.w++; sa.l++ }
        let bonus = ''
        if (winner !== -1 && def.reward) {
            addCoin(game.p[winner], def.reward)
            bonus = `\n🎁 Hadiah ${tg(game.p[winner])}: +${fmt(def.reward)} koin`
        }
        if (game.bet) {
            if (winner === -1) { addCoin(a, game.bet); addCoin(b, game.bet); bonus += `\n💰 Seri — taruhan ${fmt(game.bet)} dikembalikan ke masing-masing.` }
            else { addCoin(game.p[winner], game.bet * 2); bonus += `\n💰 Pot taruhan: +${fmt(game.bet * 2)} koin untuk ${tg(game.p[winner])}` }
        }
        bonus += bgRecord(def.key, { chat: game.chat, winners: winner === -1 ? [] : [game.p[winner]], losers: winner === -1 ? [] : [game.p[1 - winner]], draws: winner === -1 ? [a, b] : [], bet: game.bet, moves: game.n, minMoves: 6 })
        s.hist.unshift({ a, b, w: winner, n: game.n, at: now(), reason, chat })
        if (s.hist.length > 100) s.hist.length = 100
        delete s.games[game.chat]
        const head = winner === -1 ? `🤝 *${def.title}* berakhir SERI` : `🏆 *${def.title}* — pemenang: ${tg(game.p[winner])} (${def.sides[winner]})`
        await say(`${head}\n${reason}${bonus}\n\nElo: ${tg(a)} ${sa.elo} (${sa.elo - ea >= 0 ? '+' : ''}${sa.elo - ea}) | ${tg(b)} ${sb.elo} (${sb.elo - eb >= 0 ? '+' : ''}${sb.elo - eb})`, [a, b])
    }

    if (g) {
        if (!g.on && now() - g.at > PENDING_MS) { delete s.games[chat]; g = null }
        else if (g.on && now() - g.last > g.limit) {
            const loser = g.turn
            await finish(g, 1 - loser, `⏰ ${tg(g.p[loser])} kehabisan waktu (${timeLeft(g.limit)} per langkah).`)
            g = null
        }
    }
    const idx = (jid) => g ? g.p.indexOf(jid) : -1
    const board = () => `${def.icon} *${def.title}*\n${tg(g.p[0])} (${def.sides[0]}) vs ${tg(g.p[1])} (${def.sides[1]})\n\n${def.render(g.st, g)}\n\n` +
        `Giliran: ${tg(g.p[g.turn])} (${def.sides[g.turn]})\nLangkah: *${P}${K}-langkah ${def.moveHelp}* • sisa waktu ${timeLeft(Math.max(0, g.limit - (now() - g.last)))}`

    const botLoop = async () => {
        let text = ''
        for (let i = 0; i < 64 && g && g.on && g.turn === g.bot.side; i++) {
            const side = g.bot.side
            let mv = pickDefMove(def, g.st, side, g.bot.level)
            let r = mv ? def.move(g.st, side, mv) : { err: 'tidak ada langkah' }
            if (r.err) {
                mv = null
                for (const cand of def.bot.moves(g.st, side)) {
                    r = def.move(g.st, side, cand)
                    if (!r.err) { mv = cand; break }
                }
                if (!mv) { const gg = g; g = null; await finish(gg, 1 - side, '🤖 Bot kehabisan langkah.'); return { text, ended: true } }
            }
            g.n++; g.last = now()
            g.log.push(`${g.n}. ${def.sides[side]}: ${mv.join(' ')}`)
            text += `🤖 Bot (${def.sides[side]}): *${mv.join(' ')}*${r.msg ? '\n' + r.msg : ''}\n`
            if (r.end) {
                const gg = g; g = null
                await say(`${text}\n${def.render(gg.st, gg)}`)
                await finish(gg, r.end.winner, r.end.reason)
                return { text, ended: true }
            }
            g.turn = r.next ?? 1 - side
        }
        return { text, ended: false }
    }

    switch (sub) {
        case 'bot': {
            if (!def.bot) return reply(`Mode lawan bot belum tersedia untuk ${def.title}.`)
            if (g) return say(g.on ? `Sudah ada permainan ${def.title} di grup ini. Lihat dengan *${P}${K}-board*.` : `Masih ada tantangan ${def.title} yang menunggu jawaban.`)
            const { level, second } = parseBotArgs(A.args)
            const humanSide = second ? 1 : 0
            s.games[chat] = { chat, p: humanSide === 0 ? [sender, BOT_ID] : [BOT_ID, sender], on: true, at: now(), st: def.init(), turn: 0, n: 0, limit: BOT_LIMIT, last: now(), draw: null, log: [], bot: { side: 1 - humanSide, level } }
            g = s.games[chat]
            let pre = ''
            if (g.bot.side === 0) { const b = await botLoop(); pre = b.text + '\n'; if (b.ended) return null }
            return say(`🤖 *${def.title} vs Bot* — level ${LEVEL_LABEL[level]}\nKamu main sebagai ${def.sides[humanSide]}.\n\n${pre}${board()}`, [sender])
        }

        case 'create': {
            if (g) return say(g.on ? `Sudah ada permainan ${def.title} di grup ini. Lihat dengan *${P}${K}-board*.` : `Masih ada tantangan ${def.title} yang menunggu jawaban.`)
            const foe = targetOf(A)
            if (!foe) return reply(`Tantang seseorang dengan cara: *${P}${K} @user* (atau balas pesannya).\nPanduan: *${P}${K}-help*`)
            if (foe === sender) return reply('Tidak bisa menantang diri sendiri.')
            if (foe === (A.Bot.user?.jid)) return reply(`Mau lawan bot? Pakai *${P}${K}-bot [mudah|normal|sulit]*`)
            const bet = bgParseBet(A.args)
            if (bet && coinOf(sender) < bet) return reply(`Koinmu kurang untuk taruhan ${fmt(bet)}.`)
            s.games[chat] = { chat, p: [sender, foe], on: false, at: now(), st: null, turn: 0, n: 0, limit: DEFAULT_LIMIT, last: now(), draw: null, log: [], bet }
            return say(`${def.icon} ${tg(sender)} menantang ${tg(foe)} main *${def.title}*!${bet ? `\n💰 Taruhan ${fmt(bet)} koin/pemain (pemenang bawa ${fmt(bet * 2)})` : ''}\n${tg(foe)}, ketik *${P}${K}-terima* untuk setuju atau *${P}${K}-tolak* untuk menolak (kedaluwarsa 5 menit).`, [sender, foe])
        }

        case 'terima': {
            if (!g) return reply(`Tidak ada tantangan ${def.title}. Buat dengan *${P}${K} @user*.`)
            if (g.on) return reply('Permainan sudah berjalan.')
            if (sender !== g.p[1]) return reply('Hanya orang yang ditantang yang bisa menerima.')
            if (g.bet) {
                if (coinOf(g.p[0]) < g.bet) { delete s.games[chat]; return say(`❌ ${tg(g.p[0])} sudah tidak punya cukup koin untuk taruhan ${fmt(g.bet)}. Tantangan dibatalkan.`, g.p) }
                if (coinOf(g.p[1]) < g.bet) return reply(`Koinmu kurang untuk taruhan ${fmt(g.bet)}.`)
                addCoin(g.p[0], -g.bet); addCoin(g.p[1], -g.bet)
            }
            g.on = true; g.st = def.init(); g.last = now()
            return say(`✅ Tantangan diterima!${g.bet ? `\n💰 Pot taruhan: ${fmt(g.bet * 2)} koin` : ''}\n\n${board()}`, g.p)
        }

        case 'tolak': {
            if (!g) return reply('Tidak ada tantangan.')
            if (g.on) return reply(`Permainan sudah berjalan. Gunakan *${P}${K}-menyerah* kalau ingin berhenti.`)
            if (idx(sender) < 0) return reply('Kamu bukan peserta tantangan ini.')
            delete s.games[chat]
            return say(`❌ Tantangan ${def.title} dibatalkan oleh ${tg(sender)}.`, [sender])
        }

        case 'board': {
            if (!g || !g.on) return reply(`Belum ada permainan ${def.title}.`)
            return say(board(), g.p)
        }

        case 'langkah': {
            if (!g || !g.on) return reply(`Belum ada permainan ${def.title} yang berjalan.`)
            const me = idx(sender)
            if (me < 0) return reply('Kamu bukan pemain di permainan ini.')
            if (me !== g.turn) return reply(`Sekarang giliran ${tg(g.p[g.turn])}.`)
            if (!A.args.length) return reply(`Format: *${P}${K}-langkah ${def.moveHelp}*`)
            const r = def.move(g.st, me, A.args)
            if (r.err) return reply('❌ ' + r.err)
            g.n++; g.last = now(); g.draw = null
            g.log.push(`${g.n}. ${def.sides[me]}: ${A.args.join(' ')}`)
            if (g.log.length > 400) g.log.shift()
            if (r.end) {
                await say(`${def.render(g.st, g)}`)
                return finish(g, r.end.winner, r.end.reason)
            }
            g.turn = r.next ?? 1 - me
            if (g.bot && g.turn === g.bot.side) {
                const b = await botLoop()
                if (b.ended) return null
                return say(`${r.msg ? r.msg + '\n\n' : ''}${b.text}\n${board()}`, g.p)
            }
            return say(`${r.msg ? r.msg + '\n\n' : ''}${board()}`, g.p)
        }

        case 'menyerah': {
            if (!g || !g.on) return reply('Tidak ada permainan yang berjalan.')
            const me = idx(sender)
            if (me < 0) return reply('Kamu bukan pemain di permainan ini.')
            return finish(g, 1 - me, `🏳️ ${tg(sender)} menyerah.`)
        }

        case 'draw': {
            if (!g || !g.on) return reply('Tidak ada permainan yang berjalan.')
            const me = idx(sender)
            if (me < 0) return reply('Kamu bukan pemain di permainan ini.')
            if (g.bot) {
                if (g.n >= 20 && def.bot.eval(g.st, g.bot.side) < -150) return finish(g, -1, '🤝 Bot menerima tawaran seri.')
                return reply('🤖 Bot menolak seri. Lanjut main!')
            }
            if (g.draw === null || g.draw === me) {
                g.draw = me
                return say(`🤝 ${tg(sender)} menawarkan seri. ${tg(g.p[1 - me])} ketik *${P}${K}-draw* untuk menerima.`, g.p)
            }
            return finish(g, -1, '🤝 Kedua pemain sepakat seri.')
        }

        case 'timer': {
            const min = num(A.args[0])
            if (!g) return reply(`Belum ada permainan. Timer bawaan: ${timeLeft(DEFAULT_LIMIT)} per langkah.`)
            if (Number.isNaN(min)) return reply(`⏱️ Batas waktu: ${timeLeft(g.limit)} per langkah.\nSisa giliran ini: ${timeLeft(Math.max(0, g.limit - (now() - g.last)))}\nUbah: *${P}${K}-timer <menit 1-120>*`)
            if (idx(sender) < 0) return reply('Hanya pemain yang bisa mengubah timer.')
            g.limit = clamp(min, 1, 120) * 60000
            g.last = now()
            return say(`⏱️ Batas waktu diubah: ${timeLeft(g.limit)} per langkah.`)
        }

        case 'history': {
            const mine = s.hist.filter(h => h.a === sender || h.b === sender).slice(0, 10)
            if (!mine.length) return reply('Belum ada riwayat permainanmu.')
            const lines = mine.map((h, i) => {
                const opp = h.a === sender ? h.b : h.a
                const res = h.w === -1 ? '🤝 Seri' : (h.w === 0 ? h.a : h.b) === sender ? '✅ Menang' : '❌ Kalah'
                return `${i + 1}. ${res} vs ${tg(opp)} • ${h.n} langkah • ${new Date(h.at).toLocaleDateString('id-ID')}`
            })
            return say(`📜 *Riwayat ${def.title}* ${tg(sender)}\n\n${lines.join('\n')}`, [sender, ...mine.map(h => h.a === sender ? h.b : h.a)])
        }

        case 'rank': {
            const st = statOf(s, sender)
            const sorted = Object.entries(s.stats).sort((a, b) => b[1].elo - a[1].elo)
            const pos = sorted.findIndex(([j]) => j === sender) + 1
            return say(`🏅 *Rank ${def.title}* ${tg(sender)}\n\nPeringkat: #${pos}/${sorted.length}\nElo: ${st.elo}\nMenang: ${st.w} • Kalah: ${st.l} • Seri: ${st.d}${s.bot?.[sender] ? `\n🤖 Lawan Bot: ${s.bot[sender].w}M • ${s.bot[sender].l}K • ${s.bot[sender].d}S` : ''}`, [sender])
        }

        case 'top10': {
            const top = Object.entries(s.stats).filter(([, v]) => v.w + v.l + v.d > 0).sort((a, b) => b[1].elo - a[1].elo).slice(0, 10)
            if (!top.length) return reply('Leaderboard masih kosong.')
            const medal = ['🥇', '🥈', '🥉']
            return say(`🏆 *Top 10 ${def.title}*\n\n${top.map(([j, v], i) => `${medal[i] || (i + 1) + '.'} ${tg(j)} — Elo ${v.elo} (${v.w}M/${v.l}K/${v.d}S)`).join('\n')}`, top.map(([j]) => j))
        }

        case 'help':
            return say(`${def.icon} *${def.title}*\n\n${def.rules}\n\n*Perintah*\n• ${P}${K} @user — tantang pemain\n• ${P}${K}-bot [mudah|normal|sulit] [kedua] — lawan bot (latihan)\n• ${P}${K}-terima / ${P}${K}-tolak\n• ${P}${K}-langkah ${def.moveHelp}\n• ${P}${K}-board — lihat papan\n${def.extraHelp ? def.extraHelp.map(x => `• ${P}${K}-${x}`).join('\n') + '\n' : ''}• ${P}${K}-menyerah • ${P}${K}-draw (seri)\n• ${P}${K}-timer <menit>\n• ${P}${K}-history • ${P}${K}-rank • ${P}${K}-top10\n\nPemenang mendapat ${fmt(def.reward)} koin + Elo naik.\nTaruhan opsional: *${P}${K} @user <taruhan>* (pemenang bawa semua pot).`)

        default:
            if (def.extra?.[sub]) {
                if (!g || !g.on) return reply('Tidak ada permainan yang berjalan.')
                const me = idx(sender)
                return def.extra[sub]({ A, g, me, say, reply, P })
            }
            return reply(`Perintah tidak dikenal. Ketik *${P}${K}-help*.`)
    }
}
