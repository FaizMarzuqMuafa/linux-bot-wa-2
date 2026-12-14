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

import path from 'path'
import fs from 'fs'
import axios from 'axios'
import { __dirname, primaryPrefix, wajibDaftarOn } from './plugin-loader.js'
import { ensureUser, persist, promptRegister, toPN } from './media-tools-user.js'


export async function gameUser(sock, m) {
    return ensureUser({ sender: await toPN(sock, m.sender), pushName: m.pushName })
}

export async function gameUserByJid(sock, jid) {
    const sender = await toPN(sock, jid)
    return ensureUser({ sender, pushName: String(sender).split('@')[0] })
}

export const gamePrefix = (ctx) => ctx?.prefix || primaryPrefix()

export async function gameSpendLimit(m, ctx, cost = 1) {
    if (global.features?.useLimit === false || ctx.isPremium || ctx.isOwner) return true
    const user = await gameUser(ctx.sock, m)
    if (user.limit < cost) {
        await ctx.reply(`[❗] Limit kamu habis, beli lewat *${gamePrefix(ctx)}buy limit*`)
        return false
    }
    user.limit -= cost
    persist()
    return true
}

export async function gameRefundLimit(m, ctx, cost = 1) {
    if (global.features?.useLimit === false || ctx.isPremium || ctx.isOwner) return
    const user = await gameUser(ctx.sock, m)
    user.limit += cost
    persist()
}

export async function gameNeedRegister(m, ctx) {
    const user = await gameUser(ctx.sock, m)
    if (!wajibDaftarOn() || user.registered) return true
    await promptRegister(ctx.sock, m, ctx, gamePrefix(ctx))
    return false
}

export async function gameGrant(sock, m, reward = {}, jid = null) {
    const user = jid ? await gameUserByJid(sock, jid) : await gameUser(sock, m)
    const val = (v) => Array.isArray(v) ? Math.floor(Math.random() * (v[1] - v[0] + 1)) + v[0] : (Number(v) || 0)
    const parts = []
    const limit = val(reward.limit), exp = val(reward.exp), money = val(reward.money)
    if (limit) { user.limit = (Number(user.limit) || 0) + limit; parts.push(`+${limit} Limit`) }
    if (exp) { user.exp = (Number(user.exp) || 0) + exp; parts.push(`+${exp.toLocaleString('id-ID')} XP`) }
    if (money) { user.money = (Number(user.money) || 0) + money; parts.push(`+${money.toLocaleString('id-ID')} Money`) }
    persist()
    return parts.length ? `🎁 Hadiah: ${parts.join(' • ')}` : ''
}

export const gamePick = (list) => list[Math.floor(Math.random() * list.length)]
export const gameRand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a

const gameJsonCache = new Map()
function gameLocalJson(name) {
    if (!gameJsonCache.has(name)) {
        const file = path.join(__dirname, '../../plugins/game/data', `${name}.json`)
        gameJsonCache.set(name, JSON.parse(fs.readFileSync(file, 'utf-8')))
    }
    return gameJsonCache.get(name)
}

const gameRemoteCache = new Map()
export async function gameRemoteJson(url) {
    const hit = gameRemoteCache.get(url)
    if (hit && Date.now() - hit.at < 3_600_000) return hit.data
    const { data } = await axios.get(url, { timeout: 30000, headers: { 'User-Agent': 'Mozilla/5.0' } })
    gameRemoteCache.set(url, { at: Date.now(), data })
    return data
}

export const _game = (() => {

const GAME_API = 'https://apiii-xrina.vercel.app/game'
const GAME_TIMEOUT_MS = 60 * 1000

if (!global.gameSessions) global.gameSessions = new Map()
const sessions = global.gameSessions

const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')

function lev(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i])
    for (let j = 1; j <= b.length; j++) dp[0][j] = j
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
            )
        }
    }
    return dp[a.length][b.length]
}

const similarity = (a, b) => {
    const max = Math.max(a.length, b.length)
    return max ? 1 - lev(a, b) / max : 1
}

