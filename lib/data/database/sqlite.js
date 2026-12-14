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

import fs from 'fs'
import { isDeepStrictEqual } from 'util'
import path from 'path'
import { DB_DIR, DB_FILES, DB_SUB, SQLITE_FILE, _require, betterSqliteOk, fileMtime, fileOf, fileSize, forcedJson, hashOf, isPlain, isSplittable, nodeSqliteOk, onlyRegistered, ownVal, pathOf, rowKey, splitDepth, sqStat } from './db-files.js'
import { dirWritable, snapshot } from './persistence.js'


export let backend = null
export const setBackend = (v) => { backend = v }
export let S = null
export let pendingDb = null
let sqTimer = null
let sqFirst = 0
let sqErrLog = 0

function findEngine() {
    if (forcedJson()) return null
    const emit = process.emitWarning
    process.emitWarning = (w, ...a) => (/sqlite/i.test(String(w?.message || w)) ? undefined : emit.call(process, w, ...a))
    try {
        const { DatabaseSync } = _require('node:sqlite')
        return { name: 'node:sqlite', open: (f) => new DatabaseSync(f) }
    } catch {} finally { process.emitWarning = emit }
    try {
        const Database = _require('better-sqlite3')
        return { name: 'better-sqlite3', open: (f) => new Database(f) }
    } catch {}
    return null
}

export function openSqlite() {
    if (S) return S
    const engine = findEngine()
    if (!engine) {
        if (fs.existsSync(SQLITE_FILE)) {
            throw new Error(`${SQLITE_FILE} sudah ada, tetapi mesin SQLite tidak tersedia${forcedJson() ? ' (global.dbEngine = "json")' : ''}. Pakai Node.js 22.13+ atau jalankan: npm i better-sqlite3 (atau pindahkan file itu kalau memang mau kembali ke JSON).`)
        }
        return null
    }
    let db
    try {
        db = engine.open(SQLITE_FILE)
        db.exec('PRAGMA journal_mode = WAL')
        db.exec('PRAGMA synchronous = NORMAL')
        db.exec('PRAGMA busy_timeout = 5000')
        db.exec('CREATE TABLE IF NOT EXISTS kv (f TEXT NOT NULL, p TEXT NOT NULL, t TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY (f, p)) WITHOUT ROWID')
    } catch (e) {
        throw new Error(`Gagal membuka ${SQLITE_FILE}: ${e.message}. File tidak diubah. Pulihkan dari backup (.restoredb) atau pindahkan file itu lalu jalankan ulang.`)
    }
    S = {
        engine: engine.name,
        db,
        hashes: new Map(),
        up: db.prepare('INSERT INTO kv (f, p, t, v) VALUES (?, ?, ?, ?) ON CONFLICT (f, p) DO UPDATE SET t = excluded.t, v = excluded.v'),
        del: db.prepare('DELETE FROM kv WHERE f = ? AND p = ?')
    }
    return S
}

function flatten(f, node, p, out) {
    if (node === undefined || typeof node === 'function') return
    if (isSplittable(node) && p.length < splitDepth(p)) {
        if (p.length) { const ps = JSON.stringify(p); out.set(rowKey(f, ps), { f, p: ps, t: 'o', v: '' }) }
        for (const [k, v] of Object.entries(node)) flatten(f, v, [...p, k], out)
        return
    }
    const v = JSON.stringify(node)
    if (v === undefined) return
    const ps = JSON.stringify(p)
    out.set(rowKey(f, ps), { f, p: ps, t: 'v', v })
}

function buildTree(list) {
    const items = []
    for (const r of list) {
        let p
        try { p = JSON.parse(r.p) } catch { continue }
        if (Array.isArray(p) && p.length) items.push({ p, r })
    }
    items.sort((a, b) => a.p.length - b.p.length)
    const root = {}
    for (const { p, r } of items) {
        let cur = root
        for (let i = 0; i < p.length - 1 && cur; i++) cur = ownVal(cur, p[i])
        if (!isPlain(cur)) continue
        let val
        if (r.t === 'o') val = {}
        else { try { val = JSON.parse(r.v) } catch { continue } }
        Object.defineProperty(cur, p[p.length - 1], { value: val, writable: true, enumerable: true, configurable: true })
    }
    return root
}

export function sqliteLoadAll() {
    const rows = S.db.prepare('SELECT f, p, t, v FROM kv').all()
    S.hashes.clear()
    if (!rows.length) return null
    const byFile = {}
    for (const r of rows) {
        S.hashes.set(rowKey(r.f, r.p), hashOf(r.t + r.v))
        ;(byFile[r.f] ||= []).push(r)
    }
    const out = {}
    for (const [f, list] of Object.entries(byFile)) out[f] = buildTree(list)
    return out
}

