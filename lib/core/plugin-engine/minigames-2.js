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

import axios from 'axios'
import * as cheerio from 'cheerio'
import { sleep } from '../runtime.js'
import { sendImageAsSticker } from './sticker-exif.js'
import { _game, gameGrant, gamePick, gamePrefix, gameRand, gameRefundLimit, gameRemoteJson, gameSpendLimit, gameUser, gameUserByJid } from './game-core.js'
import { BOMB_NUM, S, akinatorAnswer, bombAnswer, family100Answer, family100Hint, gxSay, gxTag, runAkinator, runBomb, runBonanza, runFamily100, runGachaPet, textOf } from './minigames-1.js'
import { persist, toPN } from './media-tools-user.js'


const HANG_STAGES = [
    '```\n==========\n|    |\n|      \n|      \n|      \n|      \n|      \n==========',
    '```\n==========\n|    |\n|   💀\n|      \n|      \n|      \n|      \n==========',
    '```\n==========\n|    |\n|   💀\n|   |\n|      \n|      \n|      \n==========',
    '```\n==========\n|    |\n|   💀\n|  /|\n|      \n|      \n|      \n==========',
    '```\n==========\n|    |\n|   💀\n|  /|\\ \n|      \n|      \n|      \n==========',
    '```\n==========\n|    |\n|   💀\n|  /|\\ \n|  /   \n|      \n|      \n==========',
    '```\n==========\n|    |\n|   💀\n|  /|\\ \n|  / \\ \n|      \n|      \n=========='
]

class Hangman {
    constructor(id) { this.sessionId = id; this.guesses = []; this.stage = 0; this.quest = {}; this.max = 0 }
    async init() {
        const data = await gameRemoteJson('https://raw.githubusercontent.com/BochilTeam/database/master/games/tebakkata.json')
        const q = gamePick(data.filter(v => v?.soal && v?.jawaban))
        if (!q) throw new Error('Data hangman kosong')
        this.quest = { clue: q.soal, word: String(q.jawaban).toLowerCase() }
        this.max = Math.min(this.quest.word.length + 2, HANG_STAGES.length - 1)
    }
    board() { return `${HANG_STAGES[Math.min(this.stage, HANG_STAGES.length - 1)]}\n\`\`\`\n*Clue:* ${this.quest.clue}` }
    word() { return [...this.quest.word].map(c => (this.guesses.includes(c) || !/[a-z]/.test(c)) ? c : '__').join(' ') }
    guess(letter) {
        if (!/^[a-zA-Z]$/.test(letter)) return 'invalid'
        letter = letter.toLowerCase()
        if (this.guesses.includes(letter)) return 'repeat'
        this.guesses.push(letter)
        if (!this.quest.word.includes(letter)) this.stage++
        if (this.stage >= this.max) return 'over'
        return [...new Set(this.quest.word)].filter(c => /[a-z]/.test(c)).every(c => this.guesses.includes(c)) ? 'win' : 'continue'
    }
}

export async function runHangman(m, ctx) {
    const { jid } = ctx
    const p = gamePrefix(ctx)
    const [action, input] = String(ctx.text || '').trim().split(/\s+/)
    const room = S.hangman[jid]
    switch ((action || '').toLowerCase()) {
        case 'end':
            if (!room) return ctx.reply('Tidak ada sesi Hangman yang sedang berlangsung.')
            delete S.hangman[jid]
            return ctx.reply('Berhasil keluar dari sesi Hangman. 👋')
        case 'start': {
            if (room) return ctx.reply(`Sesi Hangman sudah berlangsung. Gunakan ${p}hangman *end* untuk mengakhiri sesi.`)
            if (!(await gameSpendLimit(m, ctx, 1))) return
            const g = new Hangman(m.sender)
            try { await g.init() } catch (e) {
                await gameRefundLimit(m, ctx, 1)
                return ctx.reply(`Gagal memulai Hangman: ${e.message}`)
            }
            S.hangman[jid] = g
            return ctx.reply(`Sesi Hangman dimulai. 🎉\n\n${g.board()}\n\n*Tebakan Kata:*\n${g.word()}\n\nKirim huruf untuk menebak, contoh: *${p}hangman guess a*`)
        }
        case 'guess': {
            if (!room) return ctx.reply(`Tidak ada sesi Hangman yang sedang berlangsung. Gunakan *${p}hangman start* untuk memulai.`)
            if (!input) return ctx.reply(`Masukkan huruf yang ingin ditebak. Contoh: *${p}hangman guess a*`)
            const r = room.guess(input)
            const msgs = {
                invalid: 'Masukkan huruf yang valid.',
                repeat: 'Kamu sudah menebak huruf ini sebelumnya. Coba huruf lain.',
                continue: `*Huruf yang Sudah Ditebak:*\n${room.guesses.join(', ')}\n${room.board()}\n\n*Tebakan Kata:*\n${room.word()}\n\n*Sisa kesempatan:* ${room.max - room.stage}`,
                over: `Game Over! Kamu kalah. Kata yang benar adalah *${room.quest.word}*. 💀`,
                win: 'Selamat! Kamu menang dalam permainan Hangman. 🎉'
            }
            if (r === 'over' || r === 'win') delete S.hangman[jid]
            return ctx.reply(msgs[r])
        }
        case 'hint':
            return room ? ctx.reply(`*Hint:* ${room.quest.word}`) : ctx.reply(`Tidak ada sesi Hangman yang sedang berlangsung. Gunakan *${p}hangman start* untuk memulai.`)
        default:
            return ctx.reply(`🎮 *Hangman Game* 🎮\n\n*Perintah:*\n- *${p}hangman start* : mulai permainan\n- *${p}hangman end* : keluar dari sesi\n- *${p}hangman guess [huruf]* : menebak huruf\n- *${p}hangman hint* : petunjuk kata`)
    }
}