function looseMatch(guess, answer) {
    if (!guess || !answer) return false
    if (guess === answer) return true
    if (answer.length >= 3 && guess.includes(answer)) return true
    if (guess.length >= 3 && guess.length >= answer.length * 0.6 && answer.includes(guess)) return true
    return false
}

const normWords = (s) => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim()

function wordsMatch(input, answer) {
    const a = normWords(input), b = normWords(answer)
    if (!a || !b) return false
    if (a === b) return true
    const words = b.split(' ')
    return a.split(' ').every(w => words.includes(w))
}

const BOCHIL = 'https://raw.githubusercontent.com/BochilTeam/database/master/games'
const gameBochil = async (file, ok) => {
    const list = await gameRemoteJson(`${BOCHIL}/${file}.json`)
    const d = gamePick((Array.isArray(list) ? list : []).filter(ok))
    if (!d) throw new Error(`data ${file} kosong`)
    return d
}

const maskAnswer = (ans) => [...String(ans)].map((c, i) => c === ' ' ? ' ' : (i === 0 || Math.random() < 0.35 ? c : '_')).join(' ')

const kaguyaTebak = (kategori, title, emoji) => ({
    title, emoji, match: 'loose', reward: { limit: [1, 10] },
    load: async () => {
        const d = gamePick(gameLocalJson('tebakkaguya').filter(v => String(v.kategori).toLowerCase() === kategori))
        if (!d) throw new Error(`soal ${kategori} kosong`)
        const ans = [].concat(d.jawaban).map(String)
        return { question: `${d.soal}\n\n💡 Petunjuk: ${d.petunjuk || '-'}`, answer: ans[0], alt: ans.slice(1) }
    }
})