function sqliteFlushNow(db) {
    const t0 = Date.now()
    const rows = new Map()
    for (const name of Object.keys(DB_FILES)) {
        const { _meta, ...j } = snapshot(name, db)
        flatten(name, j, [], rows)
    }
    const ups = []
    for (const [key, r] of rows) {
        const h = hashOf(r.t + r.v)
        if (S.hashes.get(key) !== h) ups.push([key, r, h])
    }
    const dels = []
    for (const key of S.hashes.keys()) if (!rows.has(key)) dels.push(key)
    if (!ups.length && !dels.length) return

    S.db.exec('BEGIN IMMEDIATE')
    try {
        for (const [, r] of ups) S.up.run(r.f, r.p, r.t, r.v)
        for (const key of dels) { const i = key.indexOf('\u0000'); S.del.run(key.slice(0, i), key.slice(i + 1)) }
        S.db.exec('COMMIT')
    } catch (e) {
        try { S.db.exec('ROLLBACK') } catch {}
        throw e
    }
    for (const [key, , h] of ups) S.hashes.set(key, h)
    for (const key of dels) S.hashes.delete(key)
    sqStat.flushes++
    sqStat.lastOkAt = Date.now()
    sqStat.lastMs = sqStat.lastOkAt - t0
    sqStat.lastUp = ups.length
    sqStat.lastDel = dels.length
}

export function scheduleSqlite(db, { delay = 800, maxWait = 4000 } = {}) {
    pendingDb = db
    const now = Date.now()
    if (!sqFirst) sqFirst = now
    clearTimeout(sqTimer)
    sqTimer = setTimeout(flushSqlite, Math.max(0, Math.min(delay, sqFirst + maxWait - now)))
}

export function flushSqlite() {
    clearTimeout(sqTimer)
    sqTimer = null
    sqFirst = 0
    const db = pendingDb
    pendingDb = null
    if (!db || backend !== 'sqlite') return
    try {
        sqliteFlushNow(db)
    } catch (e) {
        const now = Date.now()
        sqStat.errors++
        sqStat.lastErr = String(e?.message || e).slice(0, 200)
        sqStat.lastErrAt = now
        if (now - sqErrLog > 60_000) { sqErrLog = now; console.error('[ DB ] gagal menyimpan ke SQLite (dicoba lagi sebentar lagi):', e.message) }
        scheduleSqlite(db, { delay: 5000, maxWait: 5000 })
    }
}

function sqliteMatches(db) {
    const back = sqliteLoadAll() || {}
    for (const name of Object.keys(DB_FILES)) {
        const { _meta, ...want } = snapshot(name, db)
        if (!isDeepStrictEqual(JSON.parse(JSON.stringify(want)), back[name] || {})) return false
    }
    return true
}

export function migrateJsonToSqlite(db) {
    sqliteFlushNow(db)
    if (!sqliteMatches(db)) throw new Error('hasil verifikasi tidak sama dengan data asli')
    const stamp = Date.now()
    let moved = 0
    for (const name of Object.keys(DB_FILES)) {
        const f = pathOf(name)
        if (!fs.existsSync(f)) continue
        try {
            fs.mkdirSync(DB_SUB.backup, { recursive: true })
            fs.renameSync(f, path.join(DB_SUB.backup, `${path.basename(f)}.sebelum-sqlite-${stamp}`))
            moved++
        } catch (e) { console.error(`[ DB ] gagal mengarsipkan ${f}:`, e.message) }
    }
    return moved
}

export function dbJsonFiles(db = global.db) {
    return Object.entries(DB_FILES).map(([name, { file, space }]) => ({
        name, file, json: JSON.stringify(snapshot(name, db), null, space || undefined)
    }))
}

export function dbDiskSizes() {
    const size = (f) => { try { return fs.statSync(f).size } catch { return 0 } }
    if (backend === 'sqlite') return [{ name: 'sqlite', file: path.basename(SQLITE_FILE), size: size(SQLITE_FILE) + size(`${SQLITE_FILE}-wal`) }]
    return Object.entries(DB_FILES).map(([name, { file }]) => ({ name, file, size: size(path.join(DB_DIR, file)) }))
}
const pragma = (name) => {
    try {
        const r = S.db.prepare(`PRAGMA ${name}`).get()
        return r ? Object.values(r)[0] : null
    } catch { return null }
}

