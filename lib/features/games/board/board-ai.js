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

export const BOT_ID = 'bot@bot.local'
export const isBot = (jid) => typeof jid === 'string' && /^bot\d*@bot\.local$/.test(jid)
export const botIdN = (n) => `bot${n}@bot.local`
export const botName = (jid) => {
    const m = /^bot(\d*)@bot\.local$/.exec(String(jid || ''))
    return m ? (m[1] ? `🤖 Bot ${m[1]}` : '🤖 Bot') : String(jid)
}

const INF = 1e9
const WIN = 1e6

export function parseBotArgs(args) {
    const t = (args || []).map(a => String(a).toLowerCase())
    let level = 'normal'
    if (t.some(a => ['mudah', 'easy', 'gampang'].includes(a))) level = 'easy'
    if (t.some(a => ['sulit', 'hard', 'susah'].includes(a))) level = 'hard'
    if (t.some(a => ['normal', 'sedang', 'medium'].includes(a))) level = 'normal'
    const second = t.some(a => ['kedua', 'second', 'belakangan'].includes(a))
    return { level, second }
}
export const LEVEL_LABEL = { easy: 'Mudah', normal: 'Normal', hard: 'Sulit' }

const shuffle = (a, rng) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

export function pickDefMove(def, st, side, level = 'normal', rng = Math.random) {
    const bot = def.bot
    const root = bot.moves(st, side)
    if (!root.length) return null
    if (level === 'easy' && rng() < 0.35) return root[Math.floor(rng() * root.length)]
    const maxDepth = bot.depth[level] || 2
    const budget = bot.budget || 60000
    let nodes = 0
    const clone = (x) => structuredClone(x)

    const go = (cur, toMove, depth, alpha, beta) => {
        if (depth <= 0) return bot.eval(cur, toMove)
        const moves = bot.moves(cur, toMove)
        if (!moves.length) return -WIN
        let best = -INF
        for (const mv of moves) {
            if (++nodes > budget) return best === -INF ? bot.eval(cur, toMove) : best
            const c = clone(cur)
            const r = def.move(c, toMove, mv)
            if (r.err) continue
            let val
            if (r.end) val = r.end.winner === toMove ? WIN + depth : r.end.winner === -1 ? 0 : -(WIN + depth)
            else {
                const nxt = r.next ?? 1 - toMove
                val = nxt === toMove ? go(c, nxt, depth - 1, alpha, beta) : -go(c, nxt, depth - 1, -beta, -alpha)
            }
            if (val > best) best = val
            if (best > alpha) alpha = best
            if (alpha >= beta) break
        }
        return best === -INF ? bot.eval(cur, toMove) : best
    }

    let chosen = shuffle(root.slice(), rng)[0]
    for (let depth = 1; depth <= maxDepth; depth++) {
        nodes = 0
        let bestVal = -INF, bestMv = null, aborted = false
        for (const mv of shuffle(root.slice(), rng)) {
            const c = clone(st)
            const r = def.move(c, side, mv)
            if (r.err) continue
            let val
            if (r.end) val = r.end.winner === side ? WIN + 50 : r.end.winner === -1 ? 0 : -(WIN + 50)
            else {
                const nxt = r.next ?? 1 - side
                val = nxt === side ? go(c, nxt, depth - 1, -INF, INF) : -go(c, nxt, depth - 1, -INF, INF)
            }
            if (nodes > budget) { aborted = true; break }
            if (val > bestVal) { bestVal = val; bestMv = mv }
        }
        if (aborted || !bestMv) break
        chosen = bestMv
        if (bestVal >= WIN) break
    }
    return chosen
}

const WHITE = '♙♖♘♗♕♔'
const sideOf = (p) => (!p ? null : WHITE.includes(p) ? 'white' : 'black')
const kindOf = (p) => ('♙♟'.includes(p) ? 'p' : '♖♜'.includes(p) ? 'r' : '♘♞'.includes(p) ? 'n' : '♗♝'.includes(p) ? 'b' : '♕♛'.includes(p) ? 'q' : 'k')
const CV = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 }
const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
const KG = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
const RK = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const BS = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
const inb = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8

