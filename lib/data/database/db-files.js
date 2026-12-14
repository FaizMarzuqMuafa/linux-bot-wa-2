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
import { SESSION_DIR } from '../../core/runtime.js'
import crypto from 'crypto'
import { createRequire } from 'module'
import { S, backend, flushSqlite, pendingDb } from './sqlite.js'

export const dbColor = (t) => `\x1b[38;2;255;201;163m${t}\x1b[0m`

export const DB_DIR = './database'
export const DB_SUB = {
    logs: path.join(DB_DIR, 'logs'),
    runtime: path.join(DB_DIR, 'runtime'),
    media: path.join(DB_DIR, 'media'),
    backup: path.join(DB_DIR, 'backup-lama'),
    tmp: path.join(DB_DIR, 'tmp'),
    cache: path.join(DB_DIR, 'cache')
}

function moveDirInto(from, to) {
    try {
        if (!fs.existsSync(from) || !fs.statSync(from).isDirectory()) return
        fs.mkdirSync(path.dirname(to), { recursive: true })
        if (!fs.existsSync(to)) {
            try { fs.renameSync(from, to); return } catch {}
        }
        fs.cpSync(from, to, { recursive: true, force: false })
        fs.rmSync(from, { recursive: true, force: true })
    } catch (e) { console.log(`[ INFO ] Gagal memindahkan folder ${from} ke ${to}: ${e.message}`) }
}

function migrateLegacyFolders() {
    const D = (...p) => path.join(DB_DIR, ...p)
    moveDirInto(D('session'), SESSION_DIR)
    moveDirInto('backup-session', D('backup-session'))
    moveDirInto('backup-db', D('backup-db'))
    moveDirInto('.file-backups', D('file-backups'))
    moveDirInto('.update-backups', D('update-backups'))
    moveDirInto(path.join('data', 'cache'), D('cache'))
    moveDirInto(path.join('assets', 'fonts', 'kalender'), D('assets', 'fonts', 'kalender'))
    moveDirInto(path.join('temp', 'clan_logo'), D('media', 'clan_logo'))
    moveDirInto('.yt-tmp', D('tmp', 'yt'))
    moveDirInto(path.join('storage', 'tmp'), D('tmp'))
    moveDirInto('tmp', D('tmp'))
    moveDirInto('temp', D('tmp'))
    for (const d of ['storage', path.join('assets', 'fonts'), 'assets', 'data']) {
        try { if (fs.existsSync(d) && !fs.readdirSync(d).length) fs.rmdirSync(d) } catch {}
    }
}
try { migrateLegacyFolders() } catch {}

export const DB_FILES = {
    bot: { file: 'bot.json', space: 2, desc: 'Inti bot: user, grup, premium, ban, owner, promosi, jadwal, afk, reminder, statistik, aktivitas' },
    rpg: { file: 'rpg.json', space: 2, desc: 'Semua data RPG: user rpg, game (rpg, guild, bank, market, party, uno, gaple), dungeon, pasangan, badge, clan, turnamen' },
    store: { file: 'store.json', space: 2, desc: 'Semua data toko: produk, order, donasi, sewa, sociabuzz, panel (penjualan panel, server, penjual, pembeli, aksi, peran, zanpanel), ledger (riwayat transaksi, pelanggan, donatur, uang masuk, rekap harian, arsip produk & sewa, log perubahan)' },
    tools: { file: 'tools.json', space: 2, desc: 'Utilitas: asisten harian, anime list, tebak, musik, sesi AI, peran panel' }
}

