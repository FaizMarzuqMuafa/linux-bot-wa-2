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

import { isBot, botName, LEVEL_LABEL } from '../../board/board-ai.js'
import { bgRecord, bgParseBet } from '../../board/board-meta.js'
import { parseLobbyBotArgs, botIds, randOf, withBots } from '../../board/board-bots.js'
import { saveSoon } from './rpg-core.js'
import { bgAddCoin, bgCoin, bgRefundAll, fmt, game, readGapleGameData, shuffle, writeGapleGameData } from './rpg-state.js'


const CR_IDS = {
    btc: 'bitcoin', eth: 'ethereum', bnb: 'binancecoin', sol: 'solana', xrp: 'ripple', ada: 'cardano', doge: 'dogecoin',
    ton: 'the-open-network', trx: 'tron', dot: 'polkadot', matic: 'matic-network', pol: 'polygon-ecosystem-token', ltc: 'litecoin',
    usdt: 'tether', usdc: 'usd-coin', shib: 'shiba-inu', avax: 'avalanche-2', link: 'chainlink', xlm: 'stellar', atom: 'cosmos',
    bch: 'bitcoin-cash', near: 'near', etc: 'ethereum-classic', pepe: 'pepe', sui: 'sui', apt: 'aptos', arb: 'arbitrum', op: 'optimism'
}
const CR_SYM = Object.fromEntries(Object.entries(CR_IDS).map(([s, id]) => [id, s.toUpperCase()]))
const crId = (s) => { const k = String(s || '').toLowerCase().trim(); return CR_IDS[k] || k }
const crName = (id) => CR_SYM[id] || String(id).toUpperCase()
const crStore = () => { const s = game().crypto; s.portfolio ||= {}; s.alert ||= {}; s.watchlist ||= {}; return s }
const crUSD = (n) => {
    const v = Number(n) || 0
    return '$' + v.toLocaleString('en-US', { maximumFractionDigits: Math.abs(v) < 1 ? 6 : 2 })
}