const SK_TITLE = `╔══「 *Kata Bersambung* 」\n╟ Game Kata Bersambung adalah\n║ permainan yang dimana setiap\n║ pemainnya diharuskan membuat\n║ kata dari akhir kata yang\n║ berasal dari kata sebelumnya.\n╚═════`
const SK_RULES = `╔══「 *PERATURAN* 」\n╟ Jawaban merupakan kata dasar\n╟ Tidak mengandung spasi/imbuhan\n╟ Kata terpakai tidak boleh diulang\n╟ Setiap pemain diberi *3 Nyawa*\n╟ Ketik *nyerah* untuk keluar\n╚═════`
const SK_UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36'
const skValid = new Set(), skInvalid = new Set()
const SK_STARTERS = ['buku', 'ayam', 'kucing', 'mobil', 'motor', 'sepeda', 'kapal', 'pesawat', 'meja', 'kursi', 'gelas', 'piring', 'sendok', 'garpu', 'pisau', 'pintu', 'jendela', 'atap', 'lantai', 'dinding', 'lampu', 'kipas', 'kasur', 'bantal', 'guling', 'selimut', 'lemari', 'kertas', 'pensil', 'penghapus', 'penggaris', 'sepatu', 'sandal', 'baju', 'celana', 'topi', 'jaket', 'kacamata', 'jam']

async function skScrapeHtml(word) {
    const { data: html } = await axios.get(`https://kbbi.web.id/${word}`, { headers: { 'User-Agent': SK_UA }, timeout: 10000 })
    const $ = cheerio.load(html)
    const def = $('article .container .row .col-md-8 .body-content').find('p').text().trim()
    if (def && !def.includes('Entri tidak ditemukan')) return true
    const mm = String(html).match(/var\s+data\s*=\s*(\[[\s\S]*?\]);/)
    if (mm) { try { const d = JSON.parse(mm[1]); if (Array.isArray(d) && d.length) return true } catch {  } }
    return false
}

async function skCekKbbi(word) {
    const w = word.trim().toLowerCase()
    try {
        const { data } = await axios.get(`https://kbbi.web.id/${w}/ajax_53mk5`, {
            headers: { 'X-Requested-With': 'XMLHttpRequest', 'User-Agent': SK_UA, Referer: `https://kbbi.web.id/${w}` }, timeout: 10000
        })
        if (Array.isArray(data) && data.length) return true
        return await skScrapeHtml(w)
    } catch {
        try { return await skScrapeHtml(w) } catch { return false }
    }
}

