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

import { wajibDaftarOn, wrapMessage, ensureUser, promptRegister, wrapPlugin, rpgStore, makeDefaultUser, funStore, endCouple } from '../../../../core/plugin-engine.js'
import { getMeta } from '../../../../platform/whatsapp/client.js'
import { MSG, cleanId, config, database, ext, getDatabase, inventoryView, isBadJid, keyFor, saveSoon, userView } from './rpg-core.js'


export function rpgPlugin(pluginConfig, handler, opts = {}) {
    const cfg = { ...pluginConfig, cooldown: pluginConfig.cooldown ?? 0 }
    const wantsGroup = /\b(groupMetadata|participants)\b/.test(Function.prototype.toString.call(handler))
    const run = async (m, ctx) => {
        const sock = ctx.sock
        const pm0 = await wrapMessage(sock, m)
        const sender = pm0.sender
        const mentioned = pm0.mentionedJid
        const quotedSender = pm0.quoted?.sender
        let groupMetadata
        if (wantsGroup && m.isGroup) {
            const meta = await getMeta(sock, ctx.jid || m.chat).catch(() => null)
            groupMetadata = meta
                ? { ...meta, participants: (meta.participants || []).map(x => ({ ...x, id: x.phoneNumber || x.id })) }
                : { id: ctx.jid || m.chat, participants: [] }
        }
        const pm = new Proxy(m, {
            get(t, p) {
                if (p === 'sender') return sender
                if (p === 'groupMetadata' && groupMetadata) return groupMetadata
                if (p === 'isAdmin') return !!ctx.isAdmin
                if (p === 'isBotAdmin') return !!ctx.isBotAdmin
                if (p === 'isOwner') return !!ctx.isOwner
                if (p === 'isPremium') return !!ctx.isPremium
                if (p === 'mentionedJid') return mentioned
                if (p === 'quoted' && t.quoted) {
                    return new Proxy(t.quoted, { get(q, k) { if (k === 'sender') return quotedSender; const v = Reflect.get(q, k); return typeof v === 'function' ? v.bind(q) : v } })
                }
                const v = Reflect.get(t, p)
                return typeof v === 'function' ? v.bind(t) : v
            }
        })

        const db = getDatabase()
        const flat = ensureUser({ sender, pushName: m.pushName })
        const user = userView(flat, cleanId(sender))
        const owner = !!ctx.isOwner
        const premium = !!ctx.isPremium || owner

        if (cfg.isEnabled === false) return ctx.reply('⚠️ Fitur ini sedang dinonaktifkan.')
        if (wajibDaftarOn() && !cfg.noRegister && !owner && !flat.registered) {
            const p = ctx.prefix || '.'
            return promptRegister(sock, m, ctx, p)
        }
        const cost = Number(cfg.energi) || 0
        if (cost > 0 && !owner && !premium && global.features?.useLimit !== false) {
            if ((Number(flat.limit) || 0) < cost) return ctx.reply(MSG.energiExceeded)
        }

        try {
            await handler(pm, { ...ctx, db, config, user, groupMetadata, participants: groupMetadata?.participants })
            if (cost > 0 && !owner && !premium && global.features?.useLimit !== false) flat.limit = Math.max(0, (Number(flat.limit) || 0) - cost)
            db.incrementStat('rpgCommands')
        } catch (e) {
            if (typeof e === 'string') return ctx.reply(e)
            if (e === false || e == null) return
            console.error(`[RPG] error pada command "${ctx.command}":`, e)
            return ctx.reply('⚠️ Terjadi kesalahan saat menjalankan perintah ini, coba lagi nanti.')
        } finally {
            saveSoon()
        }
    }
    const plugin = wrapPlugin(cfg, run)
    plugin.tags = [opts.tag || 'rpg']
    return plugin
}

const GAME_DEFAULT = () => ({ rpg: {}, guild: {}, uno: {}, gaple: {}, koboy: {}, catur: {}, arcade: {}, crypto: {}, clangame: {}, judibola: {}, bankCentral: 0, market: [], partyList: {}, mailbox: {} })
let gameFallback = null

