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
import { parseLobbyBotArgs, botIds, randOf, withBots } from '../../board/board-bots.js'
import { bgParseBet, bgRecord, bgRegister } from '../../board/board-meta.js'
import { bgAddCoin, bgCoin, bgRefundAll, fmt, game, pickRandom, readUnoGameData, shuffle, writeUnoGameData } from './rpg-state.js'


const UNO_COLORS = ['red', 'yellow', 'green', 'blue']
function unoDeck() {
    const deck = []
    UNO_COLORS.forEach(color => {
        for (let v = 1; v <= 12; v++) {
            deck.push({ color, value: String(v) })
            if (v !== 1) deck.push({ color, value: String(v) })
        }
    })
    for (const value of ['wild13', 'wild14']) { deck.push({ color: 'black', value }); deck.push({ color: 'black', value }) }
    return shuffle(deck)
}
const unoOk = (cur, c) => c.color === 'black' || cur.color === c.color || cur.value === c.value
const unoName = (c) => `${c.color} ${c.value}`
const unoImg = (c) => `https://raw.githubusercontent.com/abhisheks008/UNO/main/images/${c.color === 'black' ? '' : c.color}${c.value}.png`
const unoNext = (g) => (g.currentPlayer + g.direction + g.players.length) % g.players.length

async function unoCore(A, sub) {
    const { m, reply, sender, prefix, isOwner, isAdmins, Bot, botname } = A
    const P = prefix || '.'
    const say = (t) => reply(t)
    if (!m.isGroup) return say('Perintah ini hanya bisa digunakan di grup.')
    const chat = m.chat
    const games = readUnoGameData()
    const arg = A.args.join(' ')
    const save = () => writeUnoGameData(games)
    const tag = (jid) => (isBot(jid) ? botName(jid) : `@${String(jid).split('@')[0]}`)

    if (sub === 'info') {
        return say(`
📘 *Aturan & Cara Bermain UNO*

1. Bergabung
   • \`${P}uno\` → buat permainan di grup
   • \`${P}uno-join\` → bergabung
   • \`${P}uno-start\` → mulai (minimal 2 pemain)

2. Ambil kartu
   • \`${P}uno draw\` → ambil kartu dari deck. Kalau ada penalti (+2 / +4), kamu menarik sesuai jumlahnya.

3. Mainkan kartu
   • \`${P}uno-play <nomor_kartu>\` → kartu harus sama warna atau angka dengan kartu di meja, atau pakai kartu hitam.
   • Kartu spesial:
     - \`10\`: pemain berikutnya dilewati
     - \`11\`: arah giliran dibalik
     - \`12\`: pemain berikutnya ambil 2 kartu
     - \`wild13\`: pilih warna baru (\`${P}uno-color <red|yellow|green|blue>\`)
     - \`wild14\`: pilih warna baru + pemain berikutnya ambil 4 kartu (hanya jika tidak ada kartu lain yang cocok)

4. Lewati giliran: \`${P}uno-pass\`
5. Lihat kartu sendiri: \`${P}uno-hand\` (dikirim ke chat pribadi)
6. Lihat gambar kartu: \`${P}uno-card <nomor_kartu>\`
7. Pemenang: pemain pertama yang kartunya habis.
8. Berhenti: \`${P}uno-stop\` (semua pemain setuju, atau admin/owner langsung)

9. Taruhan & AFK
   • \`${P}uno <taruhan>\` → taruhan koin per pemain, pemenang bawa semua pot
   • Diam 3 menit di giliranmu = dikeluarkan (taruhan hangus)
   • Ulang game: \`${P}boardgame-rematch\`

10. Latihan lawan bot
   • \`${P}uno-bot [1-3] [mudah|normal|sulit]\` → tanpa taruhan, exp, atau misi
`.trim())
    }

    if (sub === 'bot') {
        if (games[chat]) return say(`❌ Sudah ada permainan UNO di grup ini. Selesaikan dulu atau ketik *${P}uno-stop*.`)
        const { level, n } = parseLobbyBotArgs(A.args, 3)
        games[chat] = {
            players: [sender, ...botIds(n)].map(id => ({ id, hand: [] })), deck: unoDeck(), discardPile: [], currentPlayer: 0, direction: 1, currentCard: null,
            drawStack: 0, stopVotes: [], awaitingColorChoice: false, bet: 0, bot: { level }
        }
        save()
        await say(`🤖 *UNO vs Bot* — ${n} bot • level ${LEVEL_LABEL[level]}\n_Mode latihan: tanpa taruhan, exp, atau misi._`)
        await unoCore(A, 'start')
        return unoCore(A, 'hand')
    }

    if (!games[chat]) {
        if (sub !== 'create') return say(`❌ Belum ada permainan UNO di grup ini. Ketik *${P}uno* untuk membuatnya.`)
        const bet = bgParseBet(A.args)
        games[chat] = {
            players: [], deck: unoDeck(), discardPile: [], currentPlayer: 0, direction: 1, currentCard: null,
            drawStack: 0, stopVotes: [], awaitingColorChoice: false, bet
        }
        save()
        return say(`🃏 Permainan UNO dimulai! Ketik *${P}uno-join* untuk bergabung.${bet ? `\n💰 Taruhan ${fmt(bet)} koin/pemain (pemenang bawa semua pot)` : ''}\nPanduan: *${P}uno-info*`)
    }

    const g = games[chat]
    if (!Array.isArray(g.stopVotes)) g.stopVotes = []
    const me = () => g.players.find(p => p.id === sender)
    const turn = () => g.players[g.currentPlayer]
    const reshuffle = () => {
        if (!g.deck.length) {
            const keep = g.discardPile.pop()
            g.deck = shuffle(g.discardPile)
            g.discardPile = keep ? [keep] : []
        }
    }
    const take = (p, n) => { for (let i = 0; i < n; i++) { reshuffle(); if (!g.deck.length) break; p.hand.push(g.deck.pop()) } }
    const status = async () => {
        const hands = g.players.map((p, i) => `${i}: ${tag(p.id)} (${p.hand.length} kartu)`).join('\n')
        await Bot.sendMessage(chat, {
            text: `*Permainan UNO*\n\nKartu saat ini: ${unoName(g.currentCard)}\n` +
                (g.drawStack ? `⚠️ Penalti menumpuk: +${g.drawStack} (mainkan +2/+4 atau ketik ${P}uno draw)\n` : '') +
                `Giliran: ${tag(turn().id)}\n\nJumlah kartu pemain:\n${hands}`,
            mentions: g.players.map(p => p.id).filter(j => !isBot(j))
        })
        await Bot.sendMessage(chat, { image: { url: unoImg(g.currentCard) }, caption: `Kartu saat ini: ${unoName(g.currentCard)}` }).catch(() => {})
    }
    const advance = () => { g.currentPlayer = unoNext(g) }
    const started = !!g.currentCard
    if (sub === 'create') return started ? status() : say(`🃏 Permainan UNO sudah dibuat. Ketik *${P}uno-join* untuk bergabung, lalu *${P}uno-start*.`)
    if (['play', 'draw', 'pass', 'color', 'card'].includes(sub) && !started) return say(`Permainan belum dimulai. Ketik *${P}uno-start* setelah minimal 2 pemain bergabung.`)
    if (['play', 'draw', 'pass'].includes(sub) && g.awaitingColorChoice) return say(`Pilih warna dulu dengan *${P}uno-color <red|yellow|green|blue>*.`)

    switch (sub) {
        case 'join': {
            if (me()) return say('Kamu sudah bergabung ke permainan.')
            if (started) return say('Permainan sudah berjalan, tunggu ronde berikutnya.')
            if (g.bet) { if (bgCoin(sender) < g.bet) return say(`❌ Koinmu kurang untuk taruhan ${fmt(g.bet)}.`); bgAddCoin(sender, -g.bet) }
            g.players.push({ id: sender, hand: [] })
            save()
            return say(`Kamu berhasil bergabung ke permainan UNO! (${g.players.length} pemain)${g.bet ? ` • taruhan ${fmt(g.bet)} koin` : ''}`)
        }

        case 'start': {
            if (started) return say('Permainan sudah dimulai.')
            if (g.players.length < 2) return say('Minimal 2 pemain dibutuhkan untuk memulai permainan.')
            g.deck = shuffle(g.deck)
            g.players.forEach(p => { p.hand = []; take(p, 7) })
            let first = g.deck.pop()
            while (first.color === 'black') { g.deck.unshift(first); first = g.deck.pop() }
            g.currentCard = first
            g.discardPile.push(first)
            save()
            return status()
        }

        case 'stop': {
            if (isAdmins || isOwner) { bgRefundAll(g); delete games[chat]; save(); return say('Permainan UNO dihentikan oleh admin/owner.' + (g.bet ? ' Taruhan dikembalikan.' : '')) }
            if (!me()) return say('Kamu belum bergabung ke permainan.')
            if (!g.stopVotes.includes(sender)) g.stopVotes.push(sender)
            const unoHumans = g.players.filter(p => !isBot(p.id)).length
            if (g.stopVotes.length >= unoHumans) { bgRefundAll(g); delete games[chat]; save(); return say('Permainan UNO dihentikan dengan persetujuan semua pemain.' + (g.bet ? ' Taruhan dikembalikan.' : '')) }
            save()
            return say(`Permintaan berhenti diterima. Masih dibutuhkan ${unoHumans - g.stopVotes.length} pemain untuk setuju.`)
        }

        case 'hand': {
            const p = me()
            if (!p) return say('Kamu belum bergabung ke permainan.')
            const hand = p.hand.map((c, i) => `${i}: ${unoName(c)}`).join('\n') || '(kosong)'
            try { await Bot.sendMessage(sender, { text: `*Permainan Uno ${botname}*\n\nKartu milikmu:\n${hand}` }) } catch { return say('❌ Gagal mengirim ke chat pribadi. Chat bot dulu, lalu coba lagi.') }
            return say('Kartu kamu sudah dikirim via chat pribadi!')
        }

        case 'card': {
            const p = me()
            if (!p) return say('Kamu belum bergabung ke permainan.')
            const i = parseInt(arg, 10)
            if (isNaN(i) || i < 0 || i >= p.hand.length) return say('Nomor kartu tidak valid.')
            const c = p.hand[i]
            try { await Bot.sendMessage(sender, { image: { url: unoImg(c) }, caption: unoName(c) }) } catch { return say('❌ Gagal mengirim ke chat pribadi. Chat bot dulu, lalu coba lagi.') }
            return say('Gambar kartu sudah dikirim via chat pribadi!')
        }

        case 'draw': {
            const p = turn()
            if (p.id !== sender) return say('Sekarang bukan giliranmu!')
            if (g.drawStack > 0) {
                const n = g.drawStack
                take(p, n)
                g.drawStack = 0
                await say(`Kamu mengambil ${n} kartu karena penalti.`)
            } else {
                take(p, 1)
                const c = p.hand[p.hand.length - 1]
                await say(`Kamu mengambil 1 kartu: ${c ? unoName(c) : '(deck habis)'}`)
            }
            advance()
            save()
            return status()
        }

        case 'play': {
            const p = turn()
            if (p.id !== sender) return say('Sekarang bukan giliranmu!')
            const i = parseInt(arg, 10)
            if (isNaN(i) || i < 0 || i >= p.hand.length) return say('Nomor kartu tidak valid.')
            const c = p.hand[i]
            if (!unoOk(g.currentCard, c)) return say('Kartu itu tidak bisa dimainkan.')
            if (g.drawStack > 0 && !['12', 'wild14'].includes(c.value)) return say(`Ada penalti +${g.drawStack}. Tumpuk dengan kartu +2/+4, atau ketik *${P}uno draw*.`)
            if (c.value === 'wild14' && p.hand.some((x, k) => k !== i && x.color !== 'black' && unoOk(g.currentCard, x))) {
                return say('Kartu Wild +4 hanya bisa dimainkan jika tidak ada kartu lain yang cocok.')
            }
            p.hand.splice(i, 1)
            g.currentCard = c
            g.discardPile.push(c)
            if (p.hand.length === 0) {
                const pot = (g.bet || 0) * g.players.length + (g.forfeit || 0)
                if (pot) bgAddCoin(sender, pot)
                const note = bgRecord('uno', { chat, winners: [sender], losers: [...g.players.map(x => x.id), ...(g.out || [])], bet: g.bet })
                delete games[chat]; save()
                return say(`🎉 Pemain ${tag(sender)} menang!${pot ? `\n🎁 Hadiah ${fmt(pot)} koin` : ''}${note}`)
            }

            if (c.value === '12') g.drawStack += 2
            else if (c.value === 'wild14') { g.drawStack += 4; g.awaitingColorChoice = true }
            else if (c.value === 'wild13') g.awaitingColorChoice = true
            else if (c.value === '11') g.direction *= -1
            else if (c.value === '10') advance()

            if (g.awaitingColorChoice) {
                save()
                return say(`Kamu memainkan kartu wild. Pilih warna dengan *${P}uno-color <red|yellow|green|blue>*.`)
            }
            advance()
            save()
            return status()
        }

        case 'pass': {
            if (turn().id !== sender) return say('Sekarang bukan giliranmu!')
            if (g.drawStack > 0) return say(`Ada penalti +${g.drawStack}. Ketik *${P}uno draw* untuk mengambilnya.`)
            advance()
            save()
            return status()
        }

        case 'afk': {
            const idx = g.players.findIndex(p => p.id === sender)
            if (idx < 0 || idx !== g.currentPlayer) return null
            const gone = g.players[idx]
            g.players.splice(idx, 1)
            ;(g.out ||= []).push(gone.id)
            g.forfeit = (g.forfeit || 0) + (g.bet || 0)
            g.deck.unshift(...gone.hand)
            if (g.awaitingColorChoice) { g.currentCard = { ...g.currentCard, color: pickRandom(UNO_COLORS) }; g.awaitingColorChoice = false }
            else g.drawStack = 0
            const head = `⏰ ${tag(gone.id)} AFK terlalu lama dan dikeluarkan dari UNO.${g.bet ? ' Taruhannya masuk pot.' : ''}`
            if (g.players.length === 1) {
                const w = g.players[0]
                const pot = (g.bet || 0) * g.players.length + (g.forfeit || 0)
                if (pot) bgAddCoin(w.id, pot)
                const note = bgRecord('uno', { chat, winners: [w.id], losers: g.out, bet: g.bet })
                delete games[chat]; save()
                return say(`${head}\n🏆 ${tag(w.id)} menang karena lawan habis!${pot ? `\n🎁 Hadiah ${fmt(pot)} koin` : ''}${note}`)
            }
            const n = g.players.length
            g.currentPlayer = g.direction === 1 ? idx % n : (idx - 1 + n) % n
            save()
            await say(head)
            return status()
        }

        case 'color': {
            if (!g.awaitingColorChoice || turn().id !== sender) return say('Tidak ada pilihan warna yang perlu dipilih saat ini.')
            const color = arg.trim().toLowerCase()
            if (!UNO_COLORS.includes(color)) return say('Warna tidak valid. Pilih salah satu: red, yellow, green, blue.')
            g.currentCard = { ...g.currentCard, color }
            g.awaitingColorChoice = false
            advance()
            save()
            return status()
        }

        default:
            return say(`Perintah tidak dikenali. Gunakan *${P}uno-info* untuk melihat panduan.`)
    }
}

