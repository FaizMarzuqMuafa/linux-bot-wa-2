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
import { formatWib } from '../../../core/runtime.js'
import { primaryPrefix } from '../../../core/plugin-engine.js'

const CHUNK = 20
const SHOW = 15
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

const digitsOf = (j) => String(j || '').split('@')[0].split(':')[0].replace(/\D/g, '')
const normNum = (n) => {
    let d = String(n || '').replace(/\D/g, '')
    if (d.startsWith('0')) d = '62' + d.slice(1)
    return d
}
const phoneOf = (r) => digitsOf(r.phone_number || r.pn || r.jid)

const methodLabel = (r) => {
    const v = String(r.request_method || '').toLowerCase()
    if (v.includes('invite')) return 'lewat link'
    if (v.includes('linked')) return 'lewat komunitas'
    if (v.includes('non_admin')) return 'ditambah member'
    return ''
}

const rowText = (r, i) => {
    const t = Number(r.request_time)
    const when = Number.isFinite(t) && t > 0 ? formatWib(t < 1e12 ? t * 1000 : t) : ''
    const via = methodLabel(r)
    return `${i + 1}. @${phoneOf(r)}${via ? ` · ${via}` : ''}${when ? `\n    ${when}` : ''}`
}

async function getPending(sock, jid) {
    const list = await sock.groupRequestParticipantsList(jid)
    return Array.isArray(list) ? list.filter(r => r?.jid) : []
}

const DEBOUNCE = () => Number(global.reqJoinDelay ?? 4000)
const COOLDOWN = () => Number(global.reqJoinCooldown ?? 60000)
const notifyTimers = (global.__reqJoinTimers ||= new Map())
const lastNotify = (global.__reqJoinLast ||= new Map())

const notifyOn = (jid) => !global.db?.reqnotifAllOff && !global.db?.reqnotifOff?.[jid]

function buildNotice(pending, p) {
    const N = pending.length
    const list = pending.slice(0, 5).map((r, i) => {
        const via = methodLabel(r)
        return `${i + 1}. +${phoneOf(r)}${via ? ` · ${via}` : ''}`
    }).join('\n')
    const more = N > 5 ? `\n…dan ${N - 5} lainnya` : ''

    const terima = [`▢ ${p}accreq all — ✅ Acc semua (${N})`]
    if (N > 1) terima.push(`▢ ${p}accreq 1 — ✅ Acc 1 pertama`)
    if (N > 5) terima.push(`▢ ${p}accreq 5 — ✅ Acc 5 pertama`)

    const personal = pending.slice(0, 5).map((r, i) => `▢ ${p}accreq ${phoneOf(r)} — ${i + 1}. +${phoneOf(r)}${methodLabel(r) ? ` (${methodLabel(r)})` : ''}`)

    const tolak = [`▢ ${p}tolakreq all — ❌ Tolak semua`]
    if (N > 1) tolak.push(`▢ ${p}tolakreq 1 — ❌ Tolak 1 pertama`)

    return {
        text: `📥 *PERMINTAAN BERGABUNG*\n\n*${N}* orang menunggu persetujuan:\n${list}${more}\n\nAdmin, ketik perintah di bawah:\n\n*Terima*\n${terima.join('\n')}\n\n*Pilih nomor (personal)*\n${personal.join('\n')}\n\n*Tolak*\n${tolak.join('\n')}\n\n_Tolak nomor tertentu: ${p}tolakreq <nomor> · Matikan notif: ${p}reqnotif off_`
    }
}

async function sendNotice(sock, jid) {
    let pending
    try { pending = await getPending(sock, jid) } catch { return }
    if (!pending.length) {
        await sleep(3000)
        try { pending = await getPending(sock, jid) } catch { return }
        if (!pending.length) return
    }

    let admins = []
    try {
        const meta = await sock.groupMetadata(jid)
        const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(j => digitsOf(j))
        admins = (meta?.participants || []).filter(x => x.admin && !me.includes(digitsOf(x.id))).map(x => x.id).slice(0, 50)
    } catch { }

    const p = primaryPrefix() ?? '.'
    const n = buildNotice(pending, p)
    lastNotify.set(jid, Date.now())

    await sock.sendMessage(jid, { text: n.text, mentions: admins })
}

async function onRequest(sock, u) {
    if (!u || u.action !== 'created') return
    const jid = u.id
    if (!jid || !String(jid).endsWith('@g.us') || !notifyOn(jid) || notifyTimers.has(jid)) return
    const wait = Math.max(DEBOUNCE(), (lastNotify.get(jid) || 0) + COOLDOWN() - Date.now())
    notifyTimers.set(jid, setTimeout(async () => {
        notifyTimers.delete(jid)
        try { await sendNotice(sock, jid) } catch (e) { console.error('[REQJOIN]', e.message) }
    }, wait))
}

global.__reqJoinHandler = onRequest
function hook(sock) {
    if (!sock?.ev || sock.__reqJoinHook) return
    sock.__reqJoinHook = true
    sock.ev.on('group.join-request', (u) => { Promise.resolve(global.__reqJoinHandler?.(sock, u)).catch(() => { }) })
}
hook(global.sock)
clearInterval(global.__reqJoinWatch)
global.__reqJoinWatch = setInterval(() => hook(global.sock), 5000)
global.__reqJoinWatch.unref?.()