export function sqliteInfo() {
    const out = {
        backend: backend || 'belum dimuat',
        engineSetting: String(global.dbEngine || 'sqlite'),
        wajibDaftar: onlyRegistered(),
        node: process.version,
        nodeSqlite: nodeSqliteOk(),
        betterSqlite: betterSqliteOk(),
        dir: path.resolve(DB_DIR),
        dirWritable: dirWritable(DB_DIR),
        file: SQLITE_FILE,
        fileSize: fileSize(SQLITE_FILE),
        walSize: fileSize(`${SQLITE_FILE}-wal`),
        shmSize: fileSize(`${SQLITE_FILE}-shm`),
        fileMtime: fileMtime(SQLITE_FILE),
        pendingWrite: !!pendingDb,
        stat: { ...sqStat },
        jsonFiles: Object.entries(DB_FILES).map(([name, { file }]) => {
            const f = path.join(DB_DIR, file)
            return { name, file, size: fileSize(f), mtime: fileMtime(f) }
        }),
        archived: [],
        engine: null,
        pragmas: null,
        tables: [],
        perFile: [],
        totalRows: 0,
        memory: Object.entries(DB_FILES).map(([name]) => ({
            name,
            keys: Object.keys(global.db || {}).filter((k) => fileOf(k) === name).length
        }))
    }
    try {
        if (fs.existsSync(DB_SUB.backup)) {
            out.archived = fs.readdirSync(DB_SUB.backup)
                .filter((n) => /sebelum-sqlite/.test(n))
                .map((n) => ({ name: n, size: fileSize(path.join(DB_SUB.backup, n)) }))
        }
    } catch {}
    if (backend !== 'sqlite' || !S) return out
    out.engine = S.engine
    out.pragmas = {
        journal_mode: pragma('journal_mode'),
        synchronous: pragma('synchronous'),
        busy_timeout: pragma('busy_timeout'),
        page_size: pragma('page_size'),
        page_count: pragma('page_count'),
        freelist_count: pragma('freelist_count'),
        encoding: pragma('encoding'),
        user_version: pragma('user_version'),
        wal_autocheckpoint: pragma('wal_autocheckpoint')
    }
    try {
        out.tables = S.db.prepare("SELECT name, type FROM sqlite_master WHERE type IN ('table','index') ORDER BY type, name").all()
        out.perFile = S.db.prepare('SELECT f, COUNT(*) AS rows, COALESCE(SUM(LENGTH(v)), 0) AS bytes FROM kv GROUP BY f ORDER BY f').all()
        out.totalRows = out.perFile.reduce((a, r) => a + Number(r.rows), 0)
    } catch (e) { out.queryError = e.message }
    out.hashRows = S.hashes.size
    return out
}

export function sqliteBiggest(limit = 10) {
    if (backend !== 'sqlite' || !S) return []
    return S.db.prepare('SELECT f, p, LENGTH(v) AS bytes FROM kv ORDER BY bytes DESC LIMIT ?').all(Math.max(1, Math.min(30, limit | 0 || 10)))
}

export function sqliteGroups() {
    if (backend !== 'sqlite' || !S) return []
    const rows = S.db.prepare('SELECT f, p, LENGTH(v) AS bytes FROM kv').all()
    const agg = new Map()
    for (const r of rows) {
        let top = '?'
        try { top = JSON.parse(r.p)[0] ?? '(root)' } catch {}
        const k = `${r.f}.${top}`
        const a = agg.get(k) || { key: k, rows: 0, bytes: 0 }
        a.rows++
        a.bytes += Number(r.bytes) || 0
        agg.set(k, a)
    }
    return [...agg.values()].sort((a, b) => b.bytes - a.bytes)
}

export function sqliteIntegrity(full = false) {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite tidak aktif')
    const t0 = Date.now()
    const rows = S.db.prepare(`PRAGMA ${full ? 'integrity_check' : 'quick_check'}`).all()
    const res = rows.map((r) => String(Object.values(r)[0]))
    return { ok: res.length === 1 && res[0] === 'ok', result: res.slice(0, 10), ms: Date.now() - t0, mode: full ? 'integrity_check' : 'quick_check' }
}

export function sqliteVerify(db = global.db) {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite tidak aktif')
    const t0 = Date.now()
    if (pendingDb) flushSqlite()
    const sama = sqliteMatches(db)
    return { sama, ms: Date.now() - t0 }
}

export function sqliteFlushForce(db = global.db) {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite tidak aktif')
    const t0 = Date.now()
    sqliteFlushNow(db)
    return { ms: Date.now() - t0 }
}

export function sqliteCheckpoint() {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite tidak aktif')
    const before = fileSize(`${SQLITE_FILE}-wal`)
    const r = S.db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').get() || {}
    return { before, after: fileSize(`${SQLITE_FILE}-wal`), busy: r.busy, log: r.log, checkpointed: r.checkpointed }
}

export function sqliteVacuum() {
    if (backend !== 'sqlite' || !S) throw new Error('SQLite tidak aktif')
    if (pendingDb) flushSqlite()
    const before = fileSize(SQLITE_FILE) + fileSize(`${SQLITE_FILE}-wal`)
    S.db.exec('VACUUM')
    try { S.db.exec('PRAGMA optimize') } catch {}
    try { S.db.prepare('PRAGMA wal_checkpoint(TRUNCATE)').get() } catch {}
    const after = fileSize(SQLITE_FILE) + fileSize(`${SQLITE_FILE}-wal`)
    return { before, after }
}
