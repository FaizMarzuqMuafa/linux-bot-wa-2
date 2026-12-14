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

import { waError } from '../../../platform/whatsapp/client.js'
import { formatWib, saveDB } from '../../../core/runtime.js'

const UNIT = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }
const MAX_MS = 7 * UNIT.d
const timers = (global.__gcTimers ||= new Map())

const parseDuration = (t = '') => {
    const hit = String(t).trim().match(/^(\d+)\s*([smhd])$/i)
    return hit ? Math.min(Number(hit[1]) * UNIT[hit[2].toLowerCase()], MAX_MS) : 0
}

const label = (ms) => {
    const m = Math.round(ms / 60000)
    if (m >= 1440) return `${Math.round(m / 1440)} hari`
    if (m >= 60) return `${Math.round(m / 60)} jam`
    return `${Math.max(m, 1)} menit`
}

function migrateTimers() {
    const old = global.db?.gctimers
    if (!old) return
    const groups = (global.db.groups ||= {})
    for (const [jid, t] of Object.entries(old)) if (t && !groups[jid]?.gctimer) (groups[jid] ||= {}).gctimer = t
    delete global.db.gctimers
    try { saveDB(global.db) } catch {}
}

const getTimer = (jid) => global.db?.groups?.[jid]?.gctimer || null
const setTimer = (jid, t) => {
    if (!global.db) return
    if (t) { ((global.db.groups ||= {})[jid] ||= {}).gctimer = t; return }
    const g = global.db.groups?.[jid]
    if (g) delete g.gctimer
}
const saveTimers = () => { try { saveDB(global.db) } catch {} }

function schedule(jid, action, at) {
    clearTimeout(timers.get(jid))

    const run = async () => {
        const sock = global.sock
        if (!sock?.user) return timers.set(jid, setTimeout(run, 10000))

        try {
            await sock.groupSettingUpdate(jid, action === 'open' ? 'not_announcement' : 'announcement')
            await sock.sendMessage(jid, { text: action === 'open' ? '🔓 Grup dibuka otomatis, semua member bisa chat.' : '🔒 Grup ditutup otomatis, hanya admin yang bisa chat.' })
        } catch (e) {
            console.error('[GC TIMER]', e.message)
        }
        timers.delete(jid)
        setTimer(jid, null)
        saveTimers()
    }

    timers.set(jid, setTimeout(run, Math.max(1000, at - Date.now())))
}

migrateTimers()
for (const [jid, g] of Object.entries(global.db?.groups || {})) {
    const t = g?.gctimer
    if (t && !timers.has(jid)) schedule(jid, t.action, t.at)
}

// Buka / tutup chat grup, opsional dengan durasi (otomatis dibalik lagi). Dipakai "opengc" dan "closegc".
export async function setGroupChat(open, m, { sock, text, command, jid, reply, isAdmin, isOwner }) {
    if (!isAdmin && !isOwner) return reply(global.mess.admin)
    migrateTimers()
    const ms = parseDuration(text)

    if (text && !ms) return reply(`Durasi tidak valid. Contoh: ${command} 30m (s = detik, m = menit, h = jam, d = hari, maks 7 hari)`)

    try {
        await sock.groupSettingUpdate(jid, open ? 'not_announcement' : 'announcement')
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }

    clearTimeout(timers.get(jid))
    timers.delete(jid)
    setTimer(jid, null)

    if (!ms) {
        saveTimers()
        return reply(open ? '🔓 Grup dibuka, semua member bisa chat.' : '🔒 Grup ditutup, hanya admin yang bisa chat.')
    }

    const next = open ? 'close' : 'open'
    const at = Date.now() + ms
    setTimer(jid, { action: next, at })
    saveTimers()
    schedule(jid, next, at)

    return reply(`${open ? '🔓 Grup dibuka' : '🔒 Grup ditutup'} selama ${label(ms)}.\nOtomatis ${next === 'open' ? 'dibuka' : 'ditutup'} lagi: ${formatWib(at)}`)
}