const ROUTE = {
    rpgData: 'rpg', dungeon: 'rpg', fun: 'rpg', kaguyaX: 'rpg',
    store: 'store', merchant: 'store', sewa: 'store', sociabuzz: 'store', ledger: 'store', panel: 'store',
    asisten: 'tools', animelist: 'tools', tebak: 'tools', musik: 'tools', musikuser: 'tools',
    aiSession: 'tools', panelRole: 'tools', ai: 'tools', userCreds: 'tools', nokosTraffic: 'tools',
    gemini: 'tools', geminiIds: 'tools', bota: 'tools', botaIds: 'tools', rstc: 'tools'
}
export const fileOf = (key) => ROUTE[key] || 'bot'
export const pathOf = (name) => path.join(DB_DIR, DB_FILES[name].file)

export const DEFAULTS = {
    bot: { users: {}, groups: {}, promosi: {}, autosw: {}, owners: [], premium: {}, banUsers: {}, reminders: [] },
    rpg: { rpgData: { users: {}, chats: {}, settings: {}, simulator: {} }, dungeon: { users: {}, world: null } },
    store: {
        store: { products: {}, orders: {}, seq: 0 },
        merchant: { seq: 0, donations: {}, seen: {} },
        sewa: { rentals: {}, orders: {}, seq: 0 },
        sociabuzz: { trx: {} },
        panel: { seq: 0, sales: {}, servers: {}, sellers: {}, customers: {}, actions: [], roleLog: [], zan: {} },
        ledger: {
            seq: 0,
            totals: { transaksi: 0, lunas: 0, omset: 0, byKind: {} },
            daily: {},
            transactions: {},
            index: {},
            customers: {},
            donors: {},
            incoming: {},
            products: {},
            rentals: {},
            events: []
        }
    },
    tools: { asisten: {}, animelist: { users: {} }, tebak: {}, musik: { tracks: [], manual: [] }, musikuser: { fav: {}, plays: {}, last: {} }, aiSession: {}, panelRole: { reseller: [], admin: [], pt: [], owner: [] }, nokosTraffic: { countries: {} }, gemini: {}, geminiIds: [], bota: {}, botaIds: [], rstc: {} }
}

const writers = new Map()
export const hashOf = (s) => crypto.createHash('md5').update(s).digest('hex')

async function flushOne(file) {
    const w = writers.get(file)
    if (!w) return
    w.timer = null
    w.first = 0
    if (w.writing) { w.dirty = true; return }
    w.writing = true
    try {
        const json = JSON.stringify(w.data, null, w.space || undefined)
        const h = hashOf(json)
        if (h === w.hash) return
        const tmp = `${file}.tmp`
        try {
            await fs.promises.writeFile(tmp, json)
            await fs.promises.rename(tmp, file)
        } catch (e) {
            if (e.code !== 'EACCES' && e.code !== 'EPERM') throw e
            await fs.promises.writeFile(file, json)
        }
        w.hash = h
    } catch (e) {
        console.error(`Gagal save ${file}:`, e.message)
    } finally {
        w.writing = false
        if (w.dirty) { w.dirty = false; flushOne(file) }
    }
}

export function scheduleJsonWrite(file, data, { delay = 800, maxWait = 4000, space = 0 } = {}) {
    let w = writers.get(file)
    if (!w) {
        w = { timer: null, first: 0, data, space, hash: '', writing: false, dirty: false }
        writers.set(file, w)
    }
    w.data = data
    w.space = space
    const now = Date.now()
    if (!w.first) w.first = now
    clearTimeout(w.timer)
    const wait = Math.max(0, Math.min(delay, w.first + maxWait - now))
    w.timer = setTimeout(() => flushOne(file), wait)
}
export const sqStat = { flushes: 0, lastOkAt: 0, lastMs: 0, lastUp: 0, lastDel: 0, errors: 0, lastErr: '', lastErrAt: 0, startedAt: Date.now() }
export const forcedJson = () => String(global.dbEngine || '').toLowerCase() === 'json'

export const rowKey = (f, p) => `${f}\u0000${p}`
export const splitDepth = (p) => (p[0] === 'users' ? 2 : 3)
export const isPlain = (v) => !!v && typeof v === 'object' && !Array.isArray(v)
export const isSplittable = (v) => {
    if (!isPlain(v) || typeof v.toJSON === 'function') return false
    const proto = Object.getPrototypeOf(v)
    return proto === Object.prototype || proto === null
}

