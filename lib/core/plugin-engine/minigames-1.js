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

import * as cheerio from 'cheerio'
import { jidNumber, sleep } from '../runtime.js'
import axios from 'axios'
import { gameGrant, gameNeedRegister, gamePick, gamePrefix, gameRand, gameRefundLimit, gameSpendLimit, gameUser } from './game-core.js'
import { persist } from './media-tools-user.js'
import { thumbSource, thumbImage } from '../../utils/thumb-source.js'



export const S = (global.gameExtra ||= {})
for (const k of ['akinator', 'bomb', 'bonanza', 'family100', 'hangman', 'skata', 'suit', 'ttt', 'mines']) S[k] ||= {}

export const gxSay = (sock, m, text, mentions) =>
    sock.sendMessage(m.chat, mentions?.length ? { text, mentions } : { text }, { quoted: m })
export const gxTag = (jid) => '@' + String(jid).split('@')[0]
export const textOf = (m, ctx) => String(ctx?.text ?? m.text ?? '').trim()

const AKI_BASE = 'https://id.akinator.com'
const AKI_THEMES = { 1: ['Karakter', 1], 2: ['Hewan', 14], 3: ['Benda', 2] }
const AKI_CHOICES = [['1', 'Ya', 0], ['2', 'Tidak', 1], ['3', 'Tidak tahu', 2], ['4', 'Mungkin', 3], ['5', 'Mungkin tidak', 4]]
const AKI_TTL = 20 * 60 * 1000
let akiGot

async function akiClient() {
    if (!akiGot) {
        try { akiGot = (await import('got-scraping')).gotScraping }
        catch { throw new Error('Modul got-scraping belum terpasang. Jalankan: npm install got-scraping') }
    }
    return akiGot
}

const akiCookie = (jar) => Object.entries(jar || {}).map(([k, v]) => `${k}=${v}`).join('; ')

function akiSave(jar, res) {
    if (!jar || !res?.headers?.['set-cookie']) return
    for (const cookie of res.headers['set-cookie']) {
        const [kv] = cookie.split(';')
        const i = kv.indexOf('=')
        if (i > 0) jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim()
    }
}

async function akiPost(game, urlPath, form) {
    const got = await akiClient()
    const headers = {
        'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'x-requested-with': 'XMLHttpRequest',
        origin: AKI_BASE,
        referer: AKI_BASE + '/game'
    }
    if (Object.keys(game.cookies).length) headers.cookie = akiCookie(game.cookies)
    const res = await got({ url: AKI_BASE + urlPath, method: 'POST', form, headers, throwHttpErrors: false })
    akiSave(game.cookies, res)
    return res
}

function akiJson(body) {
    try { return JSON.parse(body) } catch { throw new Error('Response Akinator bukan JSON.') }
}

async function akiStart(game) {
    const got = await akiClient()
    akiSave(game.cookies, await got({ url: AKI_BASE + '/', throwHttpErrors: false }))
    const res = await akiPost(game, '/game', { sid: String(game.sid), cm: 'false' })
    const body = res.body
    const $ = cheerio.load(body)
    const session = body.match(/session:\s*'([^']+)'/)?.[1] || body.match(/name="session"[^>]*value="([^"]+)"/)?.[1]
    const identifiant = body.match(/localStorage\.setItem\('identifiant',\s*'([^']+)'\)/)?.[1] || body.match(/name="identifiant"[^>]*value="([^"]+)"/)?.[1] || ''
    const question = $('#question-label').text().trim()
    if (!session || !question) throw new Error('Gagal mengambil data dari Akinator.')
    Object.assign(game, {
        session, identifiant, question, num: 1, progression: 0, stepLastProposition: '',
        step: parseInt(body.match(/localStorage\.setItem\('step',\s*'(\d+)'\)/)?.[1] || '1')
    })
}

