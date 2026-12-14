// Penyapu cache session otomatis. Pengaturan: global.session.autoClear di config.js.
// Yang dibuang hanya cache yang dibuat ulang sendiri oleh WhatsApp. creds.json,
// session-*, pre-key-*, app-state-sync-key-*, lid-mapping-* dan tctoken-* tidak disentuh
// (kalau terhapus, pesan gagal didekripsi / Bad MAC).
import fs from 'fs'
import path from 'path'
import { SESSION_DIR } from '../core/runtime.js'
import { activeSessionStore } from './session-store.js'

const CACHE_FILES = ['sender-key-memory-', 'device-list-']
const AGING_FILES = ['sender-key-', 'app-state-sync-version-']
const AGING_MS = 3 * 24 * 3600_000

export function sweepSession(dir = path.resolve(SESSION_DIR)) {
    const store = activeSessionStore()
    if (store) {
        const kept = Object.values(store.stats()).reduce((a, b) => a + b, 0)
        return { deleted: store.prune(), skipped: kept, missing: false, mode: 'compact' }
    }

    if (!fs.existsSync(dir)) return { deleted: 0, skipped: 0, missing: true, mode: 'files' }

    let deleted = 0, skipped = 0
    const now = Date.now()
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!e.isFile()) continue
        const file = path.join(dir, e.name)
        let drop = CACHE_FILES.some(p => e.name.startsWith(p))
        if (!drop && AGING_FILES.some(p => e.name.startsWith(p))) {
            try { drop = now - fs.statSync(file).mtimeMs > AGING_MS } catch {}
        }
        if (!drop) { skipped++; continue }
        try { fs.rmSync(file, { force: true }); deleted++ } catch { skipped++ }
    }
    return { deleted, skipped, missing: false, mode: 'files' }
}

let timer = null

export function startSessionCleaner() {
    clearInterval(timer)
    timer = null

    const cfg = global.session?.autoClear
    if (!cfg?.enabled) return false

    const minutes = Math.max(1, Number(cfg.intervalMinutes) || 60)
    timer = setInterval(() => {
        try {
            const r = sweepSession()
            if (r.deleted > 0) console.log(`[ SESSION ] auto clear: ${r.deleted} dibuang, ${r.skipped} dipertahankan`)
        } catch (e) {
            console.log(`[ SESSION ] auto clear gagal: ${e.message}`)
        }
    }, minutes * 60_000)
    timer.unref?.()
    console.log(`[ SESSION ] auto clear aktif, tiap ${minutes} menit`)
    return true
}
