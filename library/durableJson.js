import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const RECENT_MS = Math.max(0, Number(process.env.XERYUU_BACKUP_INTERVAL_MS ?? 5 * 60 * 1000))
const KEEP_RECENT = Math.max(1, Number(process.env.XERYUU_BACKUP_KEEP_RECENT || 12))
const KEEP_DAILY = Math.max(1, Number(process.env.XERYUU_BACKUP_KEEP_DAILY || 14))

const lastWritten = new Map()
const knownGood = new Set()
const backupState = new Map()

const isPlainObject = value => Boolean(value && typeof value === 'object' && !Array.isArray(value))
const countKeys = value => (isPlainObject(value) ? Object.keys(value).length : 0)

function stamp(date = new Date()) {
    const p = n => String(n).padStart(2, '0')
    return `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}${p(date.getSeconds())}`
}

function fsyncDir(dir) {
    let fd
    try {
        fd = fs.openSync(dir, 'r')
        fs.fsyncSync(fd)
    } catch {  } finally {
        if (fd != null) { try { fs.closeSync(fd) } catch {} }
    }
}

function writeFileDurable(file, content) {
    const fd = fs.openSync(file, 'w')
    try {
        fs.writeSync(fd, content)
        fs.fsyncSync(fd)
    } finally {
        fs.closeSync(fd)
    }
}

function readParsed(file, validate = isPlainObject) {
    try {
        const raw = fs.readFileSync(file, 'utf8')
        if (!raw || !raw.trim()) return null
        const value = JSON.parse(raw)
        return validate(value) ? value : null
    } catch {
        return null
    }
}

function backupDirFor(target) {
    return path.join(path.dirname(target), 'backups', path.basename(target, path.extname(target)))
}

function listBackups(target) {
    const dir = backupDirFor(target)
    const base = path.basename(target, path.extname(target))
    try {
        return fs.readdirSync(dir)
            .filter(name => name.startsWith(`${base}.r.`) || name.startsWith(`${base}.d.`))
            .map(name => ({ file: path.join(dir, name), mtime: fs.statSync(path.join(dir, name)).mtimeMs }))
            .sort((a, b) => b.mtime - a.mtime)
            .map(item => item.file)
    } catch {
        return []
    }
}

function prune(dir, base, tag, keep) {
    try {
        const names = fs.readdirSync(dir).filter(name => name.startsWith(`${base}.${tag}.`)).sort().reverse()
        for (const name of names.slice(keep)) { try { fs.unlinkSync(path.join(dir, name)) } catch {} }
    } catch {}
}

function backupCurrent(target) {
    if (!knownGood.has(target)) return
    let stat
    try { stat = fs.statSync(target) } catch { return }
    if (!stat.isFile() || stat.size < 3) return
    try { fs.copyFileSync(target, `${target}.prev`) } catch {}

    const now = Date.now()
    const state = backupState.get(target) || { recent: 0, daily: '' }
    const day = new Date(now).toISOString().slice(0, 10)
    const wantRecent = now - state.recent >= RECENT_MS
    const wantDaily = state.daily !== day
    if (!wantRecent && !wantDaily) return
    try {
        const raw = fs.readFileSync(target)
        const dir = backupDirFor(target)
        const base = path.basename(target, path.extname(target))
        fs.mkdirSync(dir, { recursive: true })
        if (wantRecent) { writeFileDurable(path.join(dir, `${base}.r.${stamp()}.json`), raw); state.recent = now }
        if (wantDaily) { writeFileDurable(path.join(dir, `${base}.d.${day}.json`), raw); state.daily = day }
        backupState.set(target, state)
        prune(dir, base, 'r', KEEP_RECENT)
        prune(dir, base, 'd', KEEP_DAILY)
    } catch (error) {
        console.error('[DURABLE BACKUP]', path.basename(target), error?.message || error)
    }
}

