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

import { pvpRun, registerPvp } from './board-pvp.js'
import { fw } from '../shared/game-helpers.js'

const FILES = 'abcdefgh'
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
const inb = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8
const sqOf = (t) => {
    const m = /^([a-h])([1-8])$/i.exec(String(t || '').trim())
    return m ? { x: FILES.indexOf(m[1].toLowerCase()), y: parseInt(m[2], 10) - 1 } : null
}

export const othelloInit = () => {
    const b = Array.from({ length: 8 }, () => Array(8).fill(-1))
    b[3][3] = 1; b[4][4] = 1; b[3][4] = 0; b[4][3] = 0
    return { b, passes: 0 }
}

export const flips = (b, x, y, side) => {
    if (!inb(x, y) || b[y][x] !== -1) return []
    const out = []
    for (const [dx, dy] of DIRS) {
        const line = []
        let cx = x + dx, cy = y + dy
        while (inb(cx, cy) && b[cy][cx] === 1 - side) { line.push([cx, cy]); cx += dx; cy += dy }
        if (line.length && inb(cx, cy) && b[cy][cx] === side) out.push(...line)
    }
    return out
}
export const legal = (b, side) => {
    const out = []
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (flips(b, x, y, side).length) out.push(FILES[x] + (y + 1))
    return out
}
export const score = (b) => {
    let a = 0, z = 0
    for (const r of b) for (const c of r) { if (c === 0) a++; else if (c === 1) z++ }
    return [a, z]
}

export function othelloMove(st, side, args) {
    const t = sqOf(args[0])
    if (!t) return { err: 'Format langkah: kotak tujuan, contoh `d3`.' }
    const f = flips(st.b, t.x, t.y, side)
    if (!f.length) return { err: `Langkah ${args[0].toLowerCase()} tidak valid (harus membalik minimal 1 bidak lawan). Coba lihat petunjuk dengan hint.` }
    st.b[t.y][t.x] = side
    for (const [x, y] of f) st.b[y][x] = side
    st.passes = 0
    const foe = 1 - side
    const [a, z] = score(st.b)
    let msg = `🔄 ${f.length} bidak terbalik.`
    let next = foe
    if (!legal(st.b, foe).length) {
        if (!legal(st.b, side).length) {
            return { end: { winner: a === z ? -1 : a > z ? 0 : 1, reason: `Papan buntu. Skor akhir ⚫ ${a} - ${z} ⚪.` } }
        }
        next = side
        msg += `\n⏭️ Lawan tidak punya langkah, giliran dilewati — kamu jalan lagi.`
    }
    if (a + z === 64) return { end: { winner: a === z ? -1 : a > z ? 0 : 1, reason: `Papan penuh. Skor akhir ⚫ ${a} - ${z} ⚪.` } }
    return { msg, next }
}

export function othelloRender(st) {
    const hints = new Set()
    const rows = []
    for (let y = 7; y >= 0; y--) {
        let r = fw(String(y + 1))
        for (let x = 0; x < 8; x++) r += st.b[y][x] === 0 ? '⚫' : st.b[y][x] === 1 ? '⚪' : '🟩'
        rows.push(r)
    }
    rows.push('　' + FILES.split('').map(fw).join(''))
    const [a, z] = score(st.b)
    return rows.join('\n') + `\n⚫ Hitam: ${a} • ⚪ Putih: ${z}`
}

const WEIGHT = [
    [120, -20, 20, 5, 5, 20, -20, 120],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [20, -5, 15, 3, 3, 15, -5, 20],
    [5, -5, 3, 3, 3, 3, -5, 5],
    [5, -5, 3, 3, 3, 3, -5, 5],
    [20, -5, 15, 3, 3, 15, -5, 20],
    [-20, -40, -5, -5, -5, -5, -40, -20],
    [120, -20, 20, 5, 5, 20, -20, 120]
]
const weightOf = (sq) => WEIGHT[parseInt(sq[1], 10) - 1][FILES.indexOf(sq[0])]

const othelloBotMoves = (st, side) => legal(st.b, side).sort((a, b) => weightOf(b) - weightOf(a)).map(s => [s])

const othelloEval = (st, side) => {
    let s = 0, empty = 0, own = 0, foe = 0
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        const c = st.b[y][x]
        if (c === -1) { empty++; continue }
        if (c === side) { s += WEIGHT[y][x]; own++ } else { s -= WEIGHT[y][x]; foe++ }
    }
    s += 6 * (legal(st.b, side).length - legal(st.b, 1 - side).length)
    if (empty <= 8) s += 12 * (own - foe)
    return s
}

export const OTHELLO = {
    key: 'othello', title: 'Othello', icon: '⚫', reward: 300,
    sides: ['Hitam ⚫', 'Putih ⚪'], moveHelp: 'd3',
    rules: 'Othello (Reversi) 8x8.\n• Taruh bidak di kotak kosong yang mengapit bidak lawan (lurus/diagonal) → bidak yang terapit terbalik jadi warnamu.\n• Tidak ada langkah → giliran otomatis dilewati.\n• Menang: bidak terbanyak saat papan penuh/buntu.',
    extraHelp: ['hint — daftar langkah legal', 'skor — skor sekarang'],
    init: othelloInit, render: othelloRender, move: othelloMove,
    bot: { moves: othelloBotMoves, eval: othelloEval, depth: { easy: 1, normal: 2, hard: 4 } },
    extra: {
        hint: async ({ g, me, reply }) => {
            if (me !== g.turn) return reply('Hint hanya untuk pemain yang sedang giliran.')
            return reply(`💡 Langkah legal: ${legal(g.st.b, me).join(', ')}`)
        },
        skor: async ({ g, say }) => {
            const [a, z] = score(g.st.b)
            return say(`📊 Skor Othello: ⚫ ${a} - ${z} ⚪`)
        }
    }
}

export const othelloRun = (A, sub) => pvpRun(OTHELLO, A, sub)
registerPvp(OTHELLO)