function skAkhir(text) {
    const mati = ['q', 'w', 'r', 't', 'y', 'p', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'z', 'x', 'c', 'v', 'b', 'n', 'm']
    if (text.length < 3) return text
    if (/([qwrtypsdfghjklzxcvbnm][qwrtypsdfhjklzxcvbnm])$/.test(text)) return /([qwrtypsdfhjklzxcvbnm])$/.exec(text)[0]
    if (/([qwrtypsdfghjklzxcvbnm][aiueo]ng)$/.test(text)) return /([qwrtypsdfghjklzxcvbnm][aiueo]ng)$/.exec(text)[0]
    if (/([aiueo][aiueo]([qwrtypsdfghjklzxcvbnm]|ng)?)$/i.test(text)) {
        if (/(ng)$/i.test(text)) return text.substring(text.length - 3)
        if (/([qwrtypsdfghjklzxcvbnm])$/i.test(text)) return text.substring(text.length - 2)
        return text.substring(text.length - 1)
    }
    if (/n[gy]([aiueo]([qwrtypsdfghjklzxcvbnm])?)$/.test(text)) {
        const ny = /n[gy]/i.exec(text)[0]
        const parts = text.split(ny)
        return ny + parts[parts.length - 1]
    }
    const res = Array.from(text).filter(v => mati.includes(v))
    let result = res[res.length - 1]
    for (const h of mati) if (text.endsWith(h)) result = res[res.length - 2]
    const parts = text.split(result)
    if (text.endsWith(result)) return result + parts[parts.length - 2] + result
    return result + parts[parts.length - 1]
}

async function skTurn(sock, m, room) {
    clearTimeout(room.waktu)
    await sock.sendMessage(room.id, {
        text: `Giliran ${gxTag(room.curr)}\nNyawa: ❤️ ${room.lives[room.curr]}\n\nKata Sebelumnya:\n*${room.kata.toUpperCase()}*\n\nLanjut:\n*${skAkhir(room.kata).toUpperCase()}...*\n\nKetik *nyerah* untuk menyerah.`,
        mentions: [room.curr]
    }, { quoted: m })
    room.waktu = setTimeout(() => skTimeout(sock, m, room), 45000)
}

async function skLoseLife(sock, m, room, who, reason) {
    room.lives[who] -= 1
    const idx = room.player.indexOf(who)
    if (room.lives[who] <= 0) {
        await sock.sendMessage(room.id, { text: `💀 ${gxTag(who)} tereliminasi! ${reason} dan nyawa habis.`, mentions: [who] }, { quoted: m })
        room.player = room.player.filter(v => v !== who)
        delete room.lives[who]
        if (room.player.length <= 1) return skWin(sock, m, room)
        room.curr = room.player[idx] || room.player[0]
    } else {
        await sock.sendMessage(room.id, { text: `❌ ${reason}! Nyawa ${gxTag(who)} sisa ${room.lives[who]}.`, mentions: [who] }, { quoted: m })
        room.curr = room.player[(idx + 1) % room.player.length]
    }
    return false
}

async function skWin(sock, m, room) {
    clearTimeout(room.waktu)
    delete S.skata[room.id]
    if (room.player[0]) await sock.sendMessage(room.id, { text: `🏆 ${gxTag(room.player[0])} memenangkan permainan!`, mentions: room.player }, { quoted: m })
    return true
}

async function skTimeout(sock, m, room) {
    if (S.skata[room.id] !== room || room.status !== 'play') return
    const who = room.curr
    if (await skLoseLife(sock, m, room, who, '⏱️ Waktu habis')) return
    skTurn(sock, m, room).catch(() => null)
}

export async function runSambungKata(m, ctx) {
    const { sock, jid } = ctx
    const p = gamePrefix(ctx)
    const me = await toPN(sock, m.sender)
    const text = String(ctx.text || '').trim().toLowerCase()
    const list = (room) => room.player.map((v, i) => `╟ ${i + 1}. ${gxTag(v)}`).join('\n')
    const how = `Ketik:\n*${p}sambungkata* → join\n*${p}sambungkata start* → mulai`
    let room = S.skata[jid]

    if (!room) {
        room = S.skata[jid] = { id: jid, player: [me], status: 'wait', curr: '', kata: '', waktu: null, usedWords: [], lives: {} }
        return gxSay(sock, m, `${SK_TITLE}\n\n${SK_RULES}\n\n╔═〘 Daftar Player 〙\n${list(room)}\n╚════\n\n${how}`, room.player)
    }
    if (room.status !== 'wait') return ctx.reply('Permainan sedang berjalan.')

    if (text === 'start') {
        if (!room.player.includes(me)) return ctx.reply('Kamu belum join dalam permainan ini.')
        if (room.player.length < 2) return ctx.reply('Permainan membutuhkan minimal 2 player.')
        room.status = 'play'
        room.curr = room.player[0]
        room.kata = gamePick(SK_STARTERS)
        room.usedWords = [room.kata]
        room.player.forEach(v => { room.lives[v] = 3 })
        return skTurn(sock, m, room)
    }
    if (room.player.includes(me)) return ctx.reply('Kamu sudah join.')
    room.player.push(me)
    return gxSay(sock, m, `╔═〘 Daftar Player 〙\n${list(room)}\n╚════\n\n${how}`, room.player)
}