function akiHandle(game, data) {
    if (data.completion === 'KO') throw new Error('Sesi expired.')
    if (data.completion === 'SOUNDLIKE') return { lost: true }
    if (data.id_proposition) {
        game.step = parseInt(data.step ?? game.step)
        game.stepLastProposition = String(game.step)
        return { guess: { id: data.id_proposition, name: data.name_proposition, description: data.description_proposition, photo: data.photo } }
    }
    if (data.question) game.question = data.question
    if (data.step !== undefined) game.step = parseInt(data.step)
    if (data.progression !== undefined) game.progression = parseFloat(data.progression)
    return {}
}

async function akiAnswer(game, id) {
    const res = await akiPost(game, '/answer', {
        step: String(game.step), progression: String(game.progression), sid: String(game.sid), cm: 'false',
        answer: String(id), step_last_proposition: game.stepLastProposition, session: game.session
    })
    const r = akiHandle(game, akiJson(res.body))
    if (!r.guess && !r.lost) game.num++
    return r
}

async function akiBack(game) {
    const res = await akiPost(game, '/cancel_answer', {
        step: String(game.step), progression: String(game.progression), sid: String(game.sid), cm: 'false', session: game.session
    })
    akiHandle(game, akiJson(res.body))
    game.num = Math.max(1, game.num - 1)
}

async function akiExclude(game) {
    const res = await akiPost(game, '/exclude', {
        step: String(game.step), sid: String(game.sid), cm: 'false', progression: String(game.progression),
        session: game.session, forward_answer: '1'
    })
    const r = akiHandle(game, akiJson(res.body))
    if (!r.guess && !r.lost) game.num++
    return r
}

async function akiConfirm(game, guess) {
    try {
        await akiPost(game, '/choice', {
            sid: String(game.sid), pid: String(guess.id), identifiant: game.identifiant,
            charac_name: guess.name, charac_desc: guess.description, session: game.session, step: String(game.step)
        })
    } catch {  }
}

const akiKey = (m) => `${m.chat}|${jidNumber(m.sender)}`
const akiNew = () => ({ sid: 1, session: '', identifiant: '', step: 1, num: 1, progression: 0, stepLastProposition: '', question: '', theme: '', cookies: {}, state: 'theme', guess: null, last: Date.now() })

const akiThemeText = (p) =>
    `╭─「 🎭 AKINATOR 」\n│\n│ Pilih tema permainan:\n│ 1. Karakter\n│ 2. Hewan\n│ 3. Benda\n│\n│ Balas dengan angka *1*, *2*, atau *3*\n│ Ketik *${p}akinator stop* untuk batal.\n╰──────────────`

function akiQuestionText(game) {
    game.state = 'question'
    return `╭─「 🧠 AKINATOR 」\n│\n│ 🎭 Tema: *${game.theme}*\n│ 📊 Progress: *${Math.round(game.progression)}%*\n│ ❓ Soal ke: *${game.num}*\n│\n│ ${game.question}\n│\n│ 1. Ya\n│ 2. Tidak\n│ 3. Tidak tahu\n│ 4. Mungkin\n│ 5. Mungkin tidak\n│\n│ 0. Kembali ke sebelumnya\n╰──────────────`
}

async function akiSendPhoto(sock, m, photo, text) {
    const images = [thumbSource(photo), thumbImage('utama')].filter(Boolean)
    for (const image of images) {
        try { return await sock.sendMessage(m.chat, { image, caption: text }, { quoted: m }) } catch {  }
    }
    return gxSay(sock, m, text)
}

async function akiResult(sock, m, game, key, result) {
    if (result.lost) {
        delete S.akinator[key]
        return gxSay(sock, m, '😵 Akinator menyerah! Aku tidak bisa menebak jawabanmu.')
    }
    if (result.guess) {
        game.guess = result.guess
        game.state = 'confirm'
        return akiSendPhoto(sock, m, result.guess.photo,
            `╭─「 🎯 TEBAKAN AKINATOR 」\n│\n│ 👤 *${result.guess.name}*\n│ 📝 ${result.guess.description || '-'}\n│\n│ Apakah tebakan ini benar?\n│ Balas dengan *1* (Ya) atau *2* (Tidak)\n╰──────────────`)
    }
    return gxSay(sock, m, akiQuestionText(game))
}

