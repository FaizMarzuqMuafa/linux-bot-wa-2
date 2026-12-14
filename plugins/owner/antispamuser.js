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
*
* antispamuser : anti spam command per user. User yang mengirim terlalu
* banyak command dalam waktu singkat diblokir sementara (otomatis lepas).
* Dipanggil dari lib/handler.js lewat global.fiturHooks.spamguard.

**/

import { jidNumber, saveDB } from '../../lib/core/runtime.js'

const KEY = 'antispamuser'
const DEF = { on: false, maks: 5, detik: 10, blokMenit: 5, cooldown: 0, balas: true }
const LIMIT = { maks: [2, 30], detik: [2, 120], blokMenit: [1, 1440], cooldown: [0, 30] }
const STRIKE_RESET = 60 * 60 * 1000
const STRIKE_CAP = 8

const root = () => ((global.db.fitur ||= {}).ownerCfg ||= {})

const cfg = () => {
    if (!global.db) return { ...DEF }
    return { ...DEF, ...(root()[KEY] || {}) }
}

const setCfg = (patch) => {
    root()[KEY] = { ...(root()[KEY] || {}), ...patch }
    saveDB(global.db)
}

const resetCfg = () => {
    delete root()[KEY]
    saveDB(global.db)
}

// state sementara (hilang kalau bot restart, memang sengaja)
const hits = (global.__spamHits ||= new Map())
const blocked = (global.__spamBlocked ||= new Map())
const strikes = (global.__spamStrikes ||= new Map())

const fmtDur = (ms) => {
    const s = Math.max(1, Math.ceil(ms / 1000))
    if (s < 60) return `${s} detik`
    const m = Math.ceil(s / 60)
    if (m < 60) return `${m} menit`
    const h = Math.floor(m / 60)
    return `${h} jam${m % 60 ? ` ${m % 60} menit` : ''}`
}

function sweep(now) {
    for (const [k, v] of blocked) if (v.until <= now) blocked.delete(k)
    for (const [k, v] of strikes) if (now - v.at > STRIKE_RESET) strikes.delete(k)
    if (hits.size > 1000) {
        for (const [k, list] of hits) if (!list.length || now - list[list.length - 1] > 120000) hits.delete(k)
    }
}

async function spamGuard(sock, m, { sender, command, isOwner }) {
    try {
        if (!command || isOwner || m.fromMe) return false
        const c = cfg()
        if (!c.on) return false

        const now = Date.now()
        const key = jidNumber(sender)
        if (!key) return false

        const cur = blocked.get(key)
        if (cur) {
            if (cur.until > now) return true
            blocked.delete(key)
        }

        const win = c.detik * 1000
        const list = (hits.get(key) || []).filter((t) => now - t < win)
        const last = list[list.length - 1] || 0
        list.push(now)
        hits.set(key, list)

        if (list.length > c.maks) {
            const prev = strikes.get(key)
            const n = prev && now - prev.at <= STRIKE_RESET ? prev.n + 1 : 1
            strikes.set(key, { n, at: now })

            const dur = c.blokMenit * 60000 * Math.min(2 ** (n - 1), STRIKE_CAP)
            blocked.set(key, { until: now + dur, name: m.pushName || '', n, chat: m.chat })
            hits.delete(key)

            if (c.balas) {
                await m.reply(
                    `⛔ *Terdeteksi spam command*\n` +
                    `Kamu mengirim lebih dari ${c.maks} command dalam ${c.detik} detik.\n` +
                    `Command kamu diabaikan selama *${fmtDur(dur)}*` +
                    (n > 1 ? ` (pelanggaran ke-${n}, durasi bertambah).` : '.')
                ).catch(() => null)
            }
            return true
        }

        if (c.cooldown > 0 && last && now - last < c.cooldown * 1000) return true

        return false
    } catch {
        return false
    }
}

;(global.fiturHooks ||= {}).spamguard = spamGuard

const bool = (v) => ({ on: true, ya: true, true: true, 1: true, off: false, tidak: false, false: false, 0: false })[String(v ?? '').toLowerCase()]
const yn = (b) => (b ? 'ya' : 'tidak')

