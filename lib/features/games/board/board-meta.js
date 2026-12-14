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

import { arcadeDb, initRpgUser, fmt, saveSoon, bgAddExp } from '../rpg/rpg-system.js'
import { isBot } from './board-ai.js'

const EXP_WIN = 40
const EXP_PLAY = 10
const REWARD_GAMES_PER_DAY = 10
const COIN_BONUS = { uno: 300, gaple: 300, catur: 500, ludo: 400, ulartangga: 300, monopoli: 600 }
const AFK_MS = 3 * 60 * 1000
const AFK_WARN_MS = 60 * 1000
const REMATCH_MS = 15 * 60 * 1000
const TICK_MS = 20 * 1000

export const BG_GAMES = {
    uno: { label: 'UNO', icon: '🃏' },
    gaple: { label: 'Gaple', icon: '🀄' },
    catur: { label: 'Catur', icon: '♟️' },
    dam: { label: 'Dam', icon: '🔴' },
    othello: { label: 'Othello', icon: '⚫' },
    ludo: { label: 'Ludo', icon: '🎲' },
    ulartangga: { label: 'Ular Tangga', icon: '🐍' },
    monopoli: { label: 'Monopoli', icon: '🎩' },
    ceme: { label: 'Ceme', icon: '🎴' },
    blackjack: { label: 'Blackjack', icon: '🂡' },
    poker: { label: 'Poker', icon: '♣️' },
    mafia: { label: 'Mafia', icon: '🔪' },
    undercover: { label: 'Undercover', icon: '🕵️' }
}
const ALIAS = { bj: 'blackjack', ular: 'ulartangga', tangga: 'ulartangga', mono: 'monopoli', chess: 'catur', checkers: 'dam', domino: 'gaple' }
export const bgKey = (s) => {
    const k = String(s || '').toLowerCase().trim()
    return BG_GAMES[k] ? k : (ALIAS[k] || null)
}

const MISSIONS = [
    { id: 'main3', text: 'Main 3 game', max: 3, val: (d) => d.played, coin: 1500, exp: 0 },
    { id: 'menang2', text: 'Menang 2 game', max: 2, val: (d) => d.wins, coin: 3000, exp: 0 },
    { id: 'beda3', text: 'Main 3 jenis game berbeda', max: 3, val: (d) => d.kinds.length, coin: 2000, exp: 50 }
]

const tag = (jid) => '@' + String(jid || '').split('@')[0].split(':')[0]
const uniq = (a) => [...new Set((a || []).filter(Boolean))]
const addCoin = (jid, n) => {
    const u = initRpgUser(jid, 'Pemain')
    u.coin = Math.max(0, Math.floor((Number(u.coin) || 0) + n))
}
const dayKey = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })

const bgStore = () => {
    let s = arcadeDb.boardgame
    if (!s || typeof s !== 'object') { s = {}; arcadeDb.boardgame = s }
    s.stats ||= {}
    s.daily ||= {}
    s.last ||= {}
    s.bot ||= {}
    return s
}

const dailyOf = (s, jid) => {
    const k = dayKey()
    let d = s.daily[jid]
    if (!d || d.day !== k) d = s.daily[jid] = { day: k, played: 0, wins: 0, kinds: [], rewarded: 0, claimed: [] }
    return d
}

const pruneDaily = (s) => {
    const ids = Object.keys(s.daily)
    if (ids.length < 400) return
    const k = dayKey()
    for (const id of ids) if (s.daily[id].day !== k) delete s.daily[id]
}

export function bgRecord(game, r = {}) {
    try {
        if (!BG_GAMES[game]) return ''
        const W = uniq(r.winners)
        const D = uniq(r.draws).filter(x => !W.includes(x))
        const L = uniq(r.losers).filter(x => !W.includes(x) && !D.includes(x))
        const all = [...W, ...L, ...D]
        if (!all.length || (!r.solo && all.length < 2)) return ''

        const s = bgStore()
        if (all.some(isBot)) return bgRecordBot(s, game, W, L, D)
        for (const jid of all) {
            const st = (s.stats[jid] ||= {})
            const g = (st[game] ||= { w: 0, l: 0, d: 0 })
            if (W.includes(jid)) g.w++
            else if (D.includes(jid)) g.d++
            else g.l++
        }
        if (r.statsOnly) { saveSoon(); return '' }
        if (r.chat) s.last[r.chat] = { game, players: all, bet: Number(r.bet) || 0, at: Date.now() }
        pruneDaily(s)

        if (r.minMoves != null && (Number(r.moves) || 0) < r.minMoves) return ''

        const parts = []
        const missionLines = []
        for (const jid of all) {
            const d = dailyOf(s, jid)
            d.played++
            if (W.includes(jid)) d.wins++
            if (!d.kinds.includes(game)) d.kinds.push(game)

            const bits = []
            if (!r.noExp && d.rewarded < REWARD_GAMES_PER_DAY) {
                d.rewarded++
                const exp = W.includes(jid) ? EXP_WIN : EXP_PLAY
                bgAddExp(jid, exp)
                bits.push(`+${exp} exp`)
                const bonus = COIN_BONUS[game]
                if (W.includes(jid) && bonus && !r.bet) { addCoin(jid, bonus); bits.push(`+${fmt(bonus)} koin`) }
            }
            if (bits.length) parts.push(`${tag(jid)} ${bits.join(' ')}`)

            for (const ms of MISSIONS) {
                if (d.claimed.includes(ms.id) || ms.val(d) < ms.max) continue
                d.claimed.push(ms.id)
                if (ms.coin) addCoin(jid, ms.coin)
                if (ms.exp) bgAddExp(jid, ms.exp)
                missionLines.push(`✅ Misi harian "${ms.text}" selesai: ${tag(jid)} +${fmt(ms.coin)} koin${ms.exp ? ` +${ms.exp} exp` : ''}`)
            }
        }
        saveSoon()
        const out = []
        if (parts.length) out.push(`🎖️ *Boardgame*: ${parts.join(' • ')}`)
        out.push(...missionLines)
        return out.length ? '\n\n' + out.join('\n') : ''
    } catch (e) {
        console.error('[BOARDGAME] record:', e.message)
        return ''
    }
}