export function game() {
    let g
    try { g = ext().game } catch { g = (gameFallback ||= {}) }
    const def = GAME_DEFAULT()
    for (const k of Object.keys(def)) if (g[k] === undefined || typeof g[k] !== typeof def[k]) g[k] = def[k]
    return g
}

export function live(getter) {
    return new Proxy({}, {
        get: (_, p) => { const o = getter(); const v = Reflect.get(o, p); return typeof v === 'function' ? v.bind(o) : v },
        set: (_, p, v) => Reflect.set(getter(), p, v),
        has: (_, p) => p in getter(),
        deleteProperty: (_, p) => Reflect.deleteProperty(getter(), p),
        ownKeys: () => Reflect.ownKeys(getter()),
        getOwnPropertyDescriptor: (_, p) => {
            const d = Reflect.getOwnPropertyDescriptor(getter(), p)
            return d ? { ...d, configurable: true } : undefined
        },
        defineProperty: (_, p, d) => Reflect.defineProperty(getter(), p, d)
    })
}

Object.defineProperty(global, 'market', {
    get: () => sharedMarket().list,
    set: (v) => { sharedMarket().list = Array.isArray(v) ? v : []; saveSoon() },
    configurable: true,
    enumerable: true
})
for (const key of ['bankCentral', 'partyList', 'mailbox']) {
    Object.defineProperty(global, key, {
        get: () => game()[key],
        set: (v) => { game()[key] = v; saveSoon() },
        configurable: true,
        enumerable: true
    })
}

const RPG_LINK = { coin: 'money', bank: 'bank', exp: 'exp', level: 'level', hp: 'health', maxHp: 'maxhealth', stamina: 'stamina', mana: 'mana', weapon: 'equipWeapon', armor: 'equipArmor', inv: '__inv', guild: '__guild', mount: 'mountName', huntCooldown: 'lasthunt', dailyCooldown: 'lastclaim' }
const RPG_LINK_DEFAULT = { coin: 0, bank: 0, exp: 0, level: 1, hp: 100, maxHp: 100, stamina: 100, mana: 50, weapon: '', armor: '', inv: [], guild: null, mount: '', huntCooldown: 0, dailyCooldown: 0 }

const invList = (flat) => {
    const view = inventoryView(flat)
    const out = []
    for (const name of Object.keys(view)) {
        const n = Math.floor(Number(view[name]))
        if (Number.isFinite(n) && n > 0) for (let i = 0; i < Math.min(n, 5000); i++) out.push(name)
    }
    return out
}
const invWrite = (flat, list) => {
    const view = inventoryView(flat)
    const counts = new Map()
    for (const it of list) {
        if (typeof it !== 'string' || !it) continue
        counts.set(it, (counts.get(it) || 0) + 1)
    }
    for (const name of Object.keys(view)) if (!counts.has(name)) delete view[name]
    for (const [name, n] of counts) view[name] = n
    saveSoon()
}
const invArrayView = (flat) => {
    const arr = invList(flat)
    return new Proxy(arr, {
        set(t, p, v) { const r = Reflect.set(t, p, v); if (typeof p !== 'symbol') invWrite(flat, t); return r },
        deleteProperty(t, p) { const r = Reflect.deleteProperty(t, p); invWrite(flat, t); return r }
    })
}
const rpgViews = new WeakMap()
const rpgViewRaw = new WeakMap()
const pnKey = (id) => keyFor(cleanId(id))

export const flatByNumber = (num) => { try { return rpgStore().users[pnKey(String(num).includes('@') ? num : `${num}@s.whatsapp.net`)] } catch { return undefined } }
export const invGet = (flat, name) => {
    const view = inventoryView(flat)
    const key = Object.keys(view).find(k => k.toLowerCase() === String(name).toLowerCase())
    return key ? Math.floor(Number(view[key]) || 0) : 0
}
export const invAdd = (flat, name, n) => {
    const view = inventoryView(flat)
    const key = Object.keys(view).find(k => k.toLowerCase() === String(name).toLowerCase()) || String(name)
    const now = Math.max(0, Math.floor(Number(view[key]) || 0) + Math.floor(Number(n) || 0))
    if (now > 0) view[key] = now; else delete view[key]
    saveSoon()
    return now
}