async function sambungKataAnswer(m, ctx) {
    const { sock, jid } = ctx
    const room = S.skata[jid]
    const jawab = textOf(m, ctx).toLowerCase()
    if (!room || room.status !== 'play' || !jawab || /\s/.test(jawab)) return false
    const me = await toPN(sock, m.sender)
    if (me !== room.curr) return false
    if (!jawab.startsWith(skAkhir(room.kata).toLowerCase())) return false

    clearTimeout(room.waktu)
    if (room.usedWords.includes(jawab)) {
        if (!(await skLoseLife(sock, m, room, me, `Kata *"${jawab}"* sudah dipakai`))) await skTurn(sock, m, room)
        return true
    }
    let valid
    if (skInvalid.has(jawab)) valid = false
    else if (skValid.has(jawab)) valid = true
    else { valid = await skCekKbbi(jawab); (valid ? skValid : skInvalid).add(jawab) }

    if (!valid) {
        if (!(await skLoseLife(sock, m, room, me, `Kata *"${jawab}"* tidak ada di KBBI`))) await skTurn(sock, m, room)
        return true
    }
    room.usedWords.push(jawab)
    room.curr = room.player[(room.player.indexOf(me) + 1) % room.player.length]
    room.kata = jawab
    await skTurn(sock, m, room)
    return true
}

async function sambungKataGiveUp(m, ctx) {
    const { sock, jid } = ctx
    const room = S.skata[jid]
    if (!room) return false
    if (room.status === 'wait') { delete S.skata[jid]; await ctx.reply('Sesi Sambung Kata dibatalkan.'); return true }
    const me = await toPN(sock, m.sender)
    if (me !== room.curr) return false
    clearTimeout(room.waktu)
    const idx = room.player.indexOf(me)
    room.player = room.player.filter(v => v !== me)
    delete room.lives[me]
    await sock.sendMessage(jid, { text: `${gxTag(me)} menyerah!`, mentions: [me] }, { quoted: m })
    if (room.player.length <= 1) { await skWin(sock, m, room); return true }
    room.curr = room.player[idx] || room.player[0]
    await skTurn(sock, m, room)
    return true
}

const SUIT_TIMEOUT = 60000
const SUIT_WIN = 500
const SUIT_LOSE = 100
const SUIT_ACCEPT = /^(acc(ept)?|terima|gas|oke?|tolak|gamau|nanti|ga(k.)?bisa)/i
const SUIT_REJECT = /^(tolak|gamau|nanti|ga(k.)?bisa)/i

export async function runSuitPvp(m, ctx) {
    const { sock, jid } = ctx
    const me = await toPN(sock, m.sender)
    const target = m.mentionedJid?.[0] || m.quoted?.sender
    if (!target) return ctx.reply(`_Siapa yang ingin kamu tantang?_\nTag orangnya. Contoh:\n\n${gamePrefix(ctx)}suitpvp @user`)
    const who = await toPN(sock, target)
    if (who === me) return ctx.reply('Kamu tidak bisa menantang diri sendiri.')
    const rooms = Object.values(S.suit)
    if (rooms.some(r => [r.p, r.p2].includes(me))) return ctx.reply('Selesaikan suit sebelumnya terlebih dahulu.')
    if (rooms.some(r => [r.p, r.p2].includes(who))) return ctx.reply('Orang yang kamu tantang sedang bermain suit bersama orang lain :(')

    const id = 'suit_' + Date.now()
    const room = S.suit[id] = { id, group: jid, p: me, p2: who, status: 'wait' }
    room.waktu = setTimeout(() => {
        if (S.suit[id]) sock.sendMessage(jid, { text: '_Waktu suit habis_' }, { quoted: m }).catch(() => null)
        delete S.suit[id]
    }, SUIT_TIMEOUT)
    await gxSay(sock, m, `_*SUIT PvP*_\n\n${gxTag(me)} menantang ${gxTag(who)} untuk bermain suit.\n\nSilakan ${gxTag(who)}.\n\nKetik "terima/ok/gas" untuk memulai suit\nKetik "tolak/gabisa/nanti" untuk menolak.`, [me, who])
}

const suitWin = (a, b) => (a === 'batu' && b === 'gunting') || (a === 'gunting' && b === 'kertas') || (a === 'kertas' && b === 'batu')