function bgRecordBot(s, game, W, L, D) {
    const humans = [...W, ...L, ...D].filter(j => !isBot(j))
    let note = ''
    for (const jid of humans) {
        const g = ((s.bot[jid] ||= {})[game] ||= { w: 0, l: 0, d: 0 })
        if (W.includes(jid)) g.w++
        else if (D.includes(jid)) g.d++
        else g.l++
        note = `${g.w}M • ${g.l}K • ${g.d}S`
    }
    saveSoon()
    return humans.length === 1 && note ? `\n\n🤖 Rekor lawan Bot (${BG_GAMES[game]?.label || game}): ${note}\n_Mode latihan: tanpa taruhan, exp, atau misi._` : '\n\n_Mode latihan lawan Bot: tanpa taruhan, exp, atau misi._'
}

export const bgLast = (chat) => {
    const l = bgStore().last[chat]
    return l && Date.now() - l.at <= REMATCH_MS ? l : null
}

const sumOf = (st) => {
    const t = { w: 0, l: 0, d: 0 }
    for (const g of Object.values(st || {})) { t.w += g.w || 0; t.l += g.l || 0; t.d += g.d || 0 }
    return t
}
const pct = (w, n) => (n ? Math.round((w / n) * 100) : 0)

export function bgTopText(filter) {
    const key = filter ? bgKey(filter) : null
    if (filter && !key) return `❌ Game "${filter}" tidak dikenal.\nPilihan: ${Object.keys(BG_GAMES).join(', ')}`
    const s = bgStore()
    const rows = Object.entries(s.stats)
        .map(([jid, st]) => ({ jid, ...(key ? (st[key] || { w: 0, l: 0, d: 0 }) : sumOf(st)) }))
        .map(r => ({ ...r, n: r.w + r.l + r.d }))
        .filter(r => r.n > 0)
        .sort((a, b) => b.w - a.w || pct(b.w, b.n) - pct(a.w, a.n) || b.n - a.n)
        .slice(0, 10)
    const title = key ? `${BG_GAMES[key].icon} *Top ${BG_GAMES[key].label}*` : '🏆 *Top Boardgame (semua game)*'
    if (!rows.length) return `${title}\n\nBelum ada data. Main dulu, yuk!`
    const medal = ['🥇', '🥈', '🥉']
    return `${title}\n\n${rows.map((r, i) => `${medal[i] || (i + 1) + '.'} ${tag(r.jid)} — ${r.w} menang • ${r.n} main (${pct(r.w, r.n)}%)`).join('\n')}\n\n_Filter: .boardgame-top <game>_`
}

export function bgStatText(jid) {
    const st = bgStore().stats[jid]
    if (!st || !Object.keys(st).length) {
        const b = Object.entries(bgStore().bot[jid] || {}).filter(([k, g]) => BG_GAMES[k] && (g.w + g.l + g.d) > 0)
        if (!b.length) return `📊 ${tag(jid)} belum pernah main boardgame.`
        return `📊 *Statistik Boardgame* ${tag(jid)}\n\nBelum ada game lawan manusia.\n\n🤖 *Lawan Bot (latihan)*\n${b.map(([k, g]) => `${BG_GAMES[k].icon} ${BG_GAMES[k].label}: ${g.w}M • ${g.l}K • ${g.d}S`).join('\n')}`
    }
    const t = sumOf(st)
    const n = t.w + t.l + t.d
    const lines = Object.entries(st)
        .filter(([k, g]) => BG_GAMES[k] && (g.w + g.l + g.d) > 0)
        .sort((a, b) => (b[1].w + b[1].l + b[1].d) - (a[1].w + a[1].l + a[1].d))
        .map(([k, g]) => `${BG_GAMES[k].icon} ${BG_GAMES[k].label}: ${g.w}M • ${g.l}K • ${g.d}S`)
    const bots = Object.entries(bgStore().bot[jid] || {})
        .filter(([k, g]) => BG_GAMES[k] && (g.w + g.l + g.d) > 0)
        .map(([k, g]) => `${BG_GAMES[k].icon} ${BG_GAMES[k].label}: ${g.w}M • ${g.l}K • ${g.d}S`)
    return `📊 *Statistik Boardgame* ${tag(jid)}\n\nTotal: ${n} main • ${t.w} menang • ${t.l} kalah • ${t.d} seri (${pct(t.w, n)}% menang)\n\n${lines.join('\n')}${bots.length ? `\n\n🤖 *Lawan Bot (latihan)*\n${bots.join('\n')}` : ''}`
}