async function akiBegin(sock, m, game, key, theme) {
    game.sid = AKI_THEMES[theme][1]
    game.theme = AKI_THEMES[theme][0]
    await gxSay(sock, m, `⏳ Memulai Akinator...\n🎭 Tema: *${game.theme}*`)
    await akiStart(game)
    game.state = 'question'
    return gxSay(sock, m, akiQuestionText(game))
}

export async function runAkinator(m, ctx) {
    const { sock } = ctx
    const p = gamePrefix(ctx)
    const key = akiKey(m)
    const input = String(ctx.text || '').trim().toLowerCase()
    let game = S.akinator[key]
    if (game && Date.now() - game.last > AKI_TTL) game = S.akinator[key] = null

    if (input === 'stop') {
        if (game) { delete S.akinator[key]; return ctx.reply('✅ Game Akinator dihentikan.') }
        return ctx.reply('ℹ️ Tidak ada game Akinator yang sedang aktif.')
    }
    if (game) return ctx.reply(`⚠️ Selesaikan game kamu yang sedang berjalan, atau ketik *${p}akinator stop* untuk membatalkan.`)
    if (!(await gameSpendLimit(m, ctx, 1))) return

    game = S.akinator[key] = akiNew()
    if (AKI_THEMES[input]) {
        try { return await akiBegin(sock, m, game, key, input) } catch (e) {
            delete S.akinator[key]
            await gameRefundLimit(m, ctx, 1)
            return ctx.reply(`❌ Gagal memulai Akinator:\n${e.message}`)
        }
    }
    return ctx.reply(akiThemeText(p))
}

export async function akinatorAnswer(m, ctx) {
    const { sock } = ctx
    const key = akiKey(m)
    const game = S.akinator[key]
    const input = textOf(m, ctx).toLowerCase()
    if (!game || !input) return false
    if (Date.now() - game.last > AKI_TTL) { delete S.akinator[key]; return false }
    game.last = Date.now()

    if (game.state === 'theme') {
        if (!AKI_THEMES[input]) return false
        try { await akiBegin(sock, m, game, key, input) } catch (e) {
            delete S.akinator[key]
            await gxSay(sock, m, `❌ Gagal memulai Akinator: ${e.message}`)
        }
        return true
    }

    if (game.state === 'question') {
        if (input === '0') {
            if (game.num <= 1) { await gxSay(sock, m, '⚠️ Belum ada soal sebelumnya.'); return true }
            try { await akiBack(game); await gxSay(sock, m, akiQuestionText(game)) } catch (e) { await gxSay(sock, m, `❌ Gagal kembali: ${e.message}`) }
            return true
        }
        const pick = AKI_CHOICES.find(c => c[0] === input)
        if (!pick) return false
        try { await akiResult(sock, m, game, key, await akiAnswer(game, pick[2])) } catch (e) {
            delete S.akinator[key]
            await gxSay(sock, m, `❌ Terjadi kesalahan: ${e.message}`)
        }
        return true
    }

    if (game.state === 'confirm') {
        if (!['1', '2', 'y', 'n', 'ya', 'tidak'].includes(input)) return false
        if (['1', 'y', 'ya'].includes(input)) {
            await akiConfirm(game, game.guess)
            const g = game.guess, total = game.num
            delete S.akinator[key]
            await akiSendPhoto(sock, m, g.photo, `╭─「 🎯 HASIL AKINATOR 」\n│\n│ 👤 *${g.name}*\n│ 📝 ${g.description || '-'}\n│\n│ ❓ Total soal: ${total}\n╰──────────────`)
            return true
        }
        try {
            await gxSay(sock, m, '❌ Bukan itu?\n🧠 Oke, Akinator lanjut mencari tahu...')
            await akiResult(sock, m, game, key, await akiExclude(game))
        } catch (e) {
            delete S.akinator[key]
            await gxSay(sock, m, `❌ Gagal melanjutkan: ${e.message}`)
        }
        return true
    }
    return false
}