async function suitAnswer(m, ctx) {
    const { sock } = ctx
    const rooms = Object.values(S.suit)
    if (!rooms.length) return false
    const me = await toPN(sock, m.sender)
    const room = rooms.find(r => [r.p, r.p2].includes(me))
    if (!room) return false
    const text = textOf(m, ctx)

    if (room.status === 'wait') {
        if (me !== room.p2 || !m.isGroup || m.chat !== room.group || !SUIT_ACCEPT.test(text)) return false
        if (SUIT_REJECT.test(text)) {
            delete S.suit[room.id]; clearTimeout(room.waktu)
            await sock.sendMessage(m.chat, { text: `${gxTag(room.p2)} menolak suit, suit dibatalkan`, mentions: [room.p2] }, { quoted: m })
            return true
        }
        room.status = 'play'
        clearTimeout(room.waktu)
        const botNum = String(sock.user?.id || '').split('@')[0].split(':')[0]
        await sock.sendMessage(m.chat, { text: `Suit telah dikirimkan ke chat\n${gxTag(room.p)} dan\n${gxTag(room.p2)}\n\nSilakan pilih suit di chat pribadi masing-masing\nklik wa.me/${botNum}`, mentions: [room.p, room.p2] }, { quoted: m })
        const ask = `[S U I T  P V P]\nMenang: +${SUIT_WIN} XP\nKalah: -${SUIT_LOSE} XP\n\nSilakan pilih *batu / gunting / kertas*`
        await sock.sendMessage(room.p, { text: ask }).catch(() => null)
        await sleep(1500)
        await sock.sendMessage(room.p2, { text: ask }).catch(() => null)
        room.waktuPilih = setTimeout(async () => {
            if (S.suit[room.id] !== room) return
            delete S.suit[room.id]
            if (!room.pilih && !room.pilih2) return sock.sendMessage(room.group, { text: 'Kedua pemain tidak niat main,\nSuit dibatalkan' }).catch(() => null)
            const win = room.pilih ? room.p : room.p2, lose = room.pilih ? room.p2 : room.p
            await sock.sendMessage(room.group, { text: `${gxTag(lose)} tidak memilih suit, game berakhir`, mentions: [lose] }).catch(() => null)
            await gameGrant(sock, m, { exp: SUIT_WIN }, win).catch(() => null)
        }, SUIT_TIMEOUT)
        return true
    }

    if (m.isGroup) return false
    const pick = /^(gunting|batu|kertas)/i.exec(text)?.[0]?.toLowerCase()
    if (!pick) return false
    const mine = me === room.p ? 'pilih' : 'pilih2'
    const other = me === room.p ? 'pilih2' : 'pilih'
    if (room[mine]) return false
    room[mine] = pick
    await gxSay(sock, m, `Kamu telah memilih ${pick}${room[other] ? '' : '\n\nMenunggu lawan memilih'}`)
    if (!room[other]) await sock.sendMessage(me === room.p ? room.p2 : room.p, { text: '_Lawan sudah memilih_\nSekarang giliran kamu' }).catch(() => null)
    if (!(room.pilih && room.pilih2)) return true

    clearTimeout(room.waktuPilih)
    delete S.suit[room.id]
    const tie = room.pilih === room.pilih2
    const win = tie ? '' : (suitWin(room.pilih, room.pilih2) ? room.p : room.p2)
    const lose = win === room.p ? room.p2 : room.p
    const line = (who, c) => `${gxTag(who)} (${c}) ${tie ? '' : who === win ? `Menang\n+${SUIT_WIN} XP` : `Kalah\n-${SUIT_LOSE} XP`}`
    await sock.sendMessage(room.group, { text: `_*Hasil Suit*_${tie ? '\nSERI' : ''}\n\n${line(room.p, room.pilih)}\n${line(room.p2, room.pilih2)}`.trim(), mentions: [room.p, room.p2] })
    if (!tie) {
        await gameGrant(sock, m, { exp: SUIT_WIN }, win).catch(() => null)
        const lu = await gameUserByJid(sock, lose)
        lu.exp = Math.max(0, (Number(lu.exp) || 0) - SUIT_LOSE)
        const wu = await gameUserByJid(sock, win)
        wu.win = (Number(wu.win) || 0) + 1
        persist()
    }
    return true
}

export async function runDadu(m, ctx) {
    const { sock, jid } = ctx
    const n = gameRand(1, 6)
    try {
        await sendImageAsSticker(sock, jid, `https://www.random.org/dice/dice${n}.png`, m)
    } catch {
        await ctx.reply(`🎲 Hasil dadu: *${n}*`)
    }
}

const TTT_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
const TTT_REWARD = 300