export const ownVal = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined)

export const fileSize = (f) => { try { return fs.statSync(f).size } catch { return 0 } }
export const fileMtime = (f) => { try { return fs.statSync(f).mtimeMs } catch { return 0 } }
export const nodeSqliteOk = () => {
    const emit = process.emitWarning
    process.emitWarning = (w, ...a) => (/sqlite/i.test(String(w?.message || w)) ? undefined : emit.call(process, w, ...a))
    try { _require('node:sqlite'); return true } catch { return false } finally { process.emitWarning = emit }
}
export const betterSqliteOk = () => { try { _require('better-sqlite3'); return true } catch { return false } }

export const hooks = new Set()

export const metaOf = (name) => ({ file: DB_FILES[name].file, fungsi: DB_FILES[name].desc, updated: new Date().toISOString() })

const _OFF = new Set(['false', '0', 'off', 'no', 'nonaktif', 'mati'])
const _isOff = (v) => v === false || v === 0 || (typeof v === 'string' && _OFF.has(v.trim().toLowerCase()))
export const onlyRegistered = () => !(_isOff(global.daftar) || _isOff(global.daftar?.wajib) || _isOff(global.wajibdaftar))
export const isRegisteredUser = (u) => !!u && typeof u === 'object' && u.registered === true

export const USER_LAYOUT = {
    bot: { base: ['users'], tables: { premium: ['premium'], ban: ['banUsers'], afk: ['afk'] } },
    rpg: { base: ['rpgData', 'users'], tables: { dungeon: ['dungeon', 'users'], rpg_kaguya: ['rpgData', 'bridge', 'game', 'rpg'] } },
    tools: {
        base: null,
        tables: {
            anime: ['animelist', 'users'],
            musik_fav: ['musikuser', 'fav'],
            musik_terakhir: ['musikuser', 'last'],
            asisten: ['asisten'],
            gemini: ['gemini'],
            bota: ['bota']
        }
    },
    store: {
        base: null,
        tables: {
            pelanggan: ['ledger', 'customers'], donatur: ['ledger', 'donors'],
            pembeli_panel: ['panel', 'customers'], penjual_panel: ['panel', 'sellers']
        }
    }
}

export const rowId = (id) => (/^\d{5,}$/.test(id) ? `${id}@s.whatsapp.net` : id)
export const getPath = (o, p) => p.reduce((a, k) => (a == null ? undefined : a[k]), o)

export const LEGACY = [
    ['asisten.json', 'asisten'], ['activity.json', 'activity'], ['tebak.json', 'tebak'],
    ['animelist.json', 'animelist'], ['musik.json', 'musik'], ['musikuser.json', 'musikuser'],
    ['ai-session.json', 'aiSession'], ['panelrole.json', 'panelRole']
]

export const clone = (o) => JSON.parse(JSON.stringify(o))

export function flushAllSync() {
    if (pendingDb) flushSqlite()
    if (backend === 'sqlite' && S) { try { S.db.exec('PRAGMA wal_checkpoint(TRUNCATE)') } catch {} }
    for (const [file, w] of writers) {
        if (!w.timer && !w.dirty && !w.writing) continue
        clearTimeout(w.timer)
        w.timer = null
        try {
            const json = JSON.stringify(w.data, null, w.space || undefined)
            const h = hashOf(json)
            if (h !== w.hash) {
                const tmp = `${file}.sync.tmp`
                fs.writeFileSync(tmp, json)
                fs.renameSync(tmp, file)
                w.hash = h
            }
            w.dirty = false
        } catch {}
    }
}

export const SQLITE_FILE = path.join(DB_DIR, 'kaguya.db')
export const _require = createRequire(import.meta.url)
