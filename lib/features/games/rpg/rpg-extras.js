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

import { saveDB, getOwners, jidNumber } from '../../../core/runtime.js'
import { rpgStore } from '../../../core/plugin-engine.js'

const DEFAULTS = {
    saran: { on: true, cooldownDetik: 60, maksMenunggu: 3, maxPanjang: 500 }
}
export const X = () => ({ saran: { ...DEFAULTS.saran } })

const save = () => { try { saveDB(global.db) } catch { } }
const prefixOf = () => (Array.isArray(global.prefix) ? global.prefix.find((p) => typeof p === 'string' && p) : '') || '.'

export function store() {
    const s = (global.db.kaguyaX ||= {})
    s.saran ||= { seq: 0, list: [] }
    return s
}

const ownerJids = () => [...new Set(getOwners().map((n) => String(n).replace(/\D/g, '')).filter(Boolean))].map((n) => `${n}@s.whatsapp.net`)

export function clanOf(jid) {
    const clans = rpgStore().bridge?.legacy?.clans || {}
    return Object.values(clans).find((c) => Array.isArray(c.members) && c.members.includes(jid)) || null
}

export const STATUS_SARAN = {
    menunggu: '🕐 Menunggu',
    diproses: '🛠️ Diproses',
    selesai: '✅ Selesai',
    ditolak: '❌ Ditolak'
}

export function saranKirim(jid, nama, teks) {
    const c = X().saran
    if (!c.on) return { ok: false, msg: 'Fitur saran sedang dimatikan.' }
    teks = String(teks || '').trim()
    if (teks.length < 5) return { ok: false, msg: 'Tulis sarannya minimal 5 karakter.' }
    if (teks.length > c.maxPanjang) return { ok: false, msg: `Saran terlalu panjang (maksimal ${c.maxPanjang} karakter).` }
    const s = store().saran
    const milik = s.list.filter((x) => x.jid === jid)
    const terakhir = milik.reduce((a, x) => Math.max(a, x.at), 0)
    const tunggu = terakhir + c.cooldownDetik * 1000 - Date.now()
    if (tunggu > 0) return { ok: false, msg: `Tunggu ${Math.ceil(tunggu / 1000)} detik lagi sebelum kirim saran berikutnya.` }
    if (milik.filter((x) => x.status === 'menunggu').length >= c.maksMenunggu) {
        return { ok: false, msg: `Kamu masih punya ${c.maksMenunggu} saran yang belum dibaca owner. Tunggu ada yang diproses dulu ya.` }
    }
    const item = { id: ++s.seq, jid, nama: nama || jidNumber(jid), teks, status: 'menunggu', catatan: '', at: Date.now(), upd: Date.now() }
    s.list.push(item)
    if (s.list.length > 500) s.list.splice(0, s.list.length - 500)
    save()
    return { ok: true, item }
}

export async function saranNotifOwner(sock, item) {
    const teks = `📩 *SARAN BARU #${item.id}*\n\nDari: ${item.nama} (@${jidNumber(item.jid)})\n\n${item.teks}\n\nBalas dengan:\n*${prefixOf()}setsaran ${item.id} diproses|selesai|ditolak catatan*`
    for (const o of ownerJids()) await sock.sendMessage(o, { text: teks, mentions: [item.jid] }).catch(() => null)
}

export const saranMilik = (jid) => store().saran.list.filter((x) => x.jid === jid).slice(-8).reverse()
export const saranDaftar = (status) => store().saran.list.filter((x) => !status || x.status === status).slice(-15).reverse()

export function saranSet(id, status, catatan = '') {
    const s = store().saran
    const i = s.list.findIndex((x) => x.id === Number(id))
    if (i < 0) return { ok: false, msg: `Saran #${id} tidak ditemukan.` }
    if (status === 'hapus') {
        const [item] = s.list.splice(i, 1)
        save()
        return { ok: true, hapus: true, item }
    }
    if (!STATUS_SARAN[status]) return { ok: false, msg: `Status harus salah satu: ${Object.keys(STATUS_SARAN).join(', ')}, atau hapus.` }
    const item = s.list[i]
    item.status = status
    item.catatan = String(catatan || '').trim()
    item.upd = Date.now()
    save()
    return { ok: true, item }
}