const GAMES = {
    asahotak: {
        title: 'Asah Otak', emoji: '🧠',
        load: async () => {
            const d = await gameBochil('asahotak', v => v?.soal && v?.jawaban)
            return { question: d.soal, answer: d.jawaban }
        }
    },
    caklontong: {
        title: 'Cak Lontong', emoji: '😹',
        load: async () => {
            const d = await gameBochil('caklontong', v => v?.soal && v?.jawaban)
            return { question: d.soal, answer: d.jawaban, extra: d.deskripsi }
        }
    },
    kataacak: {
        title: 'Kata Acak', emoji: '🔀',
        load: async () => {
            const d = await gameBochil('susunkata', v => /^[a-z]{4,}$/i.test(String(v?.jawaban || '')))
            const word = String(d.jawaban).toLowerCase()
            let mix = word
            for (let i = 0; i < 10 && mix === word; i++) mix = [...word].sort(() => Math.random() - 0.5).join('')
            return { question: `Susun huruf ini jadi kata:\n*${mix.toUpperCase()}*`, answer: word }
        }
    },
    susunkata: {
        title: 'Susun Kata', emoji: '🔤',
        load: async () => {
            const d = await gameBochil('susunkata', v => v?.soal && v?.jawaban)
            return { question: `Susun huruf ini jadi kata:\n*${d.soal}*\nTipe: ${d.tipe || '-'}`, answer: d.jawaban }
        }
    },
    tebakbendera: {
        title: 'Tebak Bendera', emoji: '🚩',
        load: async () => {
            const d = await gameBochil('tebakbendera', v => v?.img && v?.name)
            return { question: 'Bendera negara apakah ini?', image: d.img, answer: d.name }
        }
    },
    tebakbuah: {
        title: 'Tebak Buah', emoji: '🍉',
        build: (d) => ({ question: d.soal, answer: d.jawaban })
    },
    tebakepep: {
        title: 'Tebak Karakter FF', emoji: '🔥',
        build: (d) => ({
            question: `Siapa karakter ini?${d.deskripsi ? `\nPetunjuk: ${d.deskripsi}` : ''}`,
            image: d.img || d.fullimg,
            answer: d.jawaban
        })
    },
    tebakgambar: {
        title: 'Tebak Gambar', emoji: '🖼️',
        load: async () => {
            const d = await gameBochil('tebakgambar', v => v?.img && v?.jawaban)
            return { question: 'Tebak maksud gambar ini!', image: d.img, answer: d.jawaban, extra: d.deskripsi }
        }
    },
    tebakhewan: {
        title: 'Tebak Hewan', emoji: '🐾',
        build: (d) => ({ question: d.soal, answer: d.jawaban })
    },
    tebakkalimat: {
        title: 'Tebak Kalimat', emoji: '📝',
        load: async () => {
            const d = await gameBochil('tebakkalimat', v => v?.soal && v?.jawaban)
            return { question: `Lengkapi kalimat:\n*${d.soal}*`, answer: d.jawaban }
        }
    },
    tebakkata: {
        title: 'Tebak Kata', emoji: '💬',
        load: async () => {
            const list = await gameRemoteJson('https://raw.githubusercontent.com/BochilTeam/database/master/games/tebakkata.json')
            const d = gamePick(list.filter(v => v?.soal && v?.jawaban))
            if (!d) throw new Error('data tebak kata kosong')
            return { question: `Petunjuk: *${d.soal}*`, answer: d.jawaban }
        }
    },
    tebakkimia: {
        title: 'Tebak Kimia', emoji: '⚗️',
        load: async () => {
            const d = await gameBochil('tebakkimia', v => v?.unsur && v?.lambang)
            return { question: `Apa lambang unsur *${d.unsur}*?`, answer: d.lambang }
        }
    },
    tebaktebakan: {
        title: 'Tebak-tebakan', emoji: '🤣',
        load: async () => {
            const d = await gameBochil('tebaktebakan', v => v?.soal && v?.jawaban)
            return { question: d.soal, answer: d.jawaban }
        }
    },

    siapakahaku: {
        title: 'Siapakah Aku', emoji: '🕵️', match: 'words', reward: { limit: [1, 10] },
        load: async () => { const d = gamePick(gameLocalJson('siapakahaku')); return { question: d.soal, answer: d.jawaban } }
    },
    tebakanml: {
        title: 'Tebakan ML', emoji: '🎮', match: 'loose', reward: { limit: [1, 10] },
        load: async () => { const d = gamePick(gameLocalJson('tebakanml')); return { question: d.soal, answer: d.jawaban } }
    },
    tebakbenda: {
        title: 'Tebak Benda', emoji: '📦', match: 'sim', simWin: 0.9, simNear: 0.72, autoHint: 30000,
        reward: { exp: 1500, limit: 2 },
        load: async () => {
            const d = gamePick(gameLocalJson('tebakbenda'))
            const list = [].concat(d.answer ?? d.jawaban).map(String)
            return { question: d.question || d.soal, answer: list[0], alt: list.slice(1) }
        }
    },
    tebakgame: {
        title: 'Tebak Game', emoji: '🕹️', match: 'loose', reward: { limit: [1, 10] },
        load: async () => { const d = gamePick(gameLocalJson('tebakgame')); return { question: 'Tebak nama game dari gambar ini!', image: d.img, answer: d.jawaban } }
    },
    tebakheroml: {
        title: 'Tebak Hero ML', emoji: '⚔️', match: 'loose', reward: { limit: [1, 10] },
        load: async () => {
            const { data } = await axios.get('https://api.deline.web.id/game/tebakheroml', { timeout: 20000 })
            const r = data?.result
            if (!r?.jawaban || !r?.img) throw new Error('data hero tidak valid')
            return { question: `Lihat gambar berikut dan tebak heronya!${r.deskripsi ? `\nClue: ${r.deskripsi}` : ''}`, image: r.img, answer: r.jawaban }
        }
    },
    tebakjkt: {
        title: 'Tebak Member JKT48', emoji: '🎀', match: 'loose', reward: { limit: [1, 10] },
        load: async () => {
            const list = await gameRemoteJson('https://raw.githubusercontent.com/siputzx/tebak-jkt/main/tebak.json')
            const d = gamePick(list.filter(v => v.gambar && v.jawaban))
            if (!d) throw new Error('data JKT kosong')
            return { question: 'Siapakah member pada gambar ini?', image: d.gambar, answer: d.jawaban }
        }
    },
    tebaklagu: {
        title: 'Tebak Lagu', emoji: '🎵', match: 'sim', simWin: 0.72, simNear: 2, needRegister: true,
        reward: { limit: [1, 10] },
        load: async () => {
            const d = gamePick(gameLocalJson('tebaklagu'))
            return { question: 'Tebak judul lagu dari audio ini.', audio: d.lagu, audioMime: 'audio/mp4', answer: d.judul, extra: `Artis: ${d.artis}` }
        }
    },
    tebaklirik: {
        title: 'Tebak Lirik', emoji: '🎤', match: 'loose', reward: { limit: [1, 10] },
        load: async () => { const d = gamePick(gameLocalJson('tebaklirik')); return { question: d.soal, answer: d.jawaban } }
    },
    tebaklogo: {
        title: 'Tebak Logo', emoji: '🏷️', match: 'loose', reward: { limit: [1, 10] },
        load: async () => {
            const d = gamePick(gameLocalJson('tebaklogo'))
            return { question: `Tebak logo berikut${d.deskripsi ? `\nPetunjuk: ${d.deskripsi}` : ''}`, image: d.img, answer: d.jawaban }
        }
    },
    tebaksurah: {
        title: 'Tebak Surah', emoji: '📖', reward: { limit: [1, 10] },
        load: async () => {
            const rand = Math.floor(Math.random() * 6236) + 1
            const { data } = await axios.get(`https://api.alquran.cloud/v1/ayah/${rand}/ar.alafasy`, { timeout: 30000 })
            const ayah = data?.data
            const name = ayah?.surah?.englishName
            if (!ayah?.text || !name) throw new Error('data ayat tidak valid')
            const clean = name.toLowerCase().replace(/[^a-z ]/g, '')
            return {
                question: `Ayat:\n"${ayah.text}"\n\nIni dari surah apa?`,
                audio: ayah.audio, audioMime: 'audio/mpeg',
                answer: name, alt: [clean, clean.replace(/^al /, ''), clean.replace(/ /g, '')]
            }
        }
    },
    tebakwarna: {
        title: 'Tes Buta Warna', emoji: '🎨', reward: { limit: [1, 10] },
        load: async () => {
            const list = (await gameRemoteJson('https://raw.githubusercontent.com/siputzx/databasee/main/games/butawarna.json'))
                .filter(v => v.correct && v.image && String(v.image).startsWith('http'))
            const d = gamePick(list)
            if (!d) throw new Error('data warna kosong')
            return { question: 'Kamu melihat angka berapa pada gambar ini?', image: d.image, answer: String(d.correct) }
        }
    },
    tebakfilm: kaguyaTebak('film', 'Tebak Film', '🎬'),
    tebakanime: kaguyaTebak('anime', 'Tebak Anime', '🍥'),
    tebakkota: kaguyaTebak('kota', 'Tebak Kota', '🏙️'),
    tebaknegara: kaguyaTebak('negara', 'Tebak Negara', '🌏'),
    tebakmakanan: kaguyaTebak('makanan', 'Tebak Makanan', '🍜'),
    tebakprofesi: kaguyaTebak('profesi', 'Tebak Profesi', '👷'),
    tekateki: {
        title: 'Teka-Teki', emoji: '🧩', match: 'loose', reward: { limit: [1, 10] },
        load: async () => {
            const list = await gameRemoteJson('https://raw.githubusercontent.com/BochilTeam/database/master/games/tekateki.json')
            const d = gamePick(list.filter(v => v.soal && v.jawaban))
            if (!d) throw new Error('data teka-teki kosong')
            return { question: d.soal, answer: d.jawaban }
        }
    }
}