const PET_POOL = [
    { type: 'Kucing', rarity: 'Common ⚪', element: 'Beast' },
    { type: 'Kelinci', rarity: 'Common ⚪', element: 'Beast' },
    { type: 'Baby Bebek', rarity: 'Common ⚪', element: 'Water' },
    { type: 'Fox', rarity: 'Rare 🔵', element: 'Beast' },
    { type: 'Baby Beruang', rarity: 'Rare 🔵', element: 'Earth' },
    { type: 'Baby Panda', rarity: 'Rare 🔵', element: 'Earth' },
    { type: 'Baby Naga', rarity: 'Mythic 🟣', element: 'Fire' },
    { type: 'Baby Pegasus', rarity: 'Mythic 🟣', element: 'Wind' },
    { type: 'Baby Unicorn', rarity: 'Mythic 🟣', element: 'Light' },
    { type: 'Baby Rubah Ekor 9 Es', rarity: 'Legendary 🟡', element: 'Legendary Ice' }
]

function rollPet() {
    const r = Math.random() * 100
    if (r <= 2) return PET_POOL[9]
    if (r <= 10) return PET_POOL[gameRand(6, 8)]
    if (r <= 40) return PET_POOL[gameRand(3, 5)]
    return PET_POOL[gameRand(0, 2)]
}

async function petSend(sock, m, pet, text) {
    const image = thumbImage('utama')
    if (!image) return gxSay(sock, m, text)
    try { return await sock.sendMessage(m.chat, { image, caption: text }, { quoted: m }) }
    catch { return gxSay(sock, m, text) }
}

export async function runGachaPet(m, ctx) {
    const { sock } = ctx
    const p = gamePrefix(ctx)
    const arg = String(ctx.text || '').trim().toLowerCase()
    const user = await gameUser(sock, m)
    if (user.rerollCount === undefined) user.rerollCount = 3

    const roll = async (isReroll) => {
        const r = rollPet()
        user.rerollCount -= 1
        user.pet = { name: r.type, type: r.type, rarity: r.rarity, element: r.element, level: 1, exp: 0, maxExp: 100, hunger: 100, energy: 100, happiness: 100 }
        persist()
        return petSend(sock, m, r,
            `*HASIL GACHA PET*\n\n🐾 *Tipe Pet* : ${r.type}\n *Rarity*   : ${r.rarity}\n❄️ *Elemen*   : ${r.element}\n\n🔄 *Sisa Reroll*: ${user.rerollCount}/3\n\nKetik *${p}gachapet reroll* untuk mengacak ulang pet ini.\nKetik *${p}gachapet* untuk melihat status pet.`)
    }

    if (arg === 'reroll') {
        if (!user.pet) return ctx.reply(`Kamu belum punya pet. Ketik *${p}gachapet* dulu.`)
        if (user.rerollCount <= 0) return ctx.reply('❌ Kesempatan reroll kamu sudah habis! Pet terakhir sudah tersimpan permanen.')
        return roll(true)
    }
    if (!user.pet) return roll(false)

    const pet = user.pet
    const bar = (v) => '🟩'.repeat(Math.floor(v / 20)) + '⬜'.repeat(5 - Math.floor(v / 20))
    return petSend(sock, m, pet,
        `🐾 *${pet.name}* (${pet.type})\n⭐ Level ${pet.level} • EXP: ${pet.exp}/${pet.maxExp}\n ${pet.rarity}\n\n╭─ VIRTUAL PET STATUS ────\n│ 🍖 Kenyang     : ${bar(pet.hunger)} (${pet.hunger}%)\n│ ⚡ Stamina     : ${bar(pet.energy)} (${pet.energy}%)\n│ ❤️ Kebahagiaan : ${bar(pet.happiness)} (${pet.happiness}%)\n╰─────────────────────────\n\n🔄 Sisa reroll: ${user.rerollCount}/3`)
}

const BOMB_TIMEOUT = 180000
export const BOMB_NUM = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣']