export function bgMissionText(jid) {
    const d = dailyOf(bgStore(), jid)
    const lines = MISSIONS.map(ms => {
        const v = Math.min(ms.val(d), ms.max)
        const done = d.claimed.includes(ms.id)
        return `${done ? '✅' : '▫️'} ${ms.text} — ${v}/${ms.max} (hadiah ${fmt(ms.coin)} koin${ms.exp ? ` + ${ms.exp} exp` : ''})`
    })
    const left = Math.max(0, REWARD_GAMES_PER_DAY - d.rewarded)
    return `🎯 *Misi Harian Boardgame* ${tag(jid)}\n\n${lines.join('\n')}\n\nSisa game berhadiah exp hari ini: ${left}/${REWARD_GAMES_PER_DAY}\n_Reset tiap hari jam 00.00 WIB._`
}

export function bgParseBet(args) {
    for (const a of args || []) {
        const t = String(a).trim().toLowerCase()
        const m = /^(\d{1,7})(k|rb)?$/.exec(t)
        if (m) return Math.max(0, parseInt(m[1], 10) * (m[2] ? 1000 : 1))
    }
    return 0
}

const REG = (globalThis.__bgAdapters ||= new Map())

export function bgRegister(adapter) {
    (globalThis.__bgAdapters ||= new Map()).set(adapter.key, adapter)
    if (!globalThis.__bgBoot) {
        globalThis.__bgBoot = true
        const t = setTimeout(() => bgWatch(), 0)
        t.unref?.()
    }
}

export function bgSynthA(sock, chat, sender, quiet = false) {
    const mentionsIn = (t) => [...String(t || '').matchAll(/@(\d{5,20})/g)].map(x => `${x[1]}@s.whatsapp.net`)
    const m = { chat, isGroup: true, sender, synthetic: true, mentionedJid: [], key: { remoteJid: chat, fromMe: false, id: 'BGAFK' }, message: { conversation: '' } }
    const reply = async (text) => {
        if (quiet) return null
        return sock.sendMessage(chat, { text: String(text ?? ''), mentions: mentionsIn(text) })
    }
    return {
        Bot: sock, m, reply, sender, args: [], text: '', prefix: '.', command: 'afk',
        isOwner: false, isAdmins: false, botname: global.namebot || 'Bot'
    }
}

const hash = (str) => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return h + ':' + str.length }
const seen = new Map()
let timer = null
let ticking = false

export function bgWatch() {
    if (timer) return
    timer = setInterval(() => { tick().catch(e => console.error('[BOARDGAME] watcher:', e.message)) }, TICK_MS)
    timer.unref?.()
}

export { tick as bgTick }
async function tick() {
    const sock = global.sock
    if (!sock || ticking) return
    ticking = true
    try {
        const live = new Set()
        for (const ad of REG.values()) {
            let games
            try { games = ad.games() } catch { continue }
            for (const [chat, g] of Object.entries(games || {})) {
                if (!g || typeof g !== 'object') continue
                try {
                    if (!ad.started(g)) continue
                    const k = `${ad.key}:${chat}`
                    live.add(k)
                    if (ad.lazy) {
                        if (ad.due(g)) await ad.kick(bgSynthA(sock, chat, null, true))
                        continue
                    }
                    const sig = hash(JSON.stringify(g))
                    const e = seen.get(k)
                    if (!e || e.sig !== sig) { seen.set(k, { sig, since: Date.now(), warned: false }); continue }
                    const idle = Date.now() - e.since
                    const limit = typeof ad.limit === 'function' ? ad.limit(g) : (ad.limit || AFK_MS)
                    const id = ad.turnId(g)
                    if (!id) continue
                    if (idle >= limit) {
                        seen.delete(k)
                        await ad.kick(bgSynthA(sock, chat, id))
                        saveSoon()
                    } else if (!e.warned && idle >= limit - AFK_WARN_MS) {
                        e.warned = true
                        await sock.sendMessage(chat, { text: `⏳ ${tag(id)}, giliranmu di *${ad.label}* sudah lama diam. Jalan dalam ${Math.round(AFK_WARN_MS / 1000)} detik atau kamu akan dikeluarkan${g.bet ? ' (taruhan hangus)' : ''}.`, mentions: [id] }).catch(() => {})
                    }
                } catch (e) { console.error(`[BOARDGAME] ${ad.key}:`, e.message) }
            }
        }
        for (const k of seen.keys()) if (!live.has(k)) seen.delete(k)
    } finally { ticking = false }
}
