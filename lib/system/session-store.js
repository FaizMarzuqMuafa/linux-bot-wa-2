// Penyimpanan session WhatsApp versi ringkas.
// Alih-alih 1 file per key (bisa ribuan file), key dikelompokkan per tipe ke
// bucket-<tipe>.json. Tulis ke disk ditunda sebentar, atomik (tmp lalu rename),
// dan dipaksa tuntas saat proses berhenti. File lama (format multi-file Baileys)
// dimigrasi otomatis saat pertama dibuka.
import fs from 'fs'
import path from 'path'
import { BufferJSON, initAuthCreds, proto } from '@whiskeysockets/baileys'

const PREFIX = 'bucket-'
const bucketFile = (dir, type) => path.join(dir, `${PREFIX}${type}.json`)
const BUCKET_RE = new RegExp(`^${PREFIX}(.+)\\.json$`)

// Nama panjang harus lebih dulu agar cocok saat membaca file lama.
const KEY_TYPES = [
    'app-state-sync-version', 'app-state-sync-key', 'sender-key-memory', 'lid-mapping',
    'device-list', 'sender-key', 'pre-key', 'session', 'tctoken', 'identity-key'
]
// Cache murni: aman dibuang, dibuat ulang otomatis.
export const CACHE_TYPES = ['sender-key-memory', 'device-list']

const DELAY_MS = 700
const open = new Map()
let hooked = false

const encode = (v, pretty) => JSON.stringify(v, BufferJSON.replacer, pretty ? 2 : undefined)
const decode = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8'), BufferJSON.reviver) } catch { return null } }

function writeNow(file, body) {
    const tmp = `${file}.tmp`
    fs.writeFileSync(tmp, body)
    fs.renameSync(tmp, file)
}

function hookProcessExit() {
    if (hooked) return
    hooked = true
    const flushAll = () => { for (const s of open.values()) { try { s.flushSync() } catch {} } }
    process.on('exit', flushAll)
    for (const sig of ['SIGINT', 'SIGTERM']) {
        process.on(sig, () => {
            flushAll()
            if (process.listenerCount(sig) <= 1) process.exit(0)
        })
    }
}

function importLegacy(dir, buckets) {
    const used = []
    for (const name of fs.readdirSync(dir)) {
        if (!name.endsWith('.json') || name === 'creds.json' || name.startsWith(PREFIX)) continue
        const type = KEY_TYPES.find(t => name.startsWith(`${t}-`))
        if (!type) continue
        const value = decode(path.join(dir, name))
        if (value === null) continue
        const id = name.slice(type.length + 1, -5).replace(/__/g, '/').replace(/--/g, '::')
        ;(buckets[type] ||= {})[id] = value
        used.push(name)
    }
    return used
}

function create(dir) {
    fs.mkdirSync(dir, { recursive: true })

    const buckets = {}
    const dirtyTypes = new Set()
    let credsDirty = false
    let timer = null
    let queue = Promise.resolve()
    let closed = false

    for (const name of fs.readdirSync(dir)) {
        const m = BUCKET_RE.exec(name)
        const data = m && decode(path.join(dir, name))
        if (data && typeof data === 'object') buckets[m[1]] = data
    }

    const legacy = importLegacy(dir, buckets)
    if (legacy.length) {
        for (const type of Object.keys(buckets)) writeNow(bucketFile(dir, type), encode(buckets[type]))
        for (const name of legacy) { try { fs.unlinkSync(path.join(dir, name)) } catch {} }
    }

    const creds = decode(path.join(dir, 'creds.json')) || initAuthCreds()

    const takeWork = () => {
        const jobs = []
        if (credsDirty) { jobs.push([path.join(dir, 'creds.json'), encode(creds, true)]); credsDirty = false }
        for (const type of dirtyTypes) {
            const bucket = buckets[type] || {}
            jobs.push([bucketFile(dir, type), Object.keys(bucket).length ? encode(bucket) : null])
        }
        dirtyTypes.clear()
        return jobs
    }

    const flushAsync = async () => {
        if (closed) return
        for (const [file, body] of takeWork()) {
            if (body === null) { await fs.promises.rm(file, { force: true }); continue }
            const tmp = `${file}.tmp`
            await fs.promises.writeFile(tmp, body)
            await fs.promises.rename(tmp, file)
        }
    }

    const flushSync = () => {
        if (closed) return
        clearTimeout(timer); timer = null
        for (const [file, body] of takeWork()) body === null ? fs.rmSync(file, { force: true }) : writeNow(file, body)
    }

    const later = () => {
        if (closed || timer) return
        timer = setTimeout(() => { timer = null; queue = queue.then(flushAsync).catch(() => {}) }, DELAY_MS)
        timer.unref?.()
    }

    const emptyTypes = (types) => {
        let count = 0
        for (const type of types) {
            const n = Object.keys(buckets[type] || {}).length
            if (!n) continue
            buckets[type] = {}
            dirtyTypes.add(type)
            count += n
        }
        if (count) later()
        return count
    }

    const keys = {
        async get(type, ids) {
            const bucket = buckets[type] || {}
            const out = {}
            for (const id of ids) {
                let v = bucket[id]
                if (v && type === 'app-state-sync-key') v = proto.Message.AppStateSyncKeyData.fromObject(v)
                out[id] = v
            }
            return out
        },
        async set(input) {
            for (const type of Object.keys(input)) {
                const bucket = (buckets[type] ||= {})
                for (const [id, v] of Object.entries(input[type])) v ? (bucket[id] = v) : delete bucket[id]
                dirtyTypes.add(type)
            }
            later()
        }
    }

    if (!fs.existsSync(path.join(dir, 'creds.json'))) { credsDirty = true; later() }

    return {
        dir,
        state: { creds, keys },
        saveCreds: async () => { credsDirty = true; later() },
        flushSync,
        prune: () => emptyTypes(CACHE_TYPES),
        purge: (types = []) => emptyTypes(types),
        stats: () => Object.fromEntries(Object.entries(buckets).map(([t, b]) => [t, Object.keys(b).length])),
        migrated: legacy.length,
        close() { closed = true; clearTimeout(timer); timer = null; dirtyTypes.clear(); credsDirty = false }
    }
}

export function openSessionStore(dir) {
    const key = path.resolve(dir)
    const found = open.get(key)
    if (found) {
        found.flushSync()
        if (fs.existsSync(path.join(key, 'creds.json'))) return found
        found.close()
        open.delete(key)
    }
    hookProcessExit()
    const store = create(key)
    open.set(key, store)
    return store
}

export const activeSessionStore = () => [...open.values()][0] || null

// Dipanggil sebelum folder session dihapus (logout) supaya tidak tertulis ulang.
export function closeSessionStore(dir) {
    const key = path.resolve(dir)
    open.get(key)?.close()
    open.delete(key)
}