function bombText(board, { intro = true, status = '' } = {}) {
    let t = '乂  *B O M B*\n\n'
    if (intro) t += 'Balas pesan ini dengan angka *1* - *9* untuk membuka *9* kotak nomor di bawah ini :\n\n'
    for (let i = 0; i < 9; i += 3) t += board.slice(i, i + 3).map(v => v.state ? v.emot : v.number).join('') + '\n'
    t += `\nTimeout : [ *${BOMB_TIMEOUT / 60000} menit* ]\n`
    if (intro) t += 'Apabila mendapat kotak yang berisi bom maka XP akan dikurangi.\n'
    return (t + status).trim()
}

export async function runBomb(m, ctx) {
    const { sock, jid } = ctx
    const cur = S.bomb[jid]
    if (cur) return sock.sendMessage(jid, { text: '*^ sesi ini belum selesai!*' }, { quoted: cur.msg })
    const emots = ['💥', '✅', '✅', '✅', '✅', '✅', '✅', '✅', '✅'].sort(() => Math.random() - 0.5)
    const board = emots.map((emot, i) => ({ emot, number: BOMB_NUM[i], position: i + 1, state: false }))
    const msg = await sock.sendMessage(jid, { text: bombText(board) }, { quoted: m })
    const room = { msg, key: msg.key, board }
    room.timer = setTimeout(() => {
        if (S.bomb[jid] !== room) return
        const b = board.find(v => v.emot === '💥')
        sock.sendMessage(jid, { text: `*Waktu habis!*, Bom berada di kotak nomor ${b.number}.` }, { quoted: msg }).catch(() => null)
        delete S.bomb[jid]
    }, BOMB_TIMEOUT)
    S.bomb[jid] = room
}

export async function bombAnswer(m, ctx) {
    const { sock, jid } = ctx
    const room = S.bomb[jid]
    const body = textOf(m, ctx)
    if (!room || !/^\d+$/.test(body)) return false
    if (!m.quoted || m.quoted.id !== room.key.id) return false

    const box = room.board.find(v => v.position === Number(body))
    if (!box) { await gxSay(sock, m, '🚩 Untuk membuka kotak kirim angka 1 - 9'); return true }
    if (box.state) { await gxSay(sock, m, `🚩 Kotak ${box.number} sudah dibuka, pilih kotak yang lain.`); return true }

    const reward = gameRand(100, 80000)
    const user = await gameUser(sock, m)
    box.state = true

    if (box.emot === '💥') {
        clearTimeout(room.timer); delete S.bomb[jid]
        user.exp = Math.max(0, (Number(user.exp) || 0) - reward); persist()
        await gxSay(sock, m, bombText(room.board, { intro: false, status: `*Permainan selesai!*, kotak berisi bom terbuka : (- *${reward.toLocaleString('id-ID')}* XP)` }))
        return true
    }
    user.exp = (Number(user.exp) || 0) + reward; persist()
    const open = room.board.filter(v => v.state && v.emot !== '💥').length
    if (open >= 8) {
        clearTimeout(room.timer); delete S.bomb[jid]
        await gxSay(sock, m, bombText(room.board, { intro: false, status: `*Permainan selesai!* kotak berisi bom tidak terbuka : (+ *${reward.toLocaleString('id-ID')}* XP)` }))
    } else {
        const text = bombText(room.board, { status: `Kotak berisi bom tidak terbuka : (+ *${reward.toLocaleString('id-ID')}* XP)` })
        await sock.sendMessage(jid, { text, edit: room.key }).catch(() => gxSay(sock, m, text))
    }
    return true
}

