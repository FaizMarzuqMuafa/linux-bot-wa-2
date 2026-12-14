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
import { SESSION_DIR } from '../core/runtime.js'
import { activeSessionStore } from './session-store.js'

const SRC = SESSION_DIR
const DEST = 'database/backup-session'
const EVERY_MS = 6 * 3600_000

// Jumlah backup terakhir yang disimpan: global.session.backup.keep (default 3)
const keepCount = () => Math.max(1, Number(global.session?.backup?.keep) || 3)

const stamp = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)

export function backupSessionNow() {
    try {
        activeSessionStore()?.flushSync?.()
        if (!fs.existsSync(path.join(SRC, 'creds.json'))) return null
        const target = path.join(DEST, stamp())
        fs.mkdirSync(DEST, { recursive: true })
        fs.cpSync(SRC, target, { recursive: true })

        const all = fs.readdirSync(DEST).sort()
        for (const old of all.slice(0, Math.max(0, all.length - keepCount()))) {
            fs.rmSync(path.join(DEST, old), { recursive: true, force: true })
        }
        return target
    } catch (e) {
        console.log(`[ BACKUP ] gagal backup sesi: ${e.message}`)
        return null
    }
}

let timer = null
export function startSessionBackup() {
    if (timer) return
    backupSessionNow()
    timer = setInterval(backupSessionNow, EVERY_MS)
    timer.unref?.()
}

// Mode file-per-key: session-*.json, sender-key-*.json (termasuk sender-key-memory-*)
const CLEANABLE = /^(session-|sender-key-|sender-key-memory-).*\.json$/
// Mode compact: satu file per tipe
const COMPACT_TYPES = ['session', 'sender-key', 'sender-key-memory']
const COMPACT_FILE = /^bucket-(session|sender-key|sender-key-memory)\.json$/

/**
 * Hapus sesi chat & kunci grup tanpa menyentuh creds.json (bot tidak logout).
 * Mendukung penyimpanan compact maupun file-per-key.
 */
export function cleanSessionFiles(dir = SRC) {
    const root = path.resolve(dir)
    if (!fs.existsSync(root)) return { found: false, files: 0, bytes: 0, failed: 0, mode: '-' }

    const sizeOf = (name) => { try { return fs.statSync(path.join(root, name)).size } catch { return 0 } }

    // Bot sedang jalan: bersihkan lewat store supaya tidak ditulis ulang oleh flush berikutnya.
    const store = activeSessionStore()
    if (store) {
        store.flushSync()
        const bytes = COMPACT_TYPES.reduce((a, t) => a + sizeOf(`bucket-${t}.json`), 0)
        const files = store.purge(COMPACT_TYPES)
        store.flushSync()
        return { found: true, files, bytes, failed: 0, mode: 'compact' }
    }

    let files = 0, bytes = 0, failed = 0
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
        if (!entry.isFile()) continue
        if (!CLEANABLE.test(entry.name) && !COMPACT_FILE.test(entry.name)) continue
        const size = sizeOf(entry.name)
        try { fs.rmSync(path.join(root, entry.name), { force: true }); files++; bytes += size } catch { failed++ }
    }
    return { found: true, files, bytes, failed, mode: 'files' }
}