export function sharedMarket() {
    const f = (global.db.fitur ||= {})
    const m = (f.market ||= { seq: 0, list: [] })
    if (!Array.isArray(m.list)) m.list = []
    const legacy = game().market
    if (Array.isArray(legacy) && legacy.length) { m.list.push(...legacy.splice(0)); }
    for (const e of m.list) {
        if (!e.id) e.id = ++m.seq
        if (!e.qty) e.qty = 1
        if (!e.at) e.at = Date.now()
        if (e.harga === undefined && e.price !== undefined) e.harga = e.price
    }
    m.seq = Math.max(m.seq || 0, ...m.list.map(e => e.id || 0))
    return m
}
const numOr0 = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0)

function flatPeek(id) {
    try { return rpgStore().users[pnKey(id)] } catch { return undefined }
}

function flatEnsure(id, rec) {
    const users = rpgStore().users
    const key = pnKey(id)
    let flat = users[key]
    let created = false
    if (!flat) {
        flat = users[key] = makeDefaultUser(rec?.name || cleanId(id))
        created = true
    }
    if (rec && !rec._linked) {
        rec._pre = { coin: rec.coin, bank: rec.bank, exp: rec.exp, level: rec.level, hp: rec.hp, maxHp: rec.maxHp, weapon: rec.weapon, armor: rec.armor, inv: Array.isArray(rec.inv) ? [...rec.inv] : [] }
        if (Array.isArray(rec.inv) && rec.inv.length) invWrite(flat, [...invList(flat), ...rec.inv])
        if (rec.weapon && !flat.equipWeapon) flat.equipWeapon = rec.weapon
        if (rec.armor && !flat.equipArmor) flat.equipArmor = rec.armor
        if (Number.isFinite(Number(rec.stamina)) && flat.stamina === undefined) flat.stamina = Number(rec.stamina)
        if (Number.isFinite(Number(rec.mana)) && flat.mana === undefined) flat.mana = Number(rec.mana)
        if (typeof rec.guild === 'string' && rec.guild && !flat.guildName) { flat.guildName = rec.guild; flat.guild = true }
        if (rec.mount && !flat.mountName) flat.mountName = rec.mount
        flat.lasthunt = Math.max(numOr0(flat.lasthunt), numOr0(rec.huntCooldown))
        flat.lastclaim = Math.max(numOr0(flat.lastclaim), numOr0(rec.dailyCooldown))
        flat.money = numOr0(flat.money) + (created ? numOr0(rec.coin) : Math.max(0, numOr0(rec.coin) - 100))
        flat.bank = numOr0(flat.bank) + numOr0(rec.bank)
        flat.exp = numOr0(flat.exp) + numOr0(rec.exp)
        if (created && Number(rec.level) > 1) flat.level = Number(rec.level)
        for (const k of Object.keys(RPG_LINK)) delete rec[k]
        rec._linked = true
        saveSoon()
    }
    return flat
}