export function chessMoves(board, side) {
    const out = []
    const dir = side === 'white' ? -1 : 1
    const start = side === 'white' ? 6 : 1
    const push = (fx, fy, tx, ty) => {
        const cap = board[tx][ty]
        out.push({ fx, fy, tx, ty, cap, score: cap ? CV[kindOf(cap)] * 10 - CV[kindOf(board[fx][fy])] / 100 : 0 })
    }
    for (let fx = 0; fx < 8; fx++) for (let fy = 0; fy < 8; fy++) {
        const p = board[fx][fy]
        if (!p || sideOf(p) !== side) continue
        const k = kindOf(p)
        if (k === 'p') {
            if (inb(fx + dir, fy) && !board[fx + dir][fy]) {
                push(fx, fy, fx + dir, fy)
                if (fx === start && !board[fx + 2 * dir][fy]) push(fx, fy, fx + 2 * dir, fy)
            }
            for (const dy of [-1, 1]) {
                const tx = fx + dir, ty = fy + dy
                if (inb(tx, ty) && board[tx][ty] && sideOf(board[tx][ty]) !== side) push(fx, fy, tx, ty)
            }
        } else if (k === 'n' || k === 'k') {
            for (const [dx, dy] of (k === 'n' ? KN : KG)) {
                const tx = fx + dx, ty = fy + dy
                if (inb(tx, ty) && sideOf(board[tx][ty]) !== side) push(fx, fy, tx, ty)
            }
        } else {
            const dirs = k === 'r' ? RK : k === 'b' ? BS : KG
            for (const [dx, dy] of dirs) {
                let tx = fx + dx, ty = fy + dy
                while (inb(tx, ty)) {
                    const d = board[tx][ty]
                    if (d) { if (sideOf(d) !== side) push(fx, fy, tx, ty); break }
                    push(fx, fy, tx, ty)
                    tx += dx; ty += dy
                }
            }
        }
    }
    return out.sort((a, b) => b.score - a.score)
}

const applyChess = (board, m) => {
    const nb = board.map(r => r.slice())
    let p = nb[m.fx][m.fy]
    if (p === '♙' && m.tx === 0) p = '♕'
    if (p === '♟' && m.tx === 7) p = '♛'
    nb[m.tx][m.ty] = p
    nb[m.fx][m.fy] = ''
    return nb
}

export function chessEval(board, side) {
    let s = 0
    for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
        const p = board[x][y]
        if (!p) continue
        const k = kindOf(p), mine = sideOf(p) === side
        let v = CV[k]
        const center = (3.5 - Math.abs(y - 3.5)) + (3.5 - Math.abs(x - 3.5))
        if (k === 'p') v += (sideOf(p) === 'white' ? 6 - x : x - 1) * 6 + (y >= 2 && y <= 5 ? 3 : 0)
        else if (k === 'n' || k === 'b') v += center * 4
        else if (k === 'q') v += center
        s += mine ? v : -v
    }
    return s
}

export function chessPick(board, side, level = 'normal', rng = Math.random) {
    const root = chessMoves(board, side)
    if (!root.length) return null
    const kingHit = root.find(m => m.cap && kindOf(m.cap) === 'k')
    if (kingHit) return kingHit
    if (level === 'easy' && rng() < 0.35) return root[Math.floor(rng() * root.length)]
    const maxDepth = { easy: 1, normal: 2, hard: 4 }[level] || 2
    const budget = level === 'hard' ? 120000 : 40000
    let nodes = 0
    const foe = (s) => (s === 'white' ? 'black' : 'white')

    const nega = (b, s, depth, alpha, beta) => {
        if (depth <= 0) return chessEval(b, s)
        const moves = chessMoves(b, s)
        if (!moves.length) return 0
        let best = -INF
        for (const m of moves) {
            if (++nodes > budget) return best === -INF ? chessEval(b, s) : best
            let val
            if (m.cap && kindOf(m.cap) === 'k') val = WIN + depth
            else val = -nega(applyChess(b, m), foe(s), depth - 1, -beta, -alpha)
            if (val > best) best = val
            if (best > alpha) alpha = best
            if (alpha >= beta) break
        }
        return best
    }

    let chosen = root[0]
    for (let depth = 1; depth <= maxDepth; depth++) {
        nodes = 0
        let bestVal = -INF, bests = [], aborted = false
        for (const m of root) {
            const val = -nega(applyChess(board, m), foe(side), depth - 1, -INF, INF)
            if (nodes > budget) { aborted = true; break }
            if (val > bestVal) { bestVal = val; bests = [m] } else if (val === bestVal) bests.push(m)
        }
        if (aborted || !bests.length) break
        chosen = bests[Math.floor(rng() * bests.length)]
        if (bestVal >= WIN) break
    }
    return chosen
}

export const sqName = (x, y) => 'abcdefgh'[y] + (8 - x)