export async function runBonanza(m, ctx) {
    const { sock, jid } = ctx
    const p = gamePrefix(ctx)
    const args = String(ctx.text || '').split(/\s+/).filter(Boolean)
    if (args.length < 2) return ctx.reply(`Contoh: ${p}bonanza 10000 10`)
    const bet = parseInt(args[0]), spins = parseInt(args[1])
    if (!Number.isFinite(bet) || bet <= 0) return ctx.reply('Jumlah taruhan tidak valid.')
    if (!Number.isFinite(spins) || spins <= 0 || spins > 20) return ctx.reply('Jumlah spin harus antara 1 hingga 20.')
    if (!(await gameNeedRegister(m, ctx))) return

    const user = await gameUser(sock, m)
    const lock = jidNumber(m.sender)
    if (S.bonanza[lock]) return ctx.reply('Spin kamu sebelumnya masih berjalan.')
    if ((Number(user.money) || 0) < bet) return ctx.reply('Uang kamu tidak cukup untuk taruhan ini.')

    S.bonanza[lock] = true
    try {
        user.money -= bet
        persist()
        const single = bet / spins
        const fruits = ['', '', '', '', '']
        const value = { '': 100, '': 50, '': 90, '': 70, '': 40 }
        const patterns = [
            ...fruits.flatMap(f => [[f, f, f, f], [f, f, f]]),
            ['', '', ''], [''], [''], ['']
        ].sort((a, b) => b.length - a.length)
        const wins = { '': 0, '': 0, '': 0, '': 0, '': 0 }
        let totalWin = 0, totalLoss = 0, scatter = 0

        const check = (grid) => {
            for (const pat of patterns) {
                for (const row of grid) {
                    if (row.join('').includes(pat.join(''))) {
                        totalWin += single * value[pat[0]]
                        wins[pat[0]]++
                        if (pat.length === 4) scatter++
                        return true
                    }
                }
            }
            return false
        }

        const name = m.pushName && m.pushName !== 'Unknown' ? m.pushName : gxTag(m.sender)
        const head = (count) => `╭──────────────────\n│ *👤nama*: ${name}\n│ *🎰spin*: ${count}\n│ *🪙bet*: ${bet}\n╰──────────────────\n           ❃𝗙𝗥𝗨𝗜𝗧 𝗦𝗣𝗜𝗡❃`
        const first = await sock.sendMessage(jid, { text: head(spins) }, { quoted: m })
        await sleep(2000)

        for (let i = 0; i < spins; i++) {
            const grid = Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => gamePick(fruits)))
            if (!check(grid)) totalLoss += single
            let text = `${head(spins - i)}\n${grid.map(r => `┃ ${r.join(' │ ')} ┃`).join('\n')}\n\n│ *Money*: ${Math.floor(user.money + totalWin).toLocaleString('id-ID')}`
            if (i === spins - 1) {
                text += `\n╭──────────────────\n│ *🏆win*: ${Math.floor(totalWin)}\n│➞ Apel: ${wins['']}\n│➞ Pisang: ${wins['']}\n│➞ Anggur: ${wins['']}\n│➞ Jeruk: ${wins['']}\n│➞ Mangga: ${wins['']}\n│ *Lose*: ${Math.floor(totalLoss)}\n│ *Scatter*: ${scatter}\n╰──────────────────`
            }
            await sock.sendMessage(jid, { text, edit: first.key }).catch(() => null)
            await sleep(1000)
        }
        user.money += Math.floor(totalWin)
        persist()
    } finally {
        delete S.bonanza[lock]
    }
}

const F100_WIN = 4999
const F100_BONUS = 15000
const F100_TIMEOUT = 5 * 60 * 1000
const f100Norm = (t = '') => String(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]/gu, '').trim()