export function writeJsonDurable(file, data, { space = 2, backup = true, refuseEmptyKey = '' } = {}) {
    const target = path.resolve(file)
    if (refuseEmptyKey && countKeys(data?.[refuseEmptyKey]) === 0) {
        const current = readParsed(target)
        const existing = countKeys(current?.[refuseEmptyKey])
        if (existing > 0) {
            console.error(`[DURABLE] Menolak menimpa ${path.basename(target)} (${existing} ${refuseEmptyKey}) dengan data kosong.`)
            return false
        }
    }
    const json = JSON.stringify(data, null, space)
    if (json === undefined) throw new Error('Data tidak dapat diserialisasi menjadi JSON.')
    if (lastWritten.get(target) === json && fs.existsSync(target)) return true

    const dir = path.dirname(target)
    fs.mkdirSync(dir, { recursive: true })
    const tmp = `${target}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`
    try {
        writeFileDurable(tmp, json)
        if (backup) backupCurrent(target)
        fs.renameSync(tmp, target)
        fsyncDir(dir)
        lastWritten.set(target, json)
        knownGood.add(target)
        return true
    } catch (error) {
        try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp) } catch {}
        throw error
    }
}

function preserveCorrupt(target) {
    try {
        const stat = fs.statSync(target)
        if (!stat.isFile() || stat.size === 0) return null
        const moved = `${target}.corrupt-${stamp()}-${crypto.randomBytes(2).toString('hex')}`
        fs.renameSync(target, moved)
        return moved
    } catch {
        return null
    }
}

export function readJsonRecover(file, { fallback = {}, validate = isPlainObject, restoreIfEmptyKey = '' } = {}) {
    const target = path.resolve(file)
    const exists = fs.existsSync(target)
    const main = exists ? readParsed(target, validate) : null

    const candidateFiles = () => {
        const out = [`${target}.prev`]
        try {
            const dir = path.dirname(target)
            const base = path.basename(target)
            const tmps = fs.readdirSync(dir)
                .filter(name => name.startsWith(`${base}.`) && name.endsWith('.tmp'))
                .map(name => ({ file: path.join(dir, name), mtime: fs.statSync(path.join(dir, name)).mtimeMs }))
                .sort((a, b) => b.mtime - a.mtime)
                .map(item => item.file)
            out.push(...tmps)
        } catch {}
        out.push(...listBackups(target))
        return out
    }

    if (main) {
        knownGood.add(target)
        if (restoreIfEmptyKey && countKeys(main[restoreIfEmptyKey]) === 0) {
            for (const candidate of candidateFiles()) {
                const value = readParsed(candidate, validate)
                if (value && countKeys(value[restoreIfEmptyKey]) > 0) {
                    const kept = preserveCorrupt(target)
                    writeJsonDurable(target, value, { backup: false })
                    console.warn(`[DURABLE] ${path.basename(target)} berisi ${restoreIfEmptyKey} kosong; dipulihkan dari ${path.basename(candidate)} (${countKeys(value[restoreIfEmptyKey])} ${restoreIfEmptyKey}).${kept ? ` Versi lama disimpan: ${path.basename(kept)}` : ''}`)
                    return { data: value, source: candidate, recovered: true }
                }
            }
        }
        return { data: main, source: target, recovered: false }
    }

    for (const candidate of candidateFiles()) {
        const value = readParsed(candidate, validate)
        if (!value) continue
        const kept = exists ? preserveCorrupt(target) : null
        try { writeJsonDurable(target, value, { backup: false }) } catch (error) { console.error('[DURABLE RESTORE]', error?.message || error) }
        console.warn(`[DURABLE] ${path.basename(target)} ${exists ? 'rusak/kosong' : 'tidak ditemukan'}; dipulihkan dari ${path.basename(candidate)}.${kept ? ` File rusak disimpan: ${path.basename(kept)}` : ''}`)
        return { data: value, source: candidate, recovered: true }
    }

    const kept = exists ? preserveCorrupt(target) : null
    if (kept) console.error(`[DURABLE] ${path.basename(target)} rusak dan tidak ada backup yang valid. File rusak disimpan: ${path.basename(kept)}`)
    return { data: fallback, source: null, recovered: false, empty: true, corrupted: Boolean(kept) }
}

export default { writeJsonDurable, readJsonRecover }