function rpgLinked(id, rec) {
    if (!rec || typeof rec !== 'object' || Array.isArray(rec) || isBadJid(id)) return rec
    if (rpgViews.has(rec)) return rpgViews.get(rec)
    const view = new Proxy(rec, {
        get(t, p) {
            if (typeof p === 'symbol') return Reflect.get(t, p)
            const k = RPG_LINK[p]
            if (!k) return t[p]
            let flat = flatPeek(id)
            if (!flat) return t[p] ?? RPG_LINK_DEFAULT[p]
            if (!t._linked) flatEnsure(id, t)
            if (k === '__inv') return invArrayView(flat)
            if (k === '__guild') return flat.guildName || null
            const v = flat[k]
            return v === undefined || v === null ? RPG_LINK_DEFAULT[p] : v
        },
        set(t, p, v) {
            const k = RPG_LINK[p]
            if (!k) { t[p] = v; saveSoon(); return true }
            if (k === '__inv') { invWrite(flatEnsure(id, t), Array.isArray(v) ? [...v] : []); return true }
            if (k === '__guild') { const f = flatEnsure(id, t); f.guildName = v || ''; f.guild = !!v; saveSoon(); return true }
            flatEnsure(id, t)[k] = v
            saveSoon()
            return true
        },
        has(t, p) { return p in RPG_LINK || p in t },
        ownKeys(t) { return [...new Set([...Reflect.ownKeys(t), ...Object.keys(RPG_LINK)])] },
        getOwnPropertyDescriptor(t, p) {
            if (p in RPG_LINK) return { value: this.get(t, p), writable: true, enumerable: true, configurable: true }
            return Reflect.getOwnPropertyDescriptor(t, p)
        },
        deleteProperty(t, p) { delete t[p]; saveSoon(); return true }
    })
    rpgViews.set(rec, view)
    rpgViewRaw.set(view, rec)
    return view
}

const rpgRoot = () => game().rpg
export const rpgDb = new Proxy({}, {
    get: (_, p) => {
        const o = rpgRoot()
        const v = Reflect.get(o, p)
        if (typeof p === 'string' && v && typeof v === 'object' && !Array.isArray(v)) return rpgLinked(p, v)
        return typeof v === 'function' ? v.bind(o) : v
    },
    set: (_, p, v) => Reflect.set(rpgRoot(), p, (v && rpgViewRaw.get(v)) || v),
    has: (_, p) => p in rpgRoot(),
    deleteProperty: (_, p) => Reflect.deleteProperty(rpgRoot(), p),
    ownKeys: () => Reflect.ownKeys(rpgRoot()),
    getOwnPropertyDescriptor: (_, p) => {
        const d = Reflect.getOwnPropertyDescriptor(rpgRoot(), p)
        return d ? { ...d, configurable: true } : undefined
    },
    defineProperty: (_, p, d) => Reflect.defineProperty(rpgRoot(), p, d)
})
export const saveRpg = () => saveSoon()

export const rpgGuildDb = live(() => game().guild)
export const saveGuild = () => saveSoon()

export function initRpgUser(id, name = 'Petualang') {
    const db = game().rpg
    if (!db[id]) {
        db[id] = {
            name,
            coin: 100,
            exp: 0,
            maxExp: 100,
            level: 1,
            inv: [],
            weapon: '',
            armor: '',
            bank: 0,
            dailyCooldown: 0,
            workCooldown: 0,
            huntCooldown: 0,
            quest: { dailyDone: false }
        }
        saveSoon()
    }
    const u = db[id]
    if (!u._linked && !Array.isArray(u.inv)) u.inv = []
    if (!u._linked) {
        if (!Number.isFinite(Number(u.coin))) u.coin = 0
        if (!Number.isFinite(Number(u.maxExp))) u.maxExp = 100
    }
    u.quest ||= { dailyDone: false }
    if (name && name !== 'No Name' && (!u.name || u.name === 'Petualang')) u.name = name
    if (isBadJid(id)) return u
    flatEnsure(id, u)
    return rpgLinked(id, u)
}

export function wipeRpgData(jid) {
    const id = cleanId(jid)
    if (!id) return
    const same = (j) => cleanId(j) === id
    const rpg = game().rpg
    for (const k of Object.keys(rpg)) if (same(k)) delete rpg[k]
    const guilds = game().guild
    for (const [name, g] of Object.entries(guilds)) {
        if (!g || typeof g !== 'object') continue
        if (Array.isArray(g.members)) g.members = g.members.filter(j => !same(j))
        if (Array.isArray(g.officers)) g.officers = g.officers.filter(j => !same(j))
        if (g.leader && same(g.leader)) {
            if (g.members?.length) g.leader = g.members[0]
            else delete guilds[name]
        }
    }
    try {
        const clans = global.db?.fitur?.clan || {}
        for (const [key, c] of Object.entries(clans)) {
            if (!c || !Array.isArray(c.anggota)) continue
            c.anggota = c.anggota.filter(j => !same(j))
            if (!c.anggota.length) delete clans[key]
            else if (c.ketua && same(c.ketua)) c.ketua = c.anggota[0]
        }
    } catch { }
    try { const fun = funStore(); if (fun.pacar[id]) endCouple(fun, id) } catch { }
    try { const d = global.db?.dungeon?.users; if (d) delete d[id] } catch { }
    saveSoon()
}