function unoBotStep(g, id) {
    const p = g.players[g.currentPlayer]
    if (!p || p.id !== id) return null
    const level = g.bot?.level || 'normal'
    const name = botName(id)
    const cur = g.currentCard
    const count = {}
    for (const c of p.hand) if (c.color !== 'black') count[c.color] = (count[c.color] || 0) + 1

    if (g.awaitingColorChoice) {
        const colors = UNO_COLORS.slice().sort((a, b) => (count[b] || 0) - (count[a] || 0))
        const color = level === 'easy' || !count[colors[0]] ? randOf(UNO_COLORS) : colors[0]
        return { sub: 'color', args: [color], line: `${name} memilih warna *${color}*.` }
    }

    const cands = []
    p.hand.forEach((c, i) => {
        if (!unoOk(cur, c)) return
        if (g.drawStack > 0 && !['12', 'wild14'].includes(c.value)) return
        if (c.value === 'wild14' && p.hand.some((x, k) => k !== i && x.color !== 'black' && unoOk(cur, x))) return
        cands.push(i)
    })
    if (!cands.length) return { sub: 'draw', line: g.drawStack ? `${name} terpaksa mengambil ${g.drawStack} kartu (penalti).` : `${name} tidak punya kartu cocok dan mengambil 1 kartu.` }

    let pick = randOf(cands)
    if (level !== 'easy') {
        const next = g.players[unoNext(g)]
        const danger = next && next.hand.length <= 2
        let best = -Infinity
        for (const i of cands) {
            const c = p.hand[i]
            let s = 0
            if (c.color === 'black') s += p.hand.length <= 2 ? 50 : -30
            else s += (count[c.color] || 0) * 3
            if (c.value === '12') s += danger ? 60 : 15
            else if (c.value === '10') s += danger ? 50 : 10
            else if (c.value === '11') s += g.players.length === 2 ? 30 : (danger ? 5 : 8)
            else if (c.value === 'wild14') s += danger ? 25 : 0
            else if (c.color !== 'black') s += Number(c.value) * 0.5
            if (level !== 'hard') s += Math.random() * 15
            if (s > best) { best = s; pick = i }
        }
    }
    const c = p.hand[pick]
    return { sub: 'play', args: [String(pick)], line: `${name} memainkan *${unoName(c)}*.${p.hand.length === 2 ? ' 🔥 *UNO!* Tinggal 1 kartu.' : ''}` }
}

const unoCfg = {
    key: 'uno',
    get: (chat) => readUnoGameData()[chat] || null,
    started: (g) => !!g.currentCard,
    turnId: (g) => g.players[g.currentPlayer]?.id,
    players: (g) => g.players.map(p => p.id),
    drop: (chat) => { const d = readUnoGameData(); delete d[chat]; writeUnoGameData(d) },
    clean: (text, actor) => (actor === 'human' && !text.startsWith('*Permainan UNO*') ? text : ''),
    step: unoBotStep
}
export const unoRun = withBots(unoCfg, unoCore)

bgRegister({ key: 'uno', label: 'UNO', games: () => game().uno, started: (g) => !!g.currentCard, turnId: (g) => g.players[g.currentPlayer]?.id, kick: (A) => unoRun(A, 'afk') })
