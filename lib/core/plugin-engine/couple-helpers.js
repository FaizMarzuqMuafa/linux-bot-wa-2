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

import { jidNumber, isLidJid, resolvePhone, sleep } from '../runtime.js'
import { rpgStore, defaultLimit } from './media-tools-user.js'


export function expandRegex(re) {
    if (!(re instanceof RegExp)) return null
    const src = re.source.replace(/^\^/, '').replace(/\$$/, '')
    let i = 0

    const parseAlt = () => {
        const out = [...parseSeq()]
        while (src[i] === '|') { i++; out.push(...parseSeq()) }
        return out
    }
    const parseSeq = () => {
        let acc = ['']
        while (i < src.length && src[i] !== '|' && src[i] !== ')') {
            let options
            const c = src[i]
            if (c === '(') {
                i++
                if (src.startsWith('?:', i)) i += 2
                options = parseAlt()
                if (src[i] !== ')') throw new Error('grup tidak ditutup')
                i++
            } else if (/[a-zA-Z0-9_-]/.test(c)) {
                options = [c]
                i++
            } else {
                throw new Error('regex terlalu rumit')
            }
            if (src[i] === '?') { options = ['', ...options]; i++ }
            acc = acc.flatMap(a => options.map(o => a + o))
            if (acc.length > 100) throw new Error('terlalu banyak kombinasi')
        }
        return acc
    }

    try {
        const list = parseAlt()
        if (i !== src.length) return null
        const names = [...new Set(list.map(s => s.toLowerCase()).filter(Boolean))]
        return names.length ? names : null
    } catch {
        return null
    }
}

export const MS = { HOUR: 3_600_000, DAY: 86_400_000 }
export const WIB = 7 * MS.HOUR

export const LEVELS = {
    pacaran:  { label: 'Pacaran',  icon: '', mult: 1 },
    tunangan: { label: 'Tunangan', icon: '💍', mult: 1.5 },
    menikah:  { label: 'Menikah',  icon: '👰', mult: 2 }
}

export const LAMAR_RULES = {
    tunangan: { from: 'pacaran',  love: 150, cost: 10_000, bonus: 2_000 },
    menikah:  { from: 'tunangan', love: 600, cost: 50_000, bonus: 10_000 }
}

export const GIFTS = {
    bunga:  { name: 'Bunga',  icon: '🌹', price: 500,    love: 10 },
    coklat: { name: 'Coklat', icon: '', price: 1_500,  love: 35 },
    boneka: { name: 'Boneka', icon: '', price: 5_000,  love: 120 },
    cincin: { name: 'Cincin', icon: '💍', price: 25_000, love: 700 }
}

export const PENDING_TTL = MS.HOUR
export const DATE_COOLDOWN = 20 * MS.HOUR
export const MILESTONES = [30, 100, 180, 365, 500, 730, 1000]

export const fmt = (n) => Math.floor(Number(n) || 0).toLocaleString('id-ID')
export const tag = (jid) => '@' + jidNumber(jid)
export const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a

export function formatDuration(ms) {
    if (!ms || ms < 60_000) return 'Baru jadian'
    const hari = Math.floor(ms / MS.DAY)
    const jam = Math.floor((ms % MS.DAY) / MS.HOUR)
    const menit = Math.floor((ms % MS.HOUR) / 60_000)
    const out = []
    if (hari) out.push(`${hari} Hari`)
    if (jam) out.push(`${jam} Jam`)
    if (!hari && menit) out.push(`${menit} Menit`)
    return out.join(' ') || 'Baru jadian'
}

export const formatRemaining = (ms) => {
    const h = Math.floor(ms / MS.HOUR)
    const m = Math.ceil((ms % MS.HOUR) / 60_000)
    return h ? `${h} jam ${m} menit` : `${m} menit`
}

export function parseAmount(input, max = 0) {
    const s = String(input || '').toLowerCase().replace(/[.,_\s]/g, '')
    if (s === 'all' || s === 'semua') return Math.floor(max)
    const m = s.match(/^(\d+)(k|rb|jt)?$/)
    if (!m) return 0
    const n = Number(m[1]) * (m[2] === 'jt' ? 1_000_000 : m[2] ? 1000 : 1)
    return Number.isSafeInteger(n) ? n : 0
}

export function loveBar(love, size = 10) {
    const steps = [0, 150, 600, 1500, 4000]
    const next = steps.find(v => v > love) ?? steps[steps.length - 1]
    const prev = [...steps].reverse().find(v => v <= love) ?? 0
    const ratio = next === prev ? 1 : Math.min(1, (love - prev) / (next - prev))
    const fill = Math.round(ratio * size)
    return '█'.repeat(fill) + '░'.repeat(size - fill)
}

export function funStore() {
    if (!global.db) throw new Error('Database belum siap')
    const existed = !!global.db.fun
    const fun = global.db.fun || {}
    fun.pacar ||= {}
    fun.tembak ||= {}
    fun.couple ||= {}
    if (!existed) global.db.fun = fun
    return fun
}

export function rpgUser(jid) {
    const users = rpgStore().users
    if (!users[jid]) users[jid] = { money: 0, exp: 0, limit: defaultLimit() }
    const u = users[jid]
    if (!Number.isFinite(Number(u.money))) u.money = 0
    return u
}

export function senderNums(m) {
    const out = new Set()
    const add = (j) => { const n = jidNumber(j); if (n) out.add(n) }
    add(m?.sender)
    try { add(Object.getPrototypeOf(m)?.sender) } catch {}
    return [...out]
}

export const pairKey = (a, b) => [a, b].sort().join('_')