export const bankCfg = {
    minAmount: 10,
    dailyTransferCap: 100000,
    interestRate: 0.02,
    loanInterest: 0.20,
    heistSuccess: 0.5,
    heistCut: 0.20,
    heistCooldownMs: 60 * 60 * 1000,
    insurancePremium: 250,
    insuranceCoverage: 0.5,
    feeRate: 0.01
}

export function ensureBankFields(u) {
    u.bank ??= 0
    u.loan ??= 0
    u.lastInterest ??= 0
    u.lastHeist ??= 0
    u.transferDay ??= 0
    u.transferUsed ??= 0
    u.insurance ??= false
    u.bankLog ??= []
    u.deposit ??= { amount: 0, until: 0 }
    u.escrow ??= null
}

export function todayKey() {
    const d = new Date()
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

export function pushLog(u, msg) {
    ensureBankFields(u)
    u.bankLog.unshift(`[${new Date().toLocaleString('id-ID')}] ${msg}`)
    if (u.bankLog.length > 20) u.bankLog.length = 20
}

export function isGuildLeaderOrOfficer(userId) {
    const u = rpgDb[userId]
    if (!u) return false
    if (u.isGuildLeader || u.isGuildOfficer) return true
    const gid = u.guild
    if (!gid) return false
    const g = game().guild[gid]
    if (!g) return false
    if (g.leader && g.leader === userId) return true
    if (Array.isArray(g.officers) && g.officers.includes(userId)) return true
    return false
}

const unoLive = live(() => game().uno)
const gapleLive = live(() => game().gaple)
const gameSlot = (key, view) => (data) => {
    const cur = game()[key]
    if (data && data !== cur && data !== view) {
        for (const k of Object.keys(cur)) delete cur[k]
        Object.assign(cur, data)
    }
    saveSoon()
}
export const arcadeDb = live(() => game().arcade)
export const readUnoGameData = () => unoLive
export const writeUnoGameData = gameSlot('uno', unoLive)
export const readGapleGameData = () => gapleLive
export const writeGapleGameData = gameSlot('gaple', gapleLive)

export const fmt = (n) => Number(n || 0).toLocaleString('id-ID')

export function bgAddExp(jid, amount) { try { database.updateExp(jid, amount) } catch { } }
export const bgCoin = (jid) => Number(initRpgUser(jid).coin) || 0
export const bgAddCoin = (jid, n) => { const u = initRpgUser(jid); u.coin = Math.max(0, Math.floor((Number(u.coin) || 0) + n)) }
export const bgRefundAll = (g) => { if (g.bet) for (const p of g.players) bgAddCoin(p.id, g.bet) }

export function hms(ms) {
    const s = Math.max(0, Math.ceil(Number(ms) / 1000) || 0)
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), d = s % 60
    return [h && `${h} jam`, m && `${m} menit`, `${d} detik`].filter(Boolean).join(' ')
}
export const msToTime = hms

export const pickRandom = (list) => list[Math.floor(list.length * Math.random())]
export const randomNumber = (min, max = null) => {
    if (max === null) { max = min; min = 0 }
    return Math.floor(Math.random() * (max - min + 1)) + min
}
export function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
}
export const delay = (ms) => new Promise(r => setTimeout(r, ms))

let genshinMod = null
export async function loadGenshin() {
    if (genshinMod) return genshinMod
    const mod = await import('genshin-db')
    genshinMod = mod.default && typeof mod.default.characters === 'function' ? mod.default : mod
    return genshinMod
}
