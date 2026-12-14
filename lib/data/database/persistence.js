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
import path from 'path'
import { DB_DIR, DB_FILES, DB_SUB, DEFAULTS, LEGACY, SQLITE_FILE, USER_LAYOUT, clone, dbColor, fileOf, getPath, hooks, isPlain, isRegisteredUser, metaOf, onlyRegistered, pathOf, rowId, scheduleJsonWrite } from './db-files.js'
import { S, backend, setBackend, migrateJsonToSqlite, openSqlite, scheduleSqlite, sqliteLoadAll } from './sqlite.js'

let hookTimer = null

function registeredOnly(users) {
    const out = {}
    for (const [jid, u] of Object.entries(users || {})) if (isRegisteredUser(u)) out[jid] = u
    return out
}

function persistValue(key, value) {
    if (key === 'rpgData' && onlyRegistered() && value && typeof value === 'object' && value.users && typeof value.users === 'object') {
        return { ...value, users: registeredOnly(value.users) }
    }
    return value
}

function withoutPath(obj, p) {
    const out = { ...obj }
    if (p.length === 1) { delete out[p[0]]; return out }
    if (isPlain(out[p[0]])) out[p[0]] = withoutPath(out[p[0]], p.slice(1))
    return out
}

function withPath(obj, p, value) {
    const out = { ...obj }
    if (p.length === 1) { out[p[0]] = value; return out }
    out[p[0]] = withPath(isPlain(out[p[0]]) ? out[p[0]] : {}, p.slice(1), value)
    return out
}

function toDiskLayout(name, snap) {
    const L = USER_LAYOUT[name]
    if (!L) return snap

    let rest = snap
    const rows = {}
    const row = (id) => (rows[id] ||= {})

    const base = L.base ? getPath(snap, L.base) : null
    if (L.base && isPlain(base) && Object.values(base).every(isPlain)) {
        for (const [id, u] of Object.entries(base)) Object.assign(row(id), u)
        rest = withoutPath(rest, L.base)
    }

    for (const [field, path] of Object.entries(L.tables)) {
        const tbl = getPath(snap, path)
        if (!isPlain(tbl)) continue
        const entries = Object.entries(tbl).sort(([a], [b]) => (rowId(a) === a ? 0 : 1) - (rowId(b) === b ? 0 : 1))
        for (const [id, v] of entries) {
            let rid = rowId(id)
            if (rid !== id && rows[rid]?.extra && field in rows[rid].extra) rid = id
            const r = row(rid)
            ;(r.extra ||= {})[field] = v
            if (rid !== id) (r.extra.kunci ||= {})[field] = id
        }
        rest = withoutPath(rest, path)
    }

    const { _meta, ...others } = rest
    return { _meta, users: rows, ...others }
}

function fromDiskLayout(name, j) {
    const L = USER_LAYOUT[name]
    if (!L || !isPlain(j.users)) return j

    const rows = j.users
    let rest = { ...j }
    delete rest.users

    if (L.base) {
        const baseTbl = { ...(getPath(rest, L.base) || {}) }
        for (const [id, r] of Object.entries(rows)) {
            if (!isPlain(r)) continue
            const { extra, ...u } = r
            if (Object.keys(u).length) baseTbl[id] = u
        }
        rest = withPath(rest, L.base, baseTbl)
    }

    for (const [field, path] of Object.entries(L.tables)) {
        const tbl = { ...(getPath(rest, path) || {}) }
        let n = 0
        for (const [id, r] of Object.entries(rows)) {
            if (isPlain(r) && isPlain(r.extra) && field in r.extra) { tbl[r.extra.kunci?.[field] ?? id] = r.extra[field]; n++ }
        }
        if (n) rest = withPath(rest, path, tbl)
    }
    return rest
}

export function snapshot(name, db) {
    const out = { _meta: metaOf(name) }
    for (const k of Object.keys(db)) if (fileOf(k) === name) out[k] = persistValue(k, db[k])
    return toDiskLayout(name, out)
}

function writeAll(db) {
    if (backend === 'sqlite') return scheduleSqlite(db)
    for (const name of Object.keys(DB_FILES)) {
        scheduleJsonWrite(pathOf(name), { toJSON: () => snapshot(name, db) }, { space: DB_FILES[name].space })
    }
}

export function saveDB(db) {
    writeAll(db)
    if (hookTimer || !hooks.size) return
    hookTimer = setTimeout(() => {
        hookTimer = null
        let changed = false
        for (const fn of hooks) { try { if (fn(db)) changed = true } catch (e) { console.error('[db] hook gagal:', e?.message || e) } }
        if (changed) writeAll(db)
    }, 150)
    hookTimer.unref?.()
}