const GAME_NAMES = Object.keys(GAMES)

async function fetchQuestion(name) {
    const game = GAMES[name]
    let q
    if (game.load) {
        q = await game.load()
    } else {
        const { data } = await axios.get(`${GAME_API}/${name}`, { timeout: 20000, headers: { 'User-Agent': 'Mozilla/5.0' } })
        if (!data || data.status === false || !data.data) throw new Error('API tidak mengembalikan soal')
        q = game.build(data.data)
    }
    if (!q.answer) throw new Error('Soal tidak punya jawaban')
    return q
}

function endSession(key) {
    const s = sessions.get(key)
    if (s?.timer) clearTimeout(s.timer)
    if (s?.hintTimer) clearTimeout(s.hintTimer)
    sessions.delete(key)
}

function revealText(s) {
    return `*${s.q.answer}*` + (s.q.extra ? `\n_${s.q.extra}_` : '')
}

function rewardInfo(r) {
    const one = (v) => Array.isArray(v) ? `${v[0]}-${v[1]}` : v
    const parts = []
    if (r.exp) parts.push(`${one(r.exp)} XP`)
    if (r.limit) parts.push(`${one(r.limit)} Limit`)
    if (r.money) parts.push(`${one(r.money)} Money`)
    return parts.join(' + ')
}