export async function runFamily100(m, ctx) {
    const { sock, jid } = ctx
    const cur = S.family100[jid]
    if (cur) return sock.sendMessage(jid, { text: '⚠️ Masih ada game Family100 yang belum selesai di chat ini.' }, { quoted: cur.msg })
    try {
        const { data } = await axios.get('https://api.siputzx.my.id/api/games/family100', { timeout: 20000 })
        if (!data?.status || !data?.data) throw new Error('Gagal mengambil soal.')
        const json = data.data
        const answers = json.jawaban.map(v => String(v).trim()).sort(() => Math.random() - 0.5)
        const caption = `🎮 *FAMILY100*\n\n❓ *Soal:*\n${json.soal}\n\n📦 Jumlah Jawaban: *${answers.length}*\n` +
            (answers.some(v => v.includes(' ')) ? '📝 Beberapa jawaban mengandung spasi.\n' : '') +
            `\n💡 Ketik *${gamePrefix(ctx)}hint* untuk bantuan\n⏳ Waktu: *5 Menit*\n📌 *Cara menjawab: balas (reply) pesan ini dengan jawaban kamu!*\n\n🏆 Hadiah:\n+${F100_WIN} XP / jawaban\n🎁 Bonus selesai: +${F100_BONUS} XP`
        const msg = await sock.sendMessage(jid, { text: caption }, { quoted: m })
        const room = { msg, soal: json.soal, jawaban: answers, normal: answers.map(f100Norm), terjawab: Array(answers.length).fill(false), hint: 3, hinted: [] }
        room.timer = setTimeout(async () => {
            if (S.family100[jid] !== room) return
            delete S.family100[jid]
            await sock.sendMessage(jid, { text: `⏰ *Waktu 5 menit telah habis!*\n\n📖 *Jawaban Family100:*\n\n${answers.map((v, i) => `${i + 1}. ${v}`).join('\n')}` }, { quoted: msg }).catch(() => null)
        }, F100_TIMEOUT)
        S.family100[jid] = room
    } catch (e) {
        console.error('[FAMILY100]', e?.message || e)
        return ctx.reply('❌ Gagal mengambil soal Family100.')
    }
}

export function family100Hint(m, ctx) {
    const room = S.family100[ctx.jid || m.chat]
    if (!room) return false
    if (room.hint <= 0) { ctx.reply('❌ Hint sudah habis!'); return true }
    const idx = room.jawaban.findIndex((v, i) => !room.terjawab[i] && !room.hinted.includes(i))
    if (idx < 0) { ctx.reply('Semua jawaban sudah ditemukan.'); return true }
    room.hinted.push(idx)
    room.hint--
    const clue = [...room.jawaban[idx]].map((c, i, a) => (i === 0 || i === a.length - 1 || c === ' ' ? c : '_')).join('')
    ctx.reply(`💡 *Hint Family100*\n\n📝 ${clue}\n\nSisa hint: ${room.hint}`)
    return true
}

export async function family100Answer(m, ctx) {
    const { sock, jid } = ctx
    const room = S.family100[jid]
    const body = textOf(m, ctx)
    if (!room || !body || !m.quoted) return false
    const q = m.quoted
    const isGameMsg = q.id === room.msg?.key?.id || (q.fromMe && q.text?.includes('FAMILY100') && q.text.includes(room.soal))
    if (!isGameMsg) return false

    const text = f100Norm(body)
    if (!text) return false
    if (room.normal.some((v, i) => room.terjawab[i] && v === text)) { await gxSay(sock, m, '⚠️ Jawaban itu sudah ditemukan!'); return true }
    const index = room.normal.findIndex((v, i) => !room.terjawab[i] && v === text)
    if (index < 0) { await gxSay(sock, m, `❌ *Jawaban salah!*\n\n💭 "${body}" bukan jawaban yang ada.\nSilakan coba lagi!`); return true }

    room.terjawab[index] = m.sender
    await gameGrant(sock, m, { exp: F100_WIN }).catch(() => null)
    const done = room.terjawab.every(Boolean)
    const board = room.jawaban.map((v, i) => room.terjawab[i] ? `✅ ${i + 1}. ${v}` : `⬜ ${i + 1}. ${'_'.repeat(v.length)}`).join('\n')
    await gxSay(sock, m, `🎮 *FAMILY100*\n\n${board}\n\n🎉 ${gxTag(m.sender)} menjawab dengan benar!\n\n🏆 Hadiah:\n+${F100_WIN} XP`, [m.sender])
    if (done) {
        clearTimeout(room.timer); delete S.family100[jid]
        await gameGrant(sock, m, { exp: F100_BONUS }).catch(() => null)
        await gxSay(sock, m, `🏆 *FAMILY100 SELESAI!*\n\nSemua jawaban berhasil ditemukan 🎉\n\n🎁 Bonus selesai:\n+${F100_BONUS} XP`)
    }
    return true
}
