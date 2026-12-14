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

import { saveDB } from '../../core/runtime.js'

const UNIT = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }
const DAYS_ID = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu']

export const hooks = (global.xGroupHooks ||= { participants: new Map(), message: new Map(), tick: new Map() })
hooks.tick ||= new Map()
hooks.stub ||= new Map()

export const onParticipants = (name, fn) => hooks.participants.set(name, fn)
export const onMessage = (name, fn) => hooks.message.set(name, fn)
export const onTick = (name, fn) => hooks.tick.set(name, fn)
export const onStub = (name, fn) => hooks.stub.set(name, fn)

if (!global.__xGroupTicker) {
    global.__xGroupTicker = setInterval(async () => {
        for (const fn of [...hooks.tick.values()]) {
            try { await fn() } catch (e) { console.error('[GROUP TICK]', e.message) }
        }
    }, 20000)
    global.__xGroupTicker.unref?.()
}

export async function runMessageHooks(sock, m, ctx) {
    for (const fn of [...hooks.message.values()]) {
        try { if (await fn(sock, m, ctx)) return true } catch (e) { console.error('[GROUP HOOK]', e.message) }
    }
    return false
}

export function gdata(jid, create = true) {
    if (!global.db) return create ? {} : null
    const groups = (global.db.groups ||= {})
    if (!groups[jid] && !create) return null
    return (groups[jid] ||= {})
}

export const save = () => { try { saveDB(global.db) } catch {} }

export const userOf = (jid) => String(jid || '').split('@')[0].split(':')[0]

export const idsOf = (p) => [p?.id, p?.lid, p?.phoneNumber, p?.jid].filter(Boolean)

export const partJid = (p) => (typeof p === 'string' ? p : (p?.id || p?.phoneNumber || p?.jid || ''))

export function parseDuration(text = '', maxMs = 30 * UNIT.d) {
    const hit = String(text).trim().match(/^(\d+)\s*([smhd])$/i)
    if (!hit) return 0
    return Math.min(Number(hit[1]) * UNIT[hit[2].toLowerCase()], maxMs)
}

export function fmtDur(ms) {
    const m = Math.round(ms / 60000)
    if (m >= 1440) return `${Math.round(m / 1440)} hari`
    if (m >= 60) return `${Math.round(m / 60)} jam`
    return `${Math.max(m, 1)} menit`
}

export function wibParts(ts = Date.now()) {
    const f = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta', hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', weekday: 'short'
    })
    const p = Object.fromEntries(f.formatToParts(new Date(ts)).map(x => [x.type, x.value]))
    const wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday] ?? 0
    const hour = p.hour === '24' ? '00' : p.hour
    return { day: wd, hm: `${hour}:${p.minute}`, ymd: `${p.year}-${p.month}-${p.day}`, label: `${hour}:${p.minute} ${p.day}/${p.month}` }
}

export function parseDays(token = '') {
    const parts = String(token).toLowerCase().split(',').map(s => s.trim()).filter(Boolean)
    if (!parts.length) return null
    const out = []
    for (const part of parts) {
        const idx = DAYS_ID.findIndex(d => d === part || d.slice(0, 3) === part)
        if (idx === -1) return null
        if (!out.includes(idx)) out.push(idx)
    }
    return out
}

export const dayName = (i) => DAYS_ID[i]

export function logMod(jid, actor, act, detail = '') {
    if (!jid || !global.db) return
    const g = gdata(jid)
    const log = (g.modlog ||= { on: true, items: [] })
    if (log.on === false) return
    log.items ||= []
    log.items.push({ t: Date.now(), by: actor || '', act: String(act).slice(0, 30), d: String(detail || '').replace(/\s+/g, ' ').slice(0, 120) })
    if (log.items.length > 300) log.items.splice(0, log.items.length - 300)
    save()
}

const NO_LOG = new Set([
    'tag', 'tagall', 'hidetag', 'h', 'ftag', 'modlog', 'listmute', 'listinaktif', 'cekwarn', 'listwarn',
    'listreq', 'groupinfo', 'infogc', 'listadmin', 'listonline', 'idgrup', 'guardtest', 'lockcmd', 'lapor'
])

export function logModCommand(jid, sender, command, text) {
    const cmd = String(command || '').toLowerCase()
    if (!cmd || NO_LOG.has(cmd)) return
    logMod(jid, sender, cmd, String(text || '').slice(0, 80))
}

export function isCmdLocked(jid, command) {
    const list = gdata(jid, false)?.lockcmd
    return Array.isArray(list) && list.includes(String(command || '').toLowerCase())
}

export function creatorIds(meta) {
    const out = [meta?.owner, meta?.ownerPn, meta?.ownerJid].filter(Boolean).map(userOf)
    for (const p of meta?.participants || []) if (p.admin === 'superadmin') out.push(...idsOf(p).map(userOf))
    return out
}

export const isCreator = (meta, jids = []) => {
    const list = creatorIds(meta)
    return jids.filter(Boolean).some(j => list.includes(userOf(j)))
}

export const ADMIN_ONLY = new Set([
    'accjoin', 'accreq', 'addlistgc', 'addmember', 'addnote', 'antiadd', 'antiasing', 'antibot',
    'antidelete', 'antiedit', 'antiflood', 'antiforward', 'antikontak', 'antikudeta', 'antilink',
    'antilongtext', 'antimedia', 'antimention', 'antiphishing', 'antipromo', 'antipromote', 'antiraid',
    'antispam', 'antisticker', 'antiswgc', 'antitag', 'antitagsw', 'antitoxic', 'antiviewonce', 'antivirtex',
    'autoclear', 'autoreply', 'blmember', 'captcha', 'cleanghost', 'closegc', 'delete', 'dellistgc',
    'delnote', 'delrules', 'demote', 'disable', 'enable', 'ephemeral', 'filterkata', 'ftag', 'gabatal',
    'gaend', 'giveaway', 'goodbye', 'gsetbackup', 'gsetrestore', 'gsetting', 'guard', 'guardtest', 'h',
    'hidetag', 'hukuman', 'jadwalgc', 'jointrack', 'kick', 'kickcode', 'kickinaktif', 'lapor', 'listinaktif',
    'listmute', 'listnote', 'listreq', 'listwarn', 'lock', 'lockcmd', 'lockdown', 'lockinfo', 'member',
    'modlog', 'mute', 'newbie', 'note', 'notifdemote', 'notiflevel', 'notifpromote', 'opengc', 'pesanjadwal',
    'pinpesan', 'preset', 'promote', 'reqjoin', 'reqnotif', 'resetlink', 'resetwarn', 'rules', 'setdescgc',
    'setgoodbye', 'setintro', 'setnamegc', 'setppgc', 'setrules', 'setting', 'setwarn', 'setwelcome',
    'slowmode', 'tag', 'tagall', 'tempadmin', 'tolakjoin', 'tolakreq', 'trusted', 'unlockcmd', 'unlockdown',
    'unmute', 'unpinpesan', 'unwarn', 'warn', 'welcome', 'whitelistlink', 'xpchat'
])

export const OWNER_ONLY = new Set([
    'banchat', 'idgrup', 'kudeta', 'swgc', 'unbanchat'
])