export function dirWritable(dir) {
    try {
        fs.mkdirSync(dir, { recursive: true })
        const probe = path.join(dir, `.w${process.pid}`)
        fs.writeFileSync(probe, '1')
        fs.unlinkSync(probe)
        return true
    } catch {
        return false
    }
}

export function ensureWritableDir(dir = DB_DIR) {
    if (dirWritable(dir)) return true
    try { fs.chmodSync(dir, 0o777) } catch {}
    if (dirWritable(dir)) { console.log(`[ INFO ] Permission folder ${dir} diperbaiki (chmod).`); return true }
    try {
        const backup = `${dir}.old-${Date.now()}`
        fs.renameSync(dir, backup)
        fs.mkdirSync(dir, { recursive: true })
        for (const f of fs.readdirSync(backup)) { try { fs.cpSync(path.join(backup, f), path.join(dir, f), { recursive: true }) } catch {} }
        if (dirWritable(dir)) { console.log(`[ INFO ] Folder ${dir} dibuat ulang. Isi lama ada di ${backup}`); return true }
    } catch {}
    console.error(`[ ERROR ] Folder ${dir} tidak bisa ditulis. Ubah permission-nya lewat panel (chmod 777) atau hapus lalu buat ulang folder tersebut.`)
    return false
}

export function ensureDbDirs() {
    ensureWritableDir(DB_DIR)
    for (const d of Object.values(DB_SUB)) { try { fs.mkdirSync(d, { recursive: true }) } catch {} }
}

function readJson(file) {
    if (!fs.existsSync(file)) return null
    try {
        const raw = fs.readFileSync(file, 'utf8')
        return raw.trim() ? JSON.parse(raw) : {}
    } catch (e) {
        const bad = `${file}.rusak-${Date.now()}`
        try { fs.renameSync(file, bad); console.error(`[ DB ] ${file} rusak (${e.message}). Disalin ke ${bad}`) } catch {}
        return null
    }
}

function archive(file) {
    try {
        fs.mkdirSync(DB_SUB.backup, { recursive: true })
        let dest = path.join(DB_SUB.backup, path.basename(file))
        if (fs.existsSync(dest)) dest = `${dest}.${Date.now()}`
        fs.renameSync(file, dest)
    } catch (e) { console.error(`[ DB ] gagal mengarsipkan ${file}:`, e.message) }
}

function migrateLegacy(data, freshFiles) {
    let moved = 0
    const put = (key, value, replaceEmpty = true) => {
        const fresh = freshFiles.has(fileOf(key))
        if (data[key] === undefined || (replaceEmpty && fresh)) data[key] = value
    }

    const oldDb = path.join(DB_DIR, 'db.json')
    const old = readJson(oldDb)
    if (old && typeof old === 'object') {
        for (const [k, v] of Object.entries(old)) put(k, v)
        archive(oldDb); moved++
    }

    for (const [f, key] of LEGACY) {
        const full = path.join(DB_DIR, f)
        const j = readJson(full)
        if (j === null) continue
        put(key, j)
        archive(full); moved++
    }

    const dg = (data.dungeon && typeof data.dungeon === 'object') ? data.dungeon : { users: {}, world: null }
    let dgTouched = false
    for (const [f, field] of [['user.json', 'users'], ['dungeon.json', 'world']]) {
        const full = path.join('.', f)
        const j = readJson(full)
        if (j === null) continue
        if (!dg[field] || !Object.keys(dg[field]).length) dg[field] = j
        archive(full); moved++; dgTouched = true
    }
    if (dgTouched) data.dungeon = dg

    const relocate = [
        ['command.log', DB_SUB.logs], ['restart.json', DB_SUB.runtime],
        ['livenet-spotifylive-tunnel-url.txt', DB_SUB.runtime], ['livenet-pinlive-tunnel-url.txt', DB_SUB.runtime],
        ['livenet-ytlive-tunnel-url.txt', DB_SUB.runtime], ['intro', DB_SUB.media]
    ]
    for (const [name, dir] of relocate) {
        const from = path.join(DB_DIR, name)
        const to = path.join(dir, name)
        try { if (fs.existsSync(from) && !fs.existsSync(to)) { fs.mkdirSync(dir, { recursive: true }); fs.renameSync(from, to) } } catch {}
    }
    for (const g of Object.values(data.groups || {})) {
        const img = g?.intro?.image
        if (typeof img === 'string' && /database[\\/]intro[\\/]/.test(img)) g.intro.image = img.replace(/database([\\/])intro/, 'database$1media$1intro')
    }
    return moved
}