export const newRecord = (since) => ({
    since, status: 'pacaran', love: 0, tabungan: 0, kontribusi: {},
    date: {}, comboAt: 0, cd: {}, cheat: {}, annivSent: {}, bday: {},
    acct: {}, chat: '', lamar: null, tarik: null
})

function migrateLegacy(fun, jid) {
    const users = rpgStore().users
    const old = users[jid]?.relationship
    const partner = old?.pasangan
    if (!partner) return null

    const back = users[partner]?.relationship
    const clear = (u) => { if (u?.relationship) u.relationship = { pasangan: '', pending: '', dari: '', sejak: 0 } }

    if (!back || back.pasangan !== jid) { clear(users[jid]); return null }

    const a = jidNumber(jid), b = jidNumber(partner)
    if (fun.pacar[a] || fun.pacar[b]) return null

    const since = old.sejak || Date.now()
    fun.pacar[a] = { with: partner, since }
    fun.pacar[b] = { with: jid, since }
    clear(users[jid]); clear(users[partner])
    return { num: a, entry: fun.pacar[a] }
}

export function getCouple(m, { touch = true } = {}) {
    const fun = funStore()
    let hit = null
    for (const n of senderNums(m)) {
        if (fun.pacar[n]) { hit = { num: n, entry: fun.pacar[n] }; break }
    }
    if (!hit) hit = migrateLegacy(fun, m.sender)
    if (!hit) return null

    const pNum = jidNumber(hit.entry.with)
    const back = fun.pacar[pNum]
    if (!back || jidNumber(back.with) !== hit.num) {
        delete fun.pacar[hit.num]
        return null
    }

    const key = pairKey(hit.num, pNum)
    let rec = fun.couple[key]
    if (!rec || rec.since !== hit.entry.since) rec = fun.couple[key] = newRecord(hit.entry.since)

    if (touch) {
        if (m.sender && !isLidJid(m.sender)) rec.acct[hit.num] = m.sender
        if (m.isGroup && m.chat) rec.chat = m.chat
    }
    return { fun, key, rec, meNum: hit.num, pNum, me: m.sender, partner: hit.entry.with, since: hit.entry.since }
}

export async function partnerJid(sock, c) {
    const known = c.rec.acct[c.pNum]
    if (known) return known
    const p = c.partner
    if (isLidJid(p)) {
        const n = await resolvePhone(sock, p).catch(() => null)
        if (n) {
            const pn = `${n}@s.whatsapp.net`
            c.rec.acct[c.pNum] = pn
            return pn
        }
    }
    return p
}

export const statusOf = (rec) => LEVELS[rec.status] || LEVELS.pacaran

export function settleBreakup(fun, numA, entry) {
    const numB = jidNumber(entry.with)
    const key = pairKey(numA, numB)
    const rec = fun.couple?.[key]
    if (!rec) return null
    delete fun.couple[key]
    if (rec.since !== entry.since) return null

    const total = Math.floor(rec.tabungan || 0)
    if (total > 0) {
        const half = Math.floor(total / 2)
        const jidA = rec.acct?.[numA] || `${numA}@s.whatsapp.net`
        const jidB = rec.acct?.[numB] || `${numB}@s.whatsapp.net`
        rpgUser(jidA).money += half
        rpgUser(jidB).money += total - half
    }
    return { rec, refund: total }
}

export function endCouple(fun, numA) {
    const entry = fun.pacar[numA]
    if (!entry) return null
    const res = settleBreakup(fun, numA, entry)
    const numB = jidNumber(entry.with)
    delete fun.pacar[numA]
    if (fun.pacar[numB] && jidNumber(fun.pacar[numB].with) === numA) delete fun.pacar[numB]
    return { entry, refund: res?.refund || 0 }
}

export function numsForJid(fun, jid) {
    const out = new Set([jidNumber(jid)])
    for (const rec of Object.values(fun.couple || {})) {
        for (const [num, pn] of Object.entries(rec.acct || {})) {
            if (pn === jid) out.add(num)
        }
    }
    return [...out]
}

export function linkCouple(fun, jidA, jidB) {
    for (const j of [jidA, jidB]) {
        for (const n of numsForJid(fun, j)) if (fun.pacar[n]) endCouple(fun, n)
    }
    const since = Date.now()
    fun.pacar[jidNumber(jidA)] = { with: jidB, since }
    fun.pacar[jidNumber(jidB)] = { with: jidA, since }
    return since
}

export const say = (conn, m, text, mentions = []) =>
    conn.reply(m.chat, text, m, { mentions })

export function pickMilestone(days, sent) {
    const cands = new Set(MILESTONES)
    for (let y = 3; y * 365 <= days; y++) cands.add(y * 365)
    return [...cands]
        .filter(d => d <= days && days - d <= 3 && !sent[d])
        .sort((a, b) => b - a)[0] || null
}

export function milestoneLabel(d) {
    if (d % 365 === 0) return `${d / 365} tahun`
    return `${d} hari`
}

export function findBirthday(rec, num) {
    const users = rpgStore().users
    const keys = [rec.acct?.[num], `${num}@s.whatsapp.net`].filter(Boolean)
    for (const k of keys) {
        const b = users[k]?.birthday
        if (b) {
            const [d, mo] = String(b).split('-').map(Number)
            if (d && mo) return { d, mo }
        }
    }
    return null
}

export async function deliver(sock, rec, recipients, text, mentions) {
    if (rec.chat) {
        const ok = await sock.sendMessage(rec.chat, { text, mentions }).then(() => true).catch(() => false)
        if (ok) return true
        rec.chat = ''
    }
    let sent = false
    for (const to of recipients) {
        const ok = await sock.sendMessage(to, { text, mentions }).then(() => true).catch(() => false)
        sent = sent || ok
        await sleep(2000)
    }
    return sent
}