const ACCESS = {
    accreq:    { group: true, admin: true, silent: true },
    accjoin:   { group: true, admin: true, silent: true },
    tolakreq:  { group: true, admin: true, silent: true },
    tolakjoin: { group: true, admin: true, silent: true },
    rejectreq: { group: true, admin: true, silent: true },
    listreq:   { group: true, admin: true },
    reqjoin:   { group: true, admin: true },
    reqnotif:  { group: true, admin: true }
}
const OWNER_ONLY = { group: false, admin: false, owner: true }

async function denied(m, ctx, rule) {
    const { sock, jid, reply, isOwner, isAdmin } = ctx
    const isGroup = String(jid || '').endsWith('@g.us')
    if (rule.owner && !isOwner) { await reply(global.mess?.owner || 'Khusus owner.'); return true }
    if (rule.group && !isGroup) { await reply(global.mess?.group || 'Fitur ini cuma jalan di dalam grup ya!'); return true }
    if (rule.admin && !isAdmin && !isOwner) {
        if (rule.silent) await sock.sendMessage(jid, { react: { text: '🚫', key: m.key } }).catch(() => null)
        else await reply(global.mess?.admin || 'Khusus admin.')
        return true
    }
    return false
}

export async function processRequests(m, ctx) {
    const { sock, text, command, prefix, jid, reply } = ctx
    const cmd = String(command || '').toLowerCase()
    const isReject = /^(tolakreq|tolakjoin|rejectreq)$/.test(cmd)

    let pending
    try {
        pending = await getPending(sock, jid)
    } catch (e) {
        return reply(`Gagal mengambil daftar permintaan.\n${waError(e)}`)
    }

    const tokens = String(text || '').split(/[\s,;]+/).filter(Boolean)

    if (!tokens.length) {
        return reply(
            `*${isReject ? 'TOLAK' : 'TERIMA'} PERMINTAAN BERGABUNG*\n\n` +
            `Menunggu: *${pending.length}* permintaan\n\n` +
            `Contoh:\n` +
            `${prefix}${cmd} all\n` +
            `${prefix}${cmd} 10\n` +
            `${prefix}${cmd} 628123456789 08123456780\n\n` +
            `Lihat daftar: ${prefix}listreq`
        )
    }

    if (!pending.length) return reply('📭 Tidak ada permintaan bergabung yang menunggu.')

    let targets = []
    const first = tokens[0].toLowerCase()

    if (/^(all|semua|everyone)$/.test(first)) {
        targets = pending
    } else if (tokens.length === 1 && /^\d{1,4}$/.test(first)) {
        const n = Number(first)
        if (n < 1) return reply('Jumlah minimal 1.')
        targets = pending.slice(0, n)
    } else {
        const wanted = new Set(tokens.map(normNum).filter(n => n.length >= 8))
        if (!wanted.size) return reply(`Format salah. Ketik *${prefix}${cmd}* untuk lihat contoh.`)
        targets = pending.filter(r => wanted.has(phoneOf(r)) || wanted.has(digitsOf(r.jid)))
        if (!targets.length) return reply('Nomor itu tidak ada di daftar permintaan.\nCek dengan ' + prefix + 'listreq')
    }

    if (targets.length > CHUNK) await reply(`⏳ Memproses ${targets.length} permintaan...`)

    const action = isReject ? 'reject' : 'approve'
    const okList = []
    let failed = 0
    let lastError = ''

    for (let i = 0; i < targets.length; i += CHUNK) {
        const part = targets.slice(i, i + CHUNK)
        try {
            const res = await sock.groupRequestParticipantsUpdate(jid, part.map(r => r.jid), action)
            if (Array.isArray(res) && res.length) {
                for (const r of res) {
                    const hit = part.find(p => p.jid === r.jid)
                    if (String(r.status) === '200') okList.push(hit || { jid: r.jid })
                    else failed++
                }
            } else {
                okList.push(...part)
            }
        } catch (e) {
            failed += part.length
            lastError = waError(e)
            if (/bukan admin/i.test(lastError)) break
        }
        if (i + CHUNK < targets.length) await sleep(1200)
    }

    const done = isReject ? 'ditolak' : 'diterima'
    const icon = isReject ? '❌' : '✅'
    const shown = okList.slice(0, SHOW).map(r => `• @${phoneOf(r) || digitsOf(r.jid)}`).join('\n')
    const rest = okList.length > SHOW ? `\n…dan ${okList.length - SHOW} lainnya` : ''

    let out = `${icon} *${okList.length}* permintaan ${done}`
    if (failed) out += `\n⚠️ ${failed} gagal${lastError ? `: ${lastError}` : ''}`
    if (okList.length) out += `\n\n${shown}${rest}`
    const left = Math.max(0, pending.length - okList.length)
    out += `\n\nSisa menunggu: ${left}`

    return reply(out, { mentions: okList.slice(0, SHOW).map(r => `${phoneOf(r) || digitsOf(r.jid)}@s.whatsapp.net`) })
}

export {
    CHUNK, SHOW, sleep, digitsOf, normNum, phoneOf, methodLabel, rowText,
    getPending, ACCESS, OWNER_ONLY, denied
}