const gameReact = (sock, m, emoji) => sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } }).catch(() => null)

async function runGame(name, m, ctx) {
    const { sock, jid = m.chat, reply, prefix } = ctx
    const game = GAMES[name]
    if (!game) return reply(`Fitur game "${name}" tidak ditemukan.`)
    const p = prefix ?? primaryPrefix()

    if (sessions.has(jid)) {
        const cur = sessions.get(jid)
        return reply(`Masih ada game *${GAMES[cur.name].title}* yang belum selesai di chat ini.\nJawab dulu, atau ketik *${p}nyerah* untuk menyerah.`)
    }
    if (game.needRegister && !(await gameNeedRegister(m, ctx))) return

    await gameReact(sock, m, '⏳')
    let q
    try {
        q = await fetchQuestion(name)
    } catch (e) {
        console.error(`[GAME:${name}]`, e?.message || e)
        await gameReact(sock, m, '❌')
        return reply(`Gagal mengambil soal ${game.title}: ${e?.message || e}\nCoba lagi sebentar lagi ya.`)
    }

    if (q.audio) {
        try {
            await sock.sendMessage(jid, { audio: { url: q.audio }, mimetype: q.audioMime || 'audio/mp4' }, { quoted: m })
        } catch (e) {
            console.error(`[GAME:${name}] gagal kirim audio:`, e?.message || e)
            await gameReact(sock, m, '❌')
            return reply('Gagal mengirim audio soal. Coba lagi sebentar lagi ya.')
        }
    }

    const caption =
        `${game.emoji} *${game.title.toUpperCase()}*\n\n${q.question}\n\n` +
        `⏱️ Waktu: ${GAME_TIMEOUT_MS / 1000} detik\n` +
        (game.reward ? `🎁 Hadiah: ${rewardInfo(game.reward)}\n` : '') +
        `💡 Ketik *${p}hint* untuk bantuan • *${p}nyerah* untuk menyerah`

    try {
        if (q.image) await sock.sendMessage(jid, { image: { url: q.image }, caption }, { quoted: m })
        else await sock.sendMessage(jid, { text: caption }, { quoted: m })
    } catch (e) {
        console.error(`[GAME:${name}] gagal kirim gambar:`, e?.message || e)
        await sock.sendMessage(jid, { text: caption + (q.image ? `\n\nGambar: ${q.image}` : '') }, { quoted: m })
    }

    const session = { name, q, hints: 0, startedAt: Date.now() }
    session.timer = setTimeout(async () => {
        if (sessions.get(jid) !== session) return
        endSession(jid)
        try {
            await sock.sendMessage(jid, { text: `⌛ *Waktu habis!*\nJawabannya: ${revealText(session)}` }, { quoted: m })
        } catch {  }
    }, GAME_TIMEOUT_MS)
    if (game.autoHint) {
        session.hintTimer = setTimeout(async () => {
            if (sessions.get(jid) !== session) return
            try { await sock.sendMessage(jid, { text: `💡 *Hint*\n${maskAnswer(q.answer)}` }, { quoted: m }) } catch {  }
        }, game.autoHint)
    }
    sessions.set(jid, session)
    await gameReact(sock, m, '✅')
}