let handler = async (m, { text, reply, usedPrefix, prefix }) => {
    const p = usedPrefix ?? prefix ?? '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || '').toLowerCase()

    const view = (note = '') => {
        const c = cfg()
        sweep(Date.now())
        return reply(
            `${note ? note + '\n\n' : ''}*▢ ANTI SPAM USER*\n` +
            `Status        : ${c.on ? '✅ aktif' : '❌ mati'}\n` +
            `Batas         : ${c.maks} command / ${c.detik} detik\n` +
            `Blokir        : ${fmtDur(c.blokMenit * 60000)} (naik 2x tiap pelanggaran ulang, maks ${STRIKE_CAP}x)\n` +
            `Jeda per cmd  : ${c.cooldown ? c.cooldown + ' detik' : 'mati'}\n` +
            `Balas user    : ${yn(c.balas)}\n` +
            `Sedang diblok : ${blocked.size} user\n\n` +
            `Penggunaan:\n` +
            `${p}antispamuser on | off\n` +
            `${p}antispamuser set <maks> <detik>\n` +
            `${p}antispamuser blok <menit>\n` +
            `${p}antispamuser jeda <detik>  (0 = mati)\n` +
            `${p}antispamuser balas on | off\n` +
            `${p}antispamuser daftar\n` +
            `${p}antispamuser buka <no.urut | nomor | semua>\n` +
            `${p}antispamuser reset\n\n` +
            `Owner selalu lolos. Blokir bersifat sementara dan lepas sendiri.`
        )
    }

    if (!sub || sub === 'status') return view()

    if (sub === 'on' || sub === 'off') {
        setCfg({ on: sub === 'on' })
        return view(`Anti spam user ${sub === 'on' ? 'dihidupkan ✅' : 'dimatikan ❌'}`)
    }

    if (sub === 'set') {
        const maks = parseInt(args[1], 10)
        const detik = parseInt(args[2], 10)
        const [a, b] = LIMIT.maks
        const [c, d] = LIMIT.detik
        if (!(maks >= a && maks <= b) || !(detik >= c && detik <= d)) {
            return reply(`Format: ${p}antispamuser set <maks ${a}-${b}> <detik ${c}-${d}>\nContoh: ${p}antispamuser set 5 10`)
        }
        setCfg({ maks, detik })
        return view(`Batas diubah: ${maks} command / ${detik} detik ✅`)
    }

    if (sub === 'blok') {
        const n = parseInt(args[1], 10)
        const [a, b] = LIMIT.blokMenit
        if (!(n >= a && n <= b)) return reply(`Format: ${p}antispamuser blok <menit ${a}-${b}>\nContoh: ${p}antispamuser blok 5`)
        setCfg({ blokMenit: n })
        return view(`Durasi blokir dasar: ${fmtDur(n * 60000)} ✅`)
    }

    if (sub === 'jeda') {
        const n = parseInt(args[1], 10)
        const [a, b] = LIMIT.cooldown
        if (!(n >= a && n <= b)) return reply(`Format: ${p}antispamuser jeda <detik ${a}-${b}>  (0 = mati)\nContoh: ${p}antispamuser jeda 2`)
        setCfg({ cooldown: n })
        return view(n ? `Jeda antar command: ${n} detik ✅` : 'Jeda antar command dimatikan ✅')
    }

    if (sub === 'balas') {
        const v = bool(args[1])
        if (v === undefined) return reply(`Contoh:\n${p}antispamuser balas on\n${p}antispamuser balas off`)
        setCfg({ balas: v })
        return view(`Balas user: ${yn(v)} ✅`)
    }

    if (sub === 'daftar' || sub === 'list') {
        const now = Date.now()
        sweep(now)
        if (!blocked.size) return reply('Tidak ada user yang sedang diblokir sementara. ✅')
        const rows = [...blocked.entries()].map(([k, v], i) =>
            `${i + 1}. ${v.name ? v.name + ' ' : ''}(${k}) — sisa ${fmtDur(v.until - now)}, pelanggaran ke-${v.n}`
        )
        return reply(`*▢ USER DIBLOKIR SEMENTARA*\n\n${rows.join('\n')}\n\n▢ ${p}antispamuser buka <no.urut | nomor | semua>`)
    }

    if (sub === 'buka' || sub === 'unblock') {
        const arg = (args[1] || '').toLowerCase()
        if (!arg) return reply(`Contoh:\n${p}antispamuser buka 1\n${p}antispamuser buka 628123456789\n${p}antispamuser buka semua`)
        sweep(Date.now())
        if (arg === 'semua' || arg === 'all') {
            const n = blocked.size
            blocked.clear()
            strikes.clear()
            return reply(`${n} user dibuka blokirnya ✅`)
        }
        const keys = [...blocked.keys()]
        let target = null
        if (/^\d{1,3}$/.test(arg) && keys[Number(arg) - 1]) target = keys[Number(arg) - 1]
        else {
            const num = arg.replace(/\D/g, '').replace(/^0/, '62')
            target = keys.find((k) => k === num || k === arg)
        }
        if (!target) return reply('User itu tidak sedang diblokir. Cek daftar dengan ' + `${p}antispamuser daftar`)
        blocked.delete(target)
        strikes.delete(target)
        return reply(`Blokir ${target} dibuka ✅`)
    }

    if (sub === 'reset') {
        resetCfg()
        blocked.clear()
        strikes.clear()
        hits.clear()
        return view('Pengaturan anti spam user dikembalikan ke awal ↩️')
    }

    return view()
}

handler.help = ['antispamuser']
handler.tags = ['owner']
handler.command = ['antispamuser', 'spamuser']
handler.owner = true

export default handler