function archiveUnregistered(data) {
    if (!onlyRegistered()) return 0
    const users = data.rpgData?.users
    if (!users || typeof users !== 'object') return 0

    const dropped = {}
    for (const [jid, u] of Object.entries(users)) {
        if (isRegisteredUser(u)) continue
        dropped[jid] = u
        delete users[jid]
    }
    const n = Object.keys(dropped).length
    if (!n) return 0

    try {
        fs.mkdirSync(DB_SUB.backup, { recursive: true })
        const dest = path.join(DB_SUB.backup, `user-belum-daftar-${Date.now()}.json`)
        fs.writeFileSync(dest, JSON.stringify(dropped))
        console.log(dbColor(`[ DB ] ${n} user belum terdaftar tidak ikut disimpan lagi. Arsipnya: ${dest}`))
    } catch (e) {
        console.error('[ DB ] gagal mengarsipkan user belum terdaftar:', e.message)
    }
    return n
}

export function loadDB() {
    ensureDbDirs()
    setBackend('json')
    let fromSql = null
    if (openSqlite()) { setBackend('sqlite'); fromSql = sqliteLoadAll() }
    loadDB.needsMigration = backend === 'sqlite' && !fromSql
    const data = {}
    const freshFiles = new Set()
    for (const name of Object.keys(DB_FILES)) {
        const j = fromSql ? fromSql[name] : readJson(pathOf(name))
        if (!j) continue
        if (j._meta?.fresh) freshFiles.add(name)
        delete j._meta
        for (const [k, v] of Object.entries(fromDiskLayout(name, j))) data[k] = v
    }
    const moved = migrateLegacy(data, freshFiles)
    loadDB.archivedUnregistered = archiveUnregistered(data)
    for (const name of Object.keys(DEFAULTS)) {
        for (const [k, v] of Object.entries(DEFAULTS[name])) if (data[k] === undefined) data[k] = clone(v)
    }
    loadDB.migrated = moved
    return data
}

export function initDatabase() {
    let data
    try {
        data = loadDB()
    } catch (e) {
        console.error(`[ DB ] ${e.message}`)
        process.exit(1)
    }
    global.db = new Proxy(data, {
        set(target, property, value) {
            target[property] = value
            saveDB(target)
            return true
        }
    })

    if (backend === 'sqlite') {
        if (loadDB.needsMigration) {
            try {
                const moved = migrateJsonToSqlite(data)
                console.log(dbColor(`[ DB ] Database dipindah ke SQLite (${S.engine}): ${SQLITE_FILE}${moved ? `. ${moved} file JSON lama diarsipkan ke ${DB_SUB.backup}` : ''}`))
            } catch (e) {
                console.error(`[ DB ] Migrasi ke SQLite gagal (${e.message}). Tetap memakai JSON.`)
                try { S.db.exec('DELETE FROM kv') } catch {}
                S.hashes.clear()
                setBackend('json')
            }
        } else {
            console.log(dbColor(`[ DB ] SQLite (${S.engine}): ${S.hashes.size} baris dimuat dari ${SQLITE_FILE}`))
        }
    }
    saveDB(data)
}

export const usingSqlite = () => backend === 'sqlite'
export const onDbChange = (fn) => hooks.add(fn)

export function legacyJson(file, fallback = null) {
    const full = path.join('.', 'data', file)
    const j = readJson(full)
    if (j === null) return fallback
    archive(full)
    return j
}

export function liveDoc(key, fallback = {}, legacyFile = null, transform = null) {
    let migrated = false
    const target = () => {
        if (!global.db) return fallback
        if (global.db[key] === undefined) global.db[key] = clone(fallback)
        if (!migrated && legacyFile) {
            migrated = true
            let old = legacyJson(legacyFile, null)
            if (old && typeof old === 'object') {
                if (transform) old = transform(old)
                Object.assign(global.db[key], old)
                saveDB(global.db)
            }
        }
        return global.db[key]
    }
    const data = new Proxy(Array.isArray(fallback) ? [] : {}, {
        get: (_, p) => { const o = target(); const v = Reflect.get(o, p); return typeof v === 'function' ? v.bind(o) : v },
        set: (_, p, v) => { const ok = Reflect.set(target(), p, v); if (global.db) saveDB(global.db); return ok },
        has: (_, p) => p in target(),
        deleteProperty: (_, p) => { const ok = Reflect.deleteProperty(target(), p); if (global.db) saveDB(global.db); return ok },
        ownKeys: () => Reflect.ownKeys(target()),
        getOwnPropertyDescriptor: (_, p) => { const d = Reflect.getOwnPropertyDescriptor(target(), p); return d ? { ...d, configurable: true } : undefined }
    })
    return { data, save: () => { if (global.db) saveDB(global.db) } }
}

export function docStore(key, fallback = {}) {
    const get = () => {
        if (!global.db) return fallback
        if (global.db[key] === undefined) global.db[key] = fallback
        return global.db[key]
    }
    return {
        get,
        set: (v) => { if (global.db) global.db[key] = v; return v },
        save: () => { if (global.db) saveDB(global.db) },
        flush: () => { if (global.db) saveDB(global.db) }
    }
}

export const todayKey = () => {
    const d = new Date()
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}