const tttWinner = (b) => { for (const [x, y, z] of TTT_LINES) if (b[x] && b[x] === b[y] && b[y] === b[z]) return b[x]; return null }
function tttBoard(b) {
    const cell = (i) => b[i] === 'X' ? '❌' : b[i] === 'O' ? '⭕' : BOMB_NUM[i]
    return [0, 3, 6].map(r => `${cell(r)}${cell(r + 1)}${cell(r + 2)}`).join('\n')
}
function tttBot(b) {
    const find = (s) => { for (const l of TTT_LINES) { const v = l.map(i => b[i]); if (v.filter(c => c === s).length === 2 && v.includes(null)) return l[v.indexOf(null)] } return -1 }
    let i = find('O'); if (i < 0) i = find('X')
    if (i >= 0) return i
    if (!b[4]) return 4
    const free = b.map((v, k) => v ? -1 : k).filter(k => k >= 0)
    return gamePick(free)
}

export async function runTicTacToe(m, ctx) {
    const { sock, jid } = ctx
    const arg = String(ctx.text || '').trim().toLowerCase()
    const cur = S.ttt[jid]
    if (arg === 'stop' || arg === 'end') {
        if (!cur) return ctx.reply('Tidak ada permainan Tic Tac Toe di chat ini.')
        delete S.ttt[jid]
        return ctx.reply('Permainan Tic Tac Toe dihentikan.')
    }
    if (cur) return ctx.reply(`Masih ada permainan Tic Tac Toe di chat ini.\nKetik *${gamePrefix(ctx)}tictactoe stop* untuk menghentikan.`)

    const me = await toPN(sock, m.sender)
    const target = m.mentionedJid?.[0] || m.quoted?.sender
    const opp = target ? await toPN(sock, target) : 'bot'
    if (opp === me) return ctx.reply('Kamu tidak bisa melawan diri sendiri.')
    S.ttt[jid] = { board: Array(9).fill(null), X: me, O: opp, turn: 'X', last: Date.now() }
    const who = opp === 'bot' ? 'Bot' : gxTag(opp)
    return gxSay(sock, m, `⭕❌ *TIC TAC TOE*\n\n${gxTag(me)} (❌) vs ${who} (⭕)\n\n${tttBoard(S.ttt[jid].board)}\n\nGiliran ${gxTag(me)}. Kirim angka *1-9* untuk memilih kotak.`, opp === 'bot' ? [me] : [me, opp])
}

async function ticTacToeAnswer(m, ctx) {
    const { sock, jid } = ctx
    const g = S.ttt[jid]
    const body = textOf(m, ctx)
    if (!g || !/^[1-9]$/.test(body)) return false
    if (Date.now() - g.last > 30 * 60 * 1000) { delete S.ttt[jid]; return false }
    const me = await toPN(sock, m.sender)
    if (me !== g[g.turn]) return false
    const i = Number(body) - 1
    if (g.board[i]) { await gxSay(sock, m, '🚩 Kotak itu sudah terisi, pilih yang lain.'); return true }
    g.board[i] = g.turn
    g.last = Date.now()

    const finish = async (win) => {
        delete S.ttt[jid]
        let extra = ''
        if (win) {
            const w = g[win]
            if (w !== 'bot') extra = await gameGrant(sock, m, { exp: TTT_REWARD }, w).catch(() => '')
        }
        const res = win ? (g[win] === 'bot' ? '🤖 Bot menang!' : `🏆 ${gxTag(g[win])} menang!`) : '🤝 Permainan seri!'
        await gxSay(sock, m, `⭕❌ *TIC TAC TOE*\n\n${tttBoard(g.board)}\n\n${res}${extra ? `\n${extra}` : ''}`, [g.X, g.O].filter(v => v !== 'bot'))
    }

    let win = tttWinner(g.board)
    if (win) { await finish(win); return true }
    if (g.board.every(Boolean)) { await finish(null); return true }
    g.turn = g.turn === 'X' ? 'O' : 'X'

    if (g[g.turn] === 'bot') {
        g.board[tttBot(g.board)] = 'O'
        win = tttWinner(g.board)
        if (win) { await finish(win); return true }
        if (g.board.every(Boolean)) { await finish(null); return true }
        g.turn = 'X'
    }
    await gxSay(sock, m, `⭕❌ *TIC TAC TOE*\n\n${tttBoard(g.board)}\n\nGiliran ${gxTag(g[g.turn])}.`, [g[g.turn]])
    return true
}

const MINE_SIZE = 6
const MINE_COUNT = 6
const MINE_REWARD = 1000
const MINE_COLS = ['🇦', '🇧', '🇨', '🇩', '🇪', '🇫']

