import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

// Gambar bawaan bot, langsung dibaca dari folder media/ (tidak lewat config.js)
const THUMB_FILES = {
    utama: 'media/thumbnail.jpg',
    menu: 'media/thumbnail.jpg',
    store: 'media/store.jpg'
}

const cache = new Map()

function readCached(abs) {
    try {
        const mtime = fs.statSync(abs).mtimeMs
        const hit = cache.get(abs)
        if (hit && hit.mtime === mtime) return hit.buf
        const buf = fs.readFileSync(abs)
        cache.set(abs, { mtime, buf })
        return buf
    } catch {
        return null
    }
}

// thumbImage('utama' | 'menu' | 'store') -> Buffer, atau null kalau filenya tidak ada
export function thumbImage(name) {
    const rel = THUMB_FILES[name]
    return rel ? readCached(path.join(ROOT, rel)) : null
}

// Untuk sumber gambar lain: link http(s) -> { url }, path file lokal -> Buffer, selain itu null
export function thumbSource(value) {
    if (typeof value !== 'string') return null
    const v = value.trim()
    if (!v) return null
    if (/^https?:\/\//i.test(v)) return { url: v }
    return readCached(path.resolve(v))
}