async function crPrices(ids, cur = 'usd') {
    const list = [...new Set(ids.filter(Boolean))]
    if (!list.length) return {}
    try {
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(list.join(','))}&vs_currencies=usd,idr`, { signal: AbortSignal.timeout(15000), headers: { accept: 'application/json' } })
        if (!res.ok) return null
        const j = await res.json()
        return Object.fromEntries(list.map(id => [id, j?.[id]?.[cur] ?? null]))
    } catch { return null }
}

let crWatcher = null
function crWatch(sock) {
    if (crWatcher) return
    crWatcher = setInterval(async () => {
        try {
            const al = crStore().alert
            const ids = Object.values(al).flat().map(a => a.coin)
            if (!ids.length) return
            const prices = await crPrices(ids)
            if (!prices) return
            let changed = false
            for (const [jid, arr] of Object.entries(al)) {
                const keep = []
                for (const a of arr) {
                    const p = prices[a.coin]
                    const hit = p != null && (a.dir === 'below' ? p <= a.price : p >= a.price)
                    if (!hit) { keep.push(a); continue }
                    changed = true
                    sock.sendMessage(jid, { text: `⏰ *ALERT CRYPTO*\n${crName(a.coin)} sekarang ${crUSD(p)} (target ${crUSD(a.price)}).` }).catch(() => {})
                }
                if (keep.length) al[jid] = keep; else delete al[jid]
            }
            if (changed) saveSoon()
        } catch (e) { console.error('[CRYPTO] alert:', e.message) }
    }, 2 * 60 * 1000)
    crWatcher.unref?.()
}

export async function cryptoRun(A, sub) {
    const { reply, sender, args, prefix, fmt } = A
    const P = prefix || '.'
    const s = crStore()
    const say = (t) => reply(t)
    const raw = String(args[0] || '').toLowerCase()
    const coin = crId(raw)
    const val = parseFloat(String(args[1] ?? '').replace(',', '.'))
    const fail = '⚠️ Gagal mengambil harga dari CoinGecko, coba lagi nanti.'
    crWatch(A.Bot)

    switch (sub) {
        case 'price': {
            if (!raw) return say(`Contoh: ${P}crypto-price btc`)
            const p = await crPrices([coin])
            if (!p) return say(fail)
            if (!p[coin]) return say('Koin tidak ditemukan.')
            return say(`💸 Harga *${crName(coin)}* sekarang: ${crUSD(p[coin])}`)
        }
        case 'buy': {
            const nominal = Math.floor(val)
            if (!raw || !(nominal > 0)) return say(`Contoh: ${P}crypto-buy btc 100000 (pakai uang RPG kamu)`)
            const u = A.botUser()
            if ((Number(u.money) || 0) < nominal) return say(`❌ Uang tidak cukup. Kamu punya *${fmt(u.money)}*, butuh *${fmt(nominal)}*.`)
            const p = await crPrices([coin], 'idr')
            if (!p) return say(fail)
            if (!p[coin]) return say('Koin tidak ditemukan.')
            const amount = nominal / p[coin]
            u.money -= nominal
            const pf = (s.portfolio[sender] ||= {})
            pf[coin] = (pf[coin] || 0) + amount
            return say(`✅ Membeli *${amount.toFixed(6)} ${crName(coin)}* seharga ${fmt(nominal)} uang\n💰 Sisa uang: ${fmt(u.money)}`)
        }
        case 'sell': {
            if (!raw || !(String(args[1]).toLowerCase() === 'all' || val > 0)) return say(`Contoh: ${P}crypto-sell btc 100000 atau ${P}crypto-sell btc all`)
            const pf = s.portfolio[sender]
            if (!pf || !pf[coin]) return say('Kamu belum punya koin ini.')
            const p = await crPrices([coin], 'idr')
            if (!p || !p[coin]) return say(fail)
            const all = String(args[1]).toLowerCase() === 'all'
            const amount = all ? pf[coin] : val / p[coin]
            if (pf[coin] + 1e-12 < amount) return say(`Jumlah koin tidak cukup. Kamu punya ${pf[coin].toFixed(6)} ${crName(coin)} (${fmt(Math.floor(pf[coin] * p[coin]))} uang).`)
            const nominal = Math.floor(amount * p[coin])
            const u = A.botUser()
            u.money = (Number(u.money) || 0) + nominal
            pf[coin] -= amount
            if (all || pf[coin] <= 1e-9) delete pf[coin]
            if (!Object.keys(pf).length) delete s.portfolio[sender]
            return say(`✅ Menjual *${amount.toFixed(6)} ${crName(coin)}* seharga ${fmt(nominal)} uang\n💰 Uang sekarang: ${fmt(u.money)}`)
        }
        case 'portfolio': {
            const pf = s.portfolio[sender]
            if (!pf || !Object.keys(pf).length) return say('📭 Portofoliomu kosong.')
            const prices = await crPrices(Object.keys(pf), 'idr')
            if (!prices) return say(fail)
            let teks = '*📊 PORTOFOLIO KAMU:*\n', total = 0
            for (const [id, jml] of Object.entries(pf)) {
                const v = jml * (prices[id] || 0)
                total += v
                teks += `• ${crName(id)}: ${jml.toFixed(6)} (${prices[id] ? fmt(Math.floor(v)) + ' uang' : 'harga tidak tersedia'})\n`
            }
            return say(teks + `\n💰 Total aset crypto: *${fmt(Math.floor(total))}* uang\n👛 Uang RPG: *${fmt(A.botUser().money)}*`)
        }
        case 'alert': {
            if (!raw || !(val > 0)) return say(`Contoh: ${P}crypto-alert btc 50000`)
            const p = await crPrices([coin])
            if (!p) return say(fail)
            if (!p[coin]) return say('Koin tidak ditemukan.')
            const arr = (s.alert[sender] ||= [])
            if (arr.length >= 10) return say('❌ Maksimal 10 alert aktif per pengguna.')
            const dir = val >= p[coin] ? 'above' : 'below'
            arr.push({ coin, price: val, dir, at: Date.now() })
            return say(`⏰ Alert dibuat! Kamu akan diberi tahu lewat chat pribadi saat ${crName(coin)} ${dir === 'above' ? 'naik ke' : 'turun ke'} ${crUSD(val)} (sekarang ${crUSD(p[coin])}).`)
        }
        case 'watchlist': {
            const list = s.watchlist[sender] || []
            if (!list.length) return say('📭 Watchlist kosong.')
            const prices = await crPrices(list)
            return say('👁️ Watchlist kamu:\n' + list.map(id => `- ${crName(id)}${prices && prices[id] ? ` — ${crUSD(prices[id])}` : ''}`).join('\n'))
        }
        case 'watchadd': {
            if (!raw) return say(`Contoh: ${P}crypto-watchadd btc`)
            const list = (s.watchlist[sender] ||= [])
            if (list.includes(coin)) return say('Sudah ada di watchlist.')
            const p = await crPrices([coin])
            if (p && !p[coin]) return say('Koin tidak ditemukan.')
            list.push(coin)
            return say(`✅ ${crName(coin)} ditambahkan ke watchlist.`)
        }
        case 'watchdel': {
            if (!raw) return say(`Contoh: ${P}crypto-watchdel btc`)
            const list = s.watchlist[sender] || []
            if (!list.includes(coin)) return say('Koin itu tidak ada di watchlist kamu.')
            s.watchlist[sender] = list.filter(v => v !== coin)
            if (!s.watchlist[sender].length) delete s.watchlist[sender]
            return say(`🗑️ ${crName(coin)} dihapus dari watchlist.`)
        }
        default:
            return say(`*🪙 CRYPTO MENU*\n\n• ${P}crypto-price <coin>\n• ${P}crypto-buy <coin> <uang>\n• ${P}crypto-sell <coin> <uang|all>\n• ${P}crypto-portfolio\n• ${P}crypto-alert <coin> <harga>\n• ${P}crypto-watchlist\n• ${P}crypto-watchadd <coin>\n• ${P}crypto-watchdel <coin>`)
    }
}

const gpDeck = () => { const d = []; for (let i = 0; i <= 6; i++) for (let j = i; j <= 6; j++) d.push([i, j]); return d }
const gpCard = (c) => `[${c[0]}|${c[1]}]`
const gpTag = (jid) => (isBot(jid) ? botName(jid) : `@${String(jid).split('@')[0]}`)
const gpHand = (p) => p.hand.map((c, i) => `${i}: ${gpCard(c)}`).join('\n') || '(kosong)'
const gpEnds = (g) => g.table.length ? [g.table[0][0], g.table[g.table.length - 1][1]] : null
const gpCanPlay = (g, hand) => {
    const e = gpEnds(g)
    return !e || hand.some(c => c.includes(e[0]) || c.includes(e[1]))
}
function gpPlace(table, card, side) {
    if (!table.length) { table.push([card[0], card[1]]); return true }
    const left = table[0][0]
    const right = table[table.length - 1][1]
    if (side === 'left') {
        if (card[1] === left) { table.unshift([card[1], card[0]]); return true }
        if (card[0] === left) { table.unshift([card[0], card[1]]); return true }
    } else if (side === 'right') {
        if (card[0] === right) { table.push([card[0], card[1]]); return true }
        if (card[1] === right) { table.push([card[1], card[0]]); return true }
    }
    return false
}

async function gapleCore(A, sub) {
    const { m, reply, sender, prefix, isOwner, isAdmins, Bot } = A
    const P = prefix || '.'
    const chat = m.chat
    const say = (t) => reply(t)
    if (!m.isGroup) return say('❌ Perintah ini hanya bisa digunakan di grup.')

    const games = readGapleGameData()
    let g = games[chat]
    const save = () => writeGapleGameData(games)
    const me = () => g?.players.find(p => p.id === sender)
    const turnOf = () => g?.players[g.currentPlayer]
    const status = async () => {
        const meja = g.table.length ? g.table.map(gpCard).join(' - ') : '(kosong)'
        const hands = g.players.map((p, i) => `${i}: ${gpTag(p.id)} (${p.hand.length} kartu)`).join('\n')
        const e = gpEnds(g)
        return say(
            `🀄 *Permainan Gaple*\n\nMeja: ${meja}\n` +
            (e ? `Ujung: kiri *${e[0]}* | kanan *${e[1]}*\n` : '') +
            `Sisa deck: ${g.deck.length}\nGiliran: ${gpTag(turnOf().id)}\n\n📊 Jumlah kartu pemain:\n${hands}`
        )
    }
    const sendHand = async (p, title) => {
        if (isBot(p.id)) return true
        try { await Bot.sendMessage(String(p.id), { text: `🀱 *${title}* 🀱\n\n${gpHand(p)}` }); return true } catch { return false }
    }
    const finish = (text, winner) => {
        let extra = ''
        if (g) {
            const bet = g.bet || 0
            if (winner) {
                const pot = bet * g.players.length + (g.forfeit || 0)
                if (pot) { bgAddCoin(winner, pot); extra += `\n🎁 Hadiah ${fmt(pot)} koin` }
                extra += bgRecord('gaple', { chat, winners: [winner], losers: [...g.players.map(p => p.id), ...(g.out || [])], bet })
            } else if (bet) {
                bgRefundAll(g)
                extra += '\n💰 Taruhan dikembalikan.'
            }
        }
        delete games[chat]; save(); return say(text + extra)
    }

    switch (sub) {
        case 'info':
            return say(`
📘 *Panduan Bermain Gaple (Domino)*

1) Bergabung & Mulai
   • \`${P}gaple\` → buat permainan di grup
   • \`${P}gaple-join\` → ikut permainan
   • \`${P}gaple-start\` → mulai (minimal 2 pemain)

2) Lihat Kartu
   • \`${P}gaple-hand\` → kartu milikmu (dikirim via chat pribadi)

3) Main Kartu
   • \`${P}gaple-play <nomor_kartu> <left/right>\`
   • Contoh: \`${P}gaple-play 2 left\`
   • Kartu hanya bisa ditaruh bila salah satu angkanya sama dengan ujung kiri/kanan di meja.

4) Ambil Kartu
   • \`${P}gaple-draw\` → ambil kartu dari deck jika buntu (jika deck masih ada)

5) Lewati Giliran
   • \`${P}gaple-pass\` → lewati giliran jika tidak bisa jalan

6) Pemenang
   • Pemain pertama yang habis kartunya adalah pemenang 🎉
   • Kalau semua pemain buntu, pemenangnya yang sisa angkanya paling kecil

7) Hentikan Permainan
   • \`${P}gaple-stop\` → hentikan permainan (butuh persetujuan semua pemain atau admin)
   • \`${P}gaple-bot [1-2] [mudah|normal|sulit]\` → latihan lawan bot (tanpa taruhan/exp)

8) Taruhan & AFK
   • \`${P}gaple <taruhan>\` → taruhan koin per pemain, pemenang bawa semua pot
   • Diam 3 menit di giliranmu = dikeluarkan (taruhan hangus)
   • Ulang game: \`${P}boardgame-rematch\`
`.trim())

        case 'bot': {
            if (g) return say(`❌ Sudah ada permainan Gaple di grup ini. Selesaikan dulu atau ketik *${P}gaple-stop*.`)
            const { level, n } = parseLobbyBotArgs(A.args, 2)
            const deck = shuffle(gpDeck())
            const players = [sender, ...botIds(n)].map(id => { const hand = []; for (let i = 0; i < 7 && deck.length; i++) hand.push(deck.pop()); return { id, hand } })
            games[chat] = { players, deck, table: [deck.pop()], currentPlayer: 0, stopVotes: [], started: true, passes: 0, bet: 0, bot: { level } }
            g = games[chat]
            save()
            await say(`🤖 *Gaple vs Bot* — ${n} bot • level ${LEVEL_LABEL[level]}\n_Mode latihan: tanpa taruhan, exp, atau misi._`)
            await sendHand(players[0], 'Kartu Awalmu')
            return status()
        }

        case 'create': {
            if (g) return g.started ? status() : say(`🀄 Permainan Gaple sudah dibuat. Ketik *${P}gaple-join* untuk bergabung, lalu *${P}gaple-start*.`)
            const bet = bgParseBet(A.args)
            games[chat] = { players: [], deck: gpDeck(), table: [], currentPlayer: 0, stopVotes: [], started: false, passes: 0, bet }
            save()
            return say(`🀄 Permainan Gaple dimulai! Ketik *${P}gaple-join* untuk bergabung.${bet ? `\n💰 Taruhan ${fmt(bet)} koin/pemain (pemenang bawa semua pot)` : ''}\nPanduan: *${P}gaple-info*`)
        }
    }

    if (!g) return say(`❌ Belum ada permainan Gaple di grup ini. Ketik *${P}gaple* untuk membuatnya.`)

    switch (sub) {
        case 'join': {
            if (g.started) return say('❌ Permainan sudah berjalan, tidak bisa bergabung.')
            if (me()) return say('Kamu sudah bergabung ke permainan ini.')
            if (g.bet) { if (bgCoin(sender) < g.bet) return say(`❌ Koinmu kurang untuk taruhan ${fmt(g.bet)}.`); bgAddCoin(sender, -g.bet) }
            g.players.push({ id: sender, hand: [] })
            save()
            return say(`✅ ${gpTag(sender)} bergabung ke permainan Gaple! (${g.players.length} pemain)${g.bet ? ` • taruhan ${fmt(g.bet)} koin` : ''}`)
        }

        case 'start': {
            if (g.started) return say('❌ Permainan sudah berjalan.')
            if (g.players.length < 2) return say('❌ Minimal 2 pemain untuk memulai permainan.')
            g.deck = shuffle(gpDeck())
            const failed = []
            for (const p of g.players) {
                p.hand = []
                for (let i = 0; i < 7 && g.deck.length; i++) p.hand.push(g.deck.pop())
                if (!await sendHand(p, 'Kartu Awalmu')) failed.push(p.id)
            }
            if (g.deck.length) g.table = [g.deck.pop()]
            g.currentPlayer = 0
            g.started = true
            g.passes = 0
            save()
            if (failed.length) await say(`⚠️ Kartu tidak bisa dikirim ke chat pribadi: ${failed.map(gpTag).join(', ')}.\nChat bot dulu, lalu ketik *${P}gaple-hand*.`)
            return status()
        }

        case 'hand': {
            const p = me()
            if (!p) return say('❌ Kamu belum bergabung ke permainan.')
            if (!g.started) return say('❌ Permainan belum dimulai.')
            const ok = await sendHand(p, 'Kartu Milikmu')
            return say(ok ? `📩 ${gpTag(sender)} sudah menerima daftar kartunya di chat pribadi.` : `❌ Gagal mengirim ke chat pribadi ${gpTag(sender)}. Chat bot dulu, lalu coba lagi.`)
        }

        case 'play': {
            if (!g.started) return say('❌ Permainan belum dimulai.')
            const pl = turnOf()
            if (!pl || pl.id !== sender) return say('❌ Sekarang bukan giliranmu!')
            const idx = parseInt(A.args[0], 10)
            const side = String(A.args[1] || '').toLowerCase()
            if (isNaN(idx) || idx < 0 || idx >= pl.hand.length) return say(`❌ Nomor kartu tidak valid. Contoh: ${P}gaple-play 2 left`)
            if (!['left', 'right'].includes(side)) return say('❌ Pilih sisi: left/right.')
            const card = pl.hand[idx]
            if (!gpPlace(g.table, card, side)) return say('❌ Kartu itu tidak cocok dengan ujung meja.')
            pl.hand.splice(idx, 1)
            g.passes = 0
            if (pl.hand.length === 0) return finish(`🎉 ${gpTag(sender)} MENANG permainan Gaple!`, sender)
            g.currentPlayer = (g.currentPlayer + 1) % g.players.length
            save()
            return status()
        }

        case 'draw': {
            if (!g.started) return say('❌ Permainan belum dimulai.')
            const pl = turnOf()
            if (!pl || pl.id !== sender) return say('❌ Sekarang bukan giliranmu!')
            if (gpCanPlay(g, pl.hand)) return say('❌ Kamu masih punya kartu yang bisa dimainkan.')
            if (!g.deck.length) return say(`📦 Deck kosong, tidak bisa draw. Ketik *${P}gaple-pass* untuk melewati giliran.`)
            const card = g.deck.pop()
            pl.hand.push(card)
            save()
            await sendHand(pl, 'Kartu Milikmu')
            await say(`📥 ${gpTag(sender)} mengambil kartu dari deck. (sisa deck ${g.deck.length})`)
            return status()
        }

        case 'pass': {
            if (!g.started) return say('❌ Permainan belum dimulai.')
            const pl = turnOf()
            if (!pl || pl.id !== sender) return say('❌ Sekarang bukan giliranmu!')
            if (gpCanPlay(g, pl.hand)) return say('❌ Kamu masih punya kartu yang bisa dimainkan.')
            if (g.deck.length) return say(`❌ Deck masih ada, ambil dulu dengan *${P}gaple-draw*.`)
            g.passes = (g.passes || 0) + 1
            if (g.passes >= g.players.length) {
                const score = (p) => p.hand.reduce((s, c) => s + c[0] + c[1], 0)
                const sorted = [...g.players].sort((a, b) => score(a) - score(b))
                const rank = sorted.map((p, i) => `${i + 1}. ${gpTag(p.id)} (${score(p)} poin)`).join('\n')
                return finish(`🔒 Semua pemain buntu!\n\n${rank}\n\n🎉 ${gpTag(sorted[0].id)} MENANG dengan sisa angka paling kecil!`, sorted[0].id)
            }
            g.currentPlayer = (g.currentPlayer + 1) % g.players.length
            save()
            return status()
        }

        case 'afk': {
            if (!g.started) return null
            const idx = g.players.findIndex(p => p.id === sender)
            if (idx < 0 || idx !== g.currentPlayer) return null
            const gone = g.players[idx]
            g.players.splice(idx, 1)
            ;(g.out ||= []).push(gone.id)
            g.forfeit = (g.forfeit || 0) + (g.bet || 0)
            g.passes = 0
            const head = `⏰ ${gpTag(gone.id)} AFK terlalu lama dan dikeluarkan dari Gaple.${g.bet ? ' Taruhannya masuk pot.' : ''}`
            if (g.players.length === 1) return finish(`${head}\n🏆 ${gpTag(g.players[0].id)} MENANG karena lawan habis!`, g.players[0].id)
            g.currentPlayer = idx % g.players.length
            save()
            await say(head)
            return status()
        }

        case 'stop': {
            if (isAdmins || isOwner) return finish('⏹ Permainan Gaple dihentikan oleh admin/owner.')
            if (!me()) return say('❌ Kamu belum bergabung ke permainan.')
            if (!g.stopVotes.includes(sender)) g.stopVotes.push(sender)
            const gpHumans = g.players.filter(p => !isBot(p.id)).length
            if (g.stopVotes.length >= gpHumans) return finish('⏹ Permainan Gaple dihentikan dengan persetujuan semua pemain.')
            save()
            return say(`📢 Permintaan stop diterima. Masih dibutuhkan ${gpHumans - g.stopVotes.length} pemain untuk setuju.`)
        }

        default:
            return say(`❓ Perintah tidak dikenali. Gunakan *${P}gaple-info* untuk melihat panduan.`)
    }
}