function mineNeighbors(i) {
    const r = Math.floor(i / MINE_SIZE), c = i % MINE_SIZE, out = []
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue
        const nr = r + dr, nc = c + dc
        if (nr >= 0 && nr < MINE_SIZE && nc >= 0 && nc < MINE_SIZE) out.push(nr * MINE_SIZE + nc)
    }
    return out
}

function mineRender(g, reveal = false) {
    const rows = [`⬛${MINE_COLS.join('')}`]
    for (let r = 0; r < MINE_SIZE; r++) {
        let line = BOMB_NUM[r]
        for (let c = 0; c < MINE_SIZE; c++) {
            const i = r * MINE_SIZE + c
            if (g.mines && g.mines.has(i) && (reveal || g.open.has(i))) line += g.hit === i ? '💥' : '💣'
            else if (g.open.has(i)) line += g.count[i] ? BOMB_NUM[g.count[i] - 1] : '🟦'
            else line += '⬜'
        }
        rows.push(line)
    }
    return rows.join('\n')
}

export async function runMinesweeper(m, ctx) {
    const { sock, jid } = ctx
    const arg = String(ctx.text || '').trim().toLowerCase()
    const cur = S.mines[jid]
    if (arg === 'stop' || arg === 'end') {
        if (!cur) return ctx.reply('Tidak ada permainan Minesweeper di chat ini.')
        delete S.mines[jid]
        return ctx.reply(`Permainan dihentikan. Posisi bom:\n\n${mineRender(cur, true)}`)
    }
    if (cur) return ctx.reply(`Masih ada permainan Minesweeper di chat ini.\nKetik *${gamePrefix(ctx)}minesweeper stop* untuk menyerah.`)
    const g = S.mines[jid] = { owner: await toPN(sock, m.sender), open: new Set(), mines: null, count: [], hit: -1, last: Date.now() }
    return gxSay(sock, m, `💣 *MINESWEEPER* ${MINE_SIZE}x${MINE_SIZE} • ${MINE_COUNT} bom\n\n${mineRender(g)}\n\nKetik koordinat untuk membuka kotak, contoh: *B3* (kolom B, baris 3).\nBuka semua kotak aman untuk menang. Klik pertama selalu aman.`)
}

async function minesweeperAnswer(m, ctx) {
    const { sock, jid } = ctx
    const g = S.mines[jid]
    const mt = /^([a-f])([1-6])$/i.exec(textOf(m, ctx))
    if (!g || !mt) return false
    if (Date.now() - g.last > 30 * 60 * 1000) { delete S.mines[jid]; return false }
    if ((await toPN(sock, m.sender)) !== g.owner) return false
    g.last = Date.now()
    const i = (Number(mt[2]) - 1) * MINE_SIZE + (mt[1].toLowerCase().charCodeAt(0) - 97)
    if (g.open.has(i)) { await gxSay(sock, m, '🚩 Kotak itu sudah terbuka.'); return true }

    if (!g.mines) {
        const safe = new Set([i, ...mineNeighbors(i)])
        const pool = Array.from({ length: MINE_SIZE * MINE_SIZE }, (_, k) => k).filter(k => !safe.has(k)).sort(() => Math.random() - 0.5)
        g.mines = new Set(pool.slice(0, MINE_COUNT))
        g.count = Array.from({ length: MINE_SIZE * MINE_SIZE }, (_, k) => mineNeighbors(k).filter(n => g.mines.has(n)).length)
    }
    if (g.mines.has(i)) {
        g.hit = i
        delete S.mines[jid]
        await gxSay(sock, m, `💥 *BOOM!* Kamu menginjak bom.\n\n${mineRender(g, true)}`)
        return true
    }
    const stack = [i]
    while (stack.length) {
        const k = stack.pop()
        if (g.open.has(k) || g.mines.has(k)) continue
        g.open.add(k)
        if (!g.count[k]) stack.push(...mineNeighbors(k))
    }
    if (g.open.size >= MINE_SIZE * MINE_SIZE - MINE_COUNT) {
        delete S.mines[jid]
        const prize = await gameGrant(sock, m, { exp: MINE_REWARD }).catch(() => '')
        await gxSay(sock, m, `🎉 *MENANG!* Semua kotak aman terbuka.\n\n${mineRender(g, true)}${prize ? `\n\n${prize}` : ''}`)
        return true
    }
    await gxSay(sock, m, `💣 *MINESWEEPER*\n\n${mineRender(g)}\n\nKotak aman terbuka: ${g.open.size}/${MINE_SIZE * MINE_SIZE - MINE_COUNT}`)
    return true
}