async function runGameHint(m, ctx) {
    const jid = ctx.jid || m.chat
    const s = sessions.get(jid)
    if (!s) return ctx.reply('Tidak ada game yang sedang berjalan. Mulai dengan salah satu command game tebak-tebakan di menu.')
    s.hints = Math.min(s.hints + 1, 3)
    const ans = String(s.q.answer)
    const letters = [...ans].filter(c => /[a-z0-9]/i.test(c)).length
    const show = Math.max(1, Math.min(Math.ceil(letters * 0.25 * s.hints), letters - 1))
    let shown = 0
    const masked = [...ans].map(c => {
        if (!/[a-z0-9]/i.test(c)) return c
        return shown++ < show ? c : '_'
    }).join(' ')
    return ctx.reply(`💡 *Hint ${s.hints}/3*\n${masked}\n(${letters} huruf)`)
}

async function runGameGiveUp(m, ctx) {
    const jid = ctx.jid || m.chat
    const s = sessions.get(jid)
    if (!s) return ctx.reply('Tidak ada game yang sedang berjalan.')
    endSession(jid)
    return ctx.reply(`🏳️ Menyerah ya?\nJawabannya: ${revealText(s)}`)
}

function judge(game, q, text, guess) {
    const answers = [q.answer, ...(q.alt || [])].map(a => ({ raw: String(a), n: norm(a) })).filter(a => a.n)
    switch (game.match) {
        case 'loose':
            if (answers.some(a => looseMatch(guess, a.n))) return 'win'
            break
        case 'sim': {
            let best = 0
            for (const a of answers) best = Math.max(best, similarity(guess, a.n))
            if (best >= (game.simWin ?? 0.9)) return 'win'
            if (best >= (game.simNear ?? 0.72)) return 'near'
            break
        }
        case 'words':
            if (answers.some(a => wordsMatch(text, a.raw))) return 'win'
            break
        default:
            if (answers.some(a => a.n === guess)) return 'win'
            if (answers[0] && answers[0].n.length >= 5 && lev(guess, answers[0].n) === 1) return 'near'
    }
    return null
}

async function runGameAnswer(m, ctx) {
    const jid = ctx.jid || m.chat
    const text = String(ctx.text || m.text || '').trim()
    const s = sessions.get(jid)
    if (!text || !s) return false

    const guess = norm(text)
    if (!guess && GAMES[s.name].match !== 'words') return false

    const game = GAMES[s.name]
    const verdict = judge(game, s.q, text, guess)

    if (verdict === 'win') {
        endSession(jid)
        const sec = ((Date.now() - s.startedAt) / 1000).toFixed(1)
        const prize = game.reward ? await gameGrant(ctx.sock, m, game.reward).catch(() => '') : ''
        try { const u = await gameUser(ctx.sock, m); u.gameWins = (Number(u.gameWins) || 0) + 1; persist() } catch {  }
        await ctx.sock.sendMessage(jid, {
            text: `🎉 *BENAR!* ${m.pushName || 'Kak'} menjawab dalam ${sec} detik.\nJawaban: ${revealText(s)}` +
                (prize ? `\n${prize}` : '') + `\n\nMau lagi? Ketik *${primaryPrefix()}${s.name}*`
        }, { quoted: m })
        return true
    }
    if (verdict === 'near') {
        await ctx.sock.sendMessage(jid, { text: 'Dikit lagi! Coba cek ejaannya.' }, { quoted: m })
        return true
    }
    return false
}

return { runGame, runGameHint, runGameGiveUp, runGameAnswer, GAME_NAMES }
})()

export const { runGame, GAME_NAMES } = _game