function gapleBotStep(g, id) {
    const p = g.players[g.currentPlayer]
    if (!p || p.id !== id) return null
    const level = g.bot?.level || 'normal'
    const name = botName(id)
    const opts = []
    p.hand.forEach((c, i) => {
        for (const side of ['left', 'right']) {
            const t = g.table.map(x => [x[0], x[1]])
            if (gpPlace(t, c, side)) opts.push({ i, side, ends: [t[0][0], t[t.length - 1][1]] })
        }
    })
    if (!opts.length) {
        if (g.deck.length) return { sub: 'draw', line: `${name} tidak punya kartu cocok dan mengambil dari deck.` }
        return { sub: 'pass', line: `${name} buntu dan melewati giliran.` }
    }
    let pick = randOf(opts)
    if (level !== 'easy') {
        let best = -Infinity
        for (const o of opts) {
            const c = p.hand[o.i]
            let s = c[0] + c[1] + (c[0] === c[1] ? 4 : 0)
            const rest = p.hand.filter((_, k) => k !== o.i)
            const match = (v) => rest.filter(x => x.includes(v)).length
            s += 3 * (match(o.ends[0]) + (o.ends[1] === o.ends[0] ? 0 : match(o.ends[1])))
            if (level === 'hard' && rest.length && match(o.ends[0]) === 0 && match(o.ends[1]) === 0) s -= 6
            if (level !== 'hard') s += Math.random() * 3
            if (s > best) { best = s; pick = o }
        }
    }
    return { sub: 'play', args: [String(pick.i), pick.side], line: `${name} menaruh ${gpCard(p.hand[pick.i])} di sisi ${pick.side === 'left' ? 'kiri' : 'kanan'}.${p.hand.length === 2 ? ' ⚠️ Sisa 1 kartu!' : ''}` }
}

const gapleCfg = {
    key: 'gaple',
    get: (chat) => readGapleGameData()[chat] || null,
    started: (g) => g.started,
    turnId: (g) => g.players[g.currentPlayer]?.id,
    players: (g) => g.players.map(p => p.id),
    drop: (chat) => { const d = readGapleGameData(); delete d[chat]; writeGapleGameData(d) },
    clean: (text, actor) => (actor === 'human' && !text.startsWith('🀄 *Permainan Gaple*') ? text : ''),
    step: gapleBotStep
}
export const gapleRun = withBots(gapleCfg, gapleCore)