const SLOT_ICONS = ['', '', '', '', '🔔', '7️⃣']

export async function runSlot(m, ctx) {
    const { sock, jid } = ctx
    const bet = parseInt(String(ctx.text || '').trim().split(/\s+/)[0])
    if (!Number.isFinite(bet) || bet <= 0) return ctx.reply(`Contoh: ${gamePrefix(ctx)}slot 1000\n\n3 simbol sama = x5 (7️⃣ x10)\n2 simbol sama = x2`)
    const user = await gameUser(sock, m)
    if ((Number(user.money) || 0) < bet) return ctx.reply('Uang kamu tidak cukup untuk taruhan ini.')
    user.money -= bet

    const reels = [gamePick(SLOT_ICONS), gamePick(SLOT_ICONS), gamePick(SLOT_ICONS)]
    const uniq = new Set(reels).size
    const mult = uniq === 1 ? (reels[0] === '7️⃣' ? 10 : 5) : uniq === 2 ? 2 : 0
    const prize = bet * mult
    user.money += prize
    persist()

    const first = await sock.sendMessage(jid, { text: '🎰 *SLOT*\n\n[ 🎰 | 🎰 | 🎰 ]\n\nMemutar...' }, { quoted: m })
    await sleep(1200)
    const text = `🎰 *SLOT*\n\n[ ${reels.join(' | ')} ]\n\n` +
        (mult ? `🎉 Menang x${mult}! +${(prize - bet).toLocaleString('id-ID')} Money` : `😢 Kalah! -${bet.toLocaleString('id-ID')} Money`) +
        `\n💰 Money: ${Math.floor(user.money).toLocaleString('id-ID')}`
    await sock.sendMessage(jid, { text, edit: first.key }).catch(() => gxSay(sock, m, text))
}

export const DEFAULT_FREE_COMMANDS = ['daftar', 'xp-register', 'unreg', 'xp-unregister', 'unregister']

export const rpgNames = new Map()

const answerers = [akinatorAnswer, bombAnswer, family100Answer, sambungKataAnswer, suitAnswer, ticTacToeAnswer, minesweeperAnswer]

async function answer(m, ctx) {
    for (const fn of answerers) {
        try { if (await fn(m, ctx)) return true } catch (e) { console.error('[GAME]', fn.name, e?.message || e) }
    }
    return false
}

async function hint(m, ctx) {
    return family100Hint(m, ctx)
}

async function giveUp(m, ctx) {
    const { jid } = ctx
    const reveal = async (text) => { await ctx.reply(text); return true }

    const bomb = S.bomb[jid]
    if (bomb) {
        clearTimeout(bomb.timer); delete S.bomb[jid]
        const b = bomb.board.find(v => v.emot === '💥')
        return reveal(`🏳️ Menyerah ya?\nBom berada di kotak nomor ${b.number}.`)
    }
    const f = S.family100[jid]
    if (f) {
        clearTimeout(f.timer); delete S.family100[jid]
        return reveal(`🏳️ Menyerah ya?\n\n📖 *Jawaban Family100:*\n\n${f.jawaban.map((v, i) => `${i + 1}. ${v}`).join('\n')}`)
    }
    const h = S.hangman[jid]
    if (h) { delete S.hangman[jid]; return reveal(`🏳️ Menyerah ya?\nJawabannya: *${h.quest.word}*`) }
    if (await sambungKataGiveUp(m, ctx)) return true
    if (S.mines[jid]) {
        const g = S.mines[jid]; delete S.mines[jid]
        return reveal(`🏳️ Menyerah ya?\n\n${mineRender(g, true)}`)
    }
    if (S.ttt[jid]) { delete S.ttt[jid]; return reveal('🏳️ Permainan Tic Tac Toe dihentikan.') }
    return false
}

const _gameExtra = { runAkinator, runGachaPet, runBomb, runBonanza, runFamily100, runHangman, runSambungKata, runSuitPvp, runDadu, runTicTacToe, runMinesweeper, runSlot, answer, hint, giveUp }



export async function runGameHint(m, ctx) {
    if (await _gameExtra.hint(m, ctx)) return
    return _game.runGameHint(m, ctx)
}

export async function runGameGiveUp(m, ctx) {
    if (await _gameExtra.giveUp(m, ctx)) return
    return _game.runGameGiveUp(m, ctx)
}

export async function runGameAnswer(m, ctx) {
    if (await _gameExtra.answer(m, ctx)) return true
    return _game.runGameAnswer(m, ctx)
}
