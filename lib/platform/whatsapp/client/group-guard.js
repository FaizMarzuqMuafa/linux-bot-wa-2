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

import { registerCleaner, saveDB } from '../../../core/runtime.js'
import { warnLimit, addWarn, addMute, getWarn, resetWarn, hasMutes, isMutedIds } from '../../../security/access-control.js'
import { WRAPPER_TYPES, isViewOnce } from './serialize.js'


const userOf = (jid) => String(jid || '').split('@')[0].split(':')[0]
const idsOf = (p) => [p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).map(userOf)

const META_TTL = 60 * 1000
const metaCache = new Map()

export async function getMeta(sock, jid, fresh = false) {
    const hit = metaCache.get(jid)
    if (!fresh && hit && Date.now() - hit.at < META_TTL) return hit.meta
    const meta = await sock.groupMetadata(jid)
    metaCache.set(jid, { meta, at: Date.now() })
    if (metaCache.size > 200) metaCache.delete(metaCache.keys().next().value)
    return meta
}

export const invalidateMeta = (jid) => metaCache.delete(jid)

export function groupMetaFromCache(jid) {
    const hit = metaCache.get(jid)
    return hit && Date.now() - hit.at < META_TTL ? hit.meta : undefined
}

registerCleaner('metaCache', (level) => {
    if (level === 'hard') return metaCache.clear()
    const now = Date.now()
    for (const [k, v] of metaCache) if (now - v.at > META_TTL) metaCache.delete(k)
})

export const memberId = userOf

export function findMember(meta, jid) {
    const u = userOf(jid)
    if (!u) return null
    return (meta?.participants || []).find(p => idsOf(p).includes(u)) || null
}

export const isAdminJid = (meta, ...jids) => jids.filter(Boolean).some(j => !!findMember(meta, j)?.admin)

export const botMember = (sock, meta) => findMember(meta, sock.user?.id) || findMember(meta, sock.user?.lid)
export const botIsAdmin = (sock, meta) => !!botMember(sock, meta)?.admin

export function resolveTargets(m, text, meta) {
    const raw = [
        ...(m.mentionedJid || []),
        m.quoted?.sender,
        ...(String(text || '').match(/\d{8,15}/g) || []).map(n => `${n}@s.whatsapp.net`)
    ]
    const found = new Map()
    for (const jid of raw) {
        const p = findMember(meta, jid)
        if (p) found.set(p.id, p)
    }
    return [...found.values()]
}

export function waError(e) {
    const msg = String(e?.message || e)
    if (/not-authorized|forbidden|403/i.test(msg) || e?.data === 403) return 'Akunmu bukan admin di grup ini.'
    if (/not-acceptable|406/i.test(msg)) return 'Permintaan ditolak WhatsApp.'
    return msg
}

const activityMigrated = new WeakSet()

function migrateActivity() {
    const db = global.db
    if (!db || activityMigrated.has(db)) return
    activityMigrated.add(db)
    const old = db.activity
    if (!old || typeof old !== 'object') return
    const groups = (db.groups ||= {})
    const since = Number(old.since) || Date.now()
    const countSince = Number(old.countSince) || since
    const jids = new Set([
        ...Object.keys(old.groups || {}), ...Object.keys(old.counts || {}),
        ...Object.keys(groups).filter(j => j.endsWith('@g.us'))
    ])
    for (const jid of jids) {
        if (!jid.endsWith('@g.us')) continue
        const g = (groups[jid] ||= {})
        if (!g.activity) g.activity = { since, countSince, seen: old.groups?.[jid] || {}, counts: old.counts?.[jid] || {} }
    }
    delete db.activity
    saveDB(db)
}

const activityOf = (jid) => {
    migrateActivity()
    const g = ((global.db.groups ||= {})[jid] ||= {})
    const a = (g.activity ||= {})
    a.since ||= Date.now()
    a.countSince ||= a.since
    a.seen ||= {}
    a.counts ||= {}
    return a
}

let saveTimer = null
function scheduleSave() {
    if (saveTimer) return
    saveTimer = setTimeout(() => {
        saveTimer = null
        saveDB(global.db)
    }, 60 * 1000)
    saveTimer.unref?.()
}

function trackActivity(m) {
    if (!m.sender || m.mtype === 'reactionMessage') return
    if (!String(m.chat || '').endsWith('@g.us')) return
    const user = userOf(m.sender)
    const a = activityOf(m.chat)
    a.seen[user] = Date.now()

    a.counts[user] = (a.counts[user] || 0) + 1
    scheduleSave()
}

export const getActivity = (jid) => { const a = activityOf(jid); return { since: a.since, seen: a.seen } }

export const getMessageCounts = (jid) => { const a = activityOf(jid); return { since: a.countSince, counts: a.counts } }

export function resetMessageCounts(jid) {
    const a = activityOf(jid)
    a.counts = {}
    a.countSince = Date.now()
    scheduleSave()
}

const LINK_WA = /(chat\.whatsapp\.com\/[\w-]{10,}|whatsapp\.com\/channel\/[\w-]+)/i
const LINK_ANY = /(https?:\/\/|www\.)\S+/i

export const DEFAULT_TOXIC = ['anjing', 'bangsat', 'bajingan', 'kontol', 'memek', 'ngentot', 'jancok', 'tolol', 'goblok', 'babi', 'brengsek', 'kampret']

const spam = new Map()
const warned = new Map()
const replied = new Map()
const deleted = new Map()
const edits = new Map()

const PLUS_MSG_KEYS = ['antivirtex', 'antiforward', 'antitag', 'antipromo', 'antimedia', 'antibot', 'antiphishing', 'slowmode']
const trustedHit = (g, ids) => !!g?.trusted && Object.values(g.trusted).some(e => e?.ids?.some(i => ids.includes(i)))

function floodCheck(chat, sender, cfg = {}) {
    const key = chat + sender
    const now = Date.now()
    const win = (Number(cfg.sec) || 6) * 1000
    const list = (spam.get(key) || []).filter(t => now - t < win)
    list.push(now)
    spam.set(key, list)
    if (spam.size > 500) for (const [k, v] of spam) if (now - v[v.length - 1] > 60000) spam.delete(k)
    return list.length > (Number(cfg.max) || 5)
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function idsOfSender(m, meta) {
    const jids = [m.sender, m.key.participant, m.key.participantAlt, m.key.participantPn].filter(Boolean)
    for (const j of jids) {
        const p = findMember(meta, j)
        if (p) return idsOf(p)
    }
    return [...new Set(jids.map(userOf))]
}

export async function notifyWarnKick(sock, chat, meta, memberJid, entry, kicked) {
    const admins = (meta?.participants || []).filter(p => p.admin && p.id !== botMember(sock, meta)?.id).map(p => p.id)
    const reasons = entry?.reasons?.length ? entry.reasons.map((r, i) => `${i + 1}. ${r}`).join('\n') : '-'
    const text = [
        '🚨 *Laporan batas peringatan*',
        `@${userOf(memberJid)} mencapai batas peringatan (${entry?.count ?? '?'}/${warnLimit(chat)}) dan ${kicked ? 'sudah dikeluarkan' : '*gagal dikeluarkan*, mohon tindak lanjut manual'}.`,
        '',
        'Riwayat alasan:',
        reasons,
        ...(admins.length ? ['', `Admin: ${admins.map(j => '@' + userOf(j)).join(' ')}`] : [])
    ].join('\n')
    await sock.sendMessage(chat, { text, mentions: [memberJid, ...admins] }).catch(() => null)
}

const adminCheckAt = new Map()
const noAdminNotice = new Map()

async function punish(sock, m, meta, reason, kick = false, warn = false) {
    if (!botIsAdmin(sock, meta)) {
        const now = Date.now()
        if (now - (adminCheckAt.get(m.chat) || 0) < 20_000) return
        adminCheckAt.set(m.chat, now)
        if (adminCheckAt.size > 200) adminCheckAt.delete(adminCheckAt.keys().next().value)

        const fresh = await getMeta(sock, m.chat, true).catch(() => null)
        if (fresh && botIsAdmin(sock, fresh)) {
            meta = fresh
        } else {
            if (now - (noAdminNotice.get(m.chat) || 0) > 10 * 60_000) {
                noAdminNotice.set(m.chat, now)
                if (noAdminNotice.size > 200) noAdminNotice.delete(noAdminNotice.keys().next().value)
                await sock.sendMessage(m.chat, { text: '⚠️ Penjaga grup mendeteksi pelanggaran, tapi bot *belum jadi admin* sehingga tidak bisa menghapus pesan atau mengeluarkan member.\nJadikan bot admin grup dulu ya.' }).catch(() => null)
            }
            return
        }
    }
    const delKey = { remoteJid: m.chat, fromMe: false, id: m.key.id, participant: m.key.participant || m.key.participantAlt || m.sender }
    const delRes = await sock.sendMessage(m.chat, { delete: delKey }).catch(e => { console.log('[ GUARD ] gagal hapus pesan:', e?.message || e); return null })
    console.log('[ GUARD ] hapus', m.mtype, JSON.stringify(delKey), delRes ? 'terkirim' : 'GAGAL')

    const key = m.chat + m.sender
    if (Date.now() - (warned.get(key) || 0) < 15000) return
    warned.set(key, Date.now())
    if (warned.size > 500) warned.delete(warned.keys().next().value)

    const hk = global.db?.groups?.[m.chat]?.hukuman
    if (hk?.on && !String(reason).startsWith('🧪')) warn = true

    if (warn) {
        const ids = idsOfSender(m, meta)
        const { count, limit } = addWarn(m.chat, ids, reason, m.sender)
        let text = `⚠️ @${userOf(m.sender)} ${reason}\nPeringatan *${count}/${limit}*`
        if (count < limit) {
            if (hk?.on && hk.muteAt && count >= hk.muteAt) {
                const mins = hk.muteMin || 10
                addMute(m.chat, ids, m.sender, mins * 60_000)
                text += `\n🔇 Kamu di-mute ${mins} menit.`
            }
            return sock.sendMessage(m.chat, { text, mentions: [m.sender] }).catch(() => null)
        }

        await sock.sendMessage(m.chat, { text: `${text}\nBatas peringatan tercapai, kamu dikeluarkan.`, mentions: [m.sender] }).catch(() => null)
        const entry = getWarn(m.chat, ids)
        const out = await sock.groupParticipantsUpdate(m.chat, [m.sender], 'remove').then(() => true).catch(() => false)
        if (out) resetWarn(m.chat, ids)
        await notifyWarnKick(sock, m.chat, meta, m.sender, entry, out)
        return
    }

    await sock.sendMessage(m.chat, { text: `⚠️ @${userOf(m.sender)} ${reason}${kick ? '\nKamu akan dikeluarkan.' : ''}`, mentions: [m.sender] }).catch(() => null)
    if (kick) await sock.groupParticipantsUpdate(m.chat, [m.sender], 'remove').catch(() => null)
}

export function layersOf(message) {
    const out = []
    let cur = message
    for (let depth = 0; cur && depth < 6; depth++) {
        out.push(cur)
        const key = WRAPPER_TYPES.find(k => cur[k]?.message)
        cur = key ? cur[key].message : null
    }
    return out
}
const isGroupStatus = (layers) => layers.some(l => l.groupStatusMessage || l.groupStatusMessageV2)
const isTagStatus = (layers) => layers.some(l =>
    l.groupStatusMentionMessage || l.statusMentionMessage ||
    (l.protocolMessage && [25, 'STATUS_MENTION_MESSAGE'].includes(l.protocolMessage.type))
)

const MEDIA_MAX_FILE = 12 * 1024 * 1024
const MEDIA_MAX_TOTAL = 48 * 1024 * 1024
const mediaCache = new Map()
const mediaSize = new Map()
let mediaTotal = 0

function dropMedia(id) {
    mediaCache.delete(id)
    mediaTotal -= mediaSize.get(id) || 0
    mediaSize.delete(id)
}

function cacheMedia(m) {
    if (!m.isMedia || typeof m.download !== 'function' || mediaCache.has(m.id)) return
    const len = Number(m.msg?.fileLength?.toString?.() ?? m.msg?.fileLength ?? 0)
    if (len > MEDIA_MAX_FILE) return

    const id = m.id
    mediaCache.set(id, (async () => {
        try {
            const buf = await m.download()
            if (!buf || buf.length > MEDIA_MAX_FILE) { dropMedia(id); return null }
            mediaSize.set(id, buf.length)
            mediaTotal += buf.length
            while (mediaTotal > MEDIA_MAX_TOTAL && mediaCache.size > 1) dropMedia(mediaCache.keys().next().value)
            return buf
        } catch {
            dropMedia(id)
            return null
        }
    })())
}

async function sendMedia(sock, chat, m, buf, note, mentions) {
    const msg = m.msg || {}
    const caption = [note, m.body].filter(Boolean).join('\n\n')

    switch (m.mtype) {
        case 'imageMessage':
            return sock.sendMessage(chat, { image: buf, caption, mentions })
        case 'videoMessage':
            return sock.sendMessage(chat, { video: buf, caption, mentions, gifPlayback: !!msg.gifPlayback, mimetype: msg.mimetype })
        case 'audioMessage':
            await sock.sendMessage(chat, { text: note, mentions })
            return sock.sendMessage(chat, { audio: buf, mimetype: msg.mimetype || 'audio/ogg; codecs=opus', ptt: !!msg.ptt })
        case 'stickerMessage':
            await sock.sendMessage(chat, { text: note, mentions })
            return sock.sendMessage(chat, { sticker: buf })
        case 'documentMessage':
            return sock.sendMessage(chat, { document: buf, mimetype: msg.mimetype, fileName: msg.fileName || 'file', caption, mentions })
        default:
            return false
    }
}

async function onRevoke(sock, m, g) {
    const target = m.message.protocolMessage
    const id = target?.key?.id
    const original = deleted.get(id)
    if (!original || m.fromMe || original.fromMe) return

    const author = original.key.participant || original.sender
    const mentions = [author, m.sender].filter(Boolean)
    const by = m.sender && m.sender !== author ? `\n_dihapus oleh @${userOf(m.sender)}_` : ''
    const note = `🛡️ *ANTIDELETE*\n@${userOf(author)} menghapus pesan${by}`
    const text = edits.get(id) ?? (original.message?.conversation || original.message?.extendedTextMessage?.text)

    if (text) {
        return sock.sendMessage(m.chat, { text: `${note}\n\n${text}`, mentions })
    }

    if (original.isMedia) {
        const buf = await mediaCache.get(id)?.catch(() => null)
        if (buf) {
            const sent = await sendMedia(sock, m.chat, original, buf, note, mentions).catch(() => false)
            if (sent !== false) return
        }
    }

    await sock.sendMessage(m.chat, { text: note, mentions })
    await sock.sendMessage(m.chat, { forward: original }).catch(() => null)
}

function textOfMessage(message) {
    for (const l of layersOf(message)) {
        const t = l.conversation || l.extendedTextMessage?.text || l.imageMessage?.caption || l.videoMessage?.caption || l.documentMessage?.caption
        if (t) return t
    }
    return ''
}

async function onEdit(sock, m) {
    const pm = m.message.protocolMessage
    const id = pm?.key?.id
    if (!id || !pm.editedMessage) return

    const original = deleted.get(id)
    if (m.fromMe || original?.fromMe) return

    const after = textOfMessage(pm.editedMessage)
    if (!after) return

    const before = edits.get(id) ?? original?.body ?? ''
    if (before === after) return

    edits.set(id, after)
    if (edits.size > 300) edits.delete(edits.keys().next().value)

    const cut = (t) => (t.length > 700 ? `${t.slice(0, 700)}…` : t)
    const lines = [`✏️ *ANTIEDIT*`, `@${userOf(m.sender)} mengedit pesan`]
    lines.push('', before ? `*Sebelum:*\n${cut(before)}` : '_Pesan asli tidak tersimpan (dikirim sebelum bot aktif)._', '', `*Sesudah:*\n${cut(after)}`)
    await sock.sendMessage(m.chat, { text: lines.join('\n'), mentions: [m.sender] })
}

async function revealViewOnce(sock, m, g) {
    if (!m.isMedia || !['imageMessage', 'videoMessage', 'audioMessage'].includes(m.mtype)) return false

    const kind = { imageMessage: 'foto', videoMessage: 'video', audioMessage: 'audio / VN' }[m.mtype]
    let err = null
    const buf = await m.download().catch(e => { err = e; return null })
    if (!buf) {
        console.error(`[ANTIVIEWONCE] gagal membuka ${kind} dari ${m.sender}:`, err?.message || err)
        await sock.sendMessage(m.chat, {
            text: `👁️ *ANTI SEKALI LIHAT*\nGagal membuka ${kind} sekali lihat dari @${userOf(m.sender)}.\n_${String(err?.message || 'media tidak bisa diunduh').slice(0, 120)}_`,
            mentions: [m.sender]
        }, { quoted: m }).catch(() => null)
        return false
    }

    const note = `👁️ *ANTI SEKALI LIHAT*\n@${userOf(m.sender)} mengirim ${kind} sekali lihat`
    const sent = await sendMedia(sock, m.chat, m, buf, note, [m.sender]).catch(() => false)
    return sent !== false
}

export async function groupGuard(sock, m, { isOwner = false } = {}) {
    try {
        const layers = layersOf(m.message)
        const tagSw = isTagStatus(layers)

        if (m.mtype === 'protocolMessage' && !tagSw) {
            const g = global.db?.groups?.[m.chat]
            const type = m.message?.protocolMessage?.type
            if (g?.antidelete?.on && type === 0) await onRevoke(sock, m, g)
            else if (g?.antiedit?.on && (type === 14 || type === 'MESSAGE_EDIT')) await onEdit(sock, m)
            return
        }

        if (m.mtype !== 'protocolMessage') trackActivity(m)

        const g = global.db?.groups?.[m.chat]
        if (!g) return

        if (g.antidelete?.on || g.antiedit?.on) {
            deleted.set(m.id, m)
            if (deleted.size > 300) {
                const oldest = deleted.keys().next().value
                deleted.delete(oldest)
                edits.delete(oldest)
                dropMedia(oldest)
            }
            if (g.antidelete?.on && !m.fromMe) cacheMedia(m)
        }

        if (m.fromMe) return
        const testMode = Number(g.guardtest?.until) > Date.now()
        if (isOwner && !testMode) return
        if (!(g.antilink?.on || g.antitoxic?.on || g.antispam?.on || g.autoreply?.on ||
            g.antisticker?.on || g.antiswgc?.on || g.antitagsw?.on || g.antiviewonce?.on || hasMutes(g) ||
            PLUS_MSG_KEYS.some(k => g[k]?.on))) return

        const body = m.body || ''
        let meta = null
        const exempt = async () => {
            meta ||= await getMeta(sock, m.chat)
            if (testMode) return false
            return isAdminJid(meta, m.sender, m.key.participant, m.key.participantAlt, m.key.participantPn) ||
                trustedHit(g, idsOfSender(m, meta))
        }

        const hit = (reason, kick, warn) =>
            punish(sock, m, meta, testMode ? `🧪 (mode tes) ${reason}` : reason, testMode ? false : kick, testMode ? false : warn)

        if (hasMutes(g)) {
            meta ||= await getMeta(sock, m.chat)
            if (isMutedIds(g.muted, idsOfSender(m, meta))) {
                if (botIsAdmin(sock, meta)) await sock.sendMessage(m.chat, { delete: m.key }).catch(() => null)
                return
            }
        }

        if (g.antitagsw?.on && tagSw && !(await exempt())) {
            return hit('dilarang menandai grup ini di status.', !!g.antitagsw.kick, !!g.antitagsw.warn)
        }

        if (g.antiswgc?.on && isGroupStatus(layers) && !(await exempt())) {
            return hit('dilarang mengirim status grup di sini.', !!g.antiswgc.kick, !!g.antiswgc.warn)
        }

        if (g.antisticker?.on && m.mtype === 'stickerMessage' && !(await exempt())) {
            return hit('dilarang mengirim sticker di grup ini.', !!g.antisticker.kick, !!g.antisticker.warn)
        }

        if (g.antiviewonce?.on && isViewOnce(m, layers)) {
            const ok = await revealViewOnce(sock, m, g)
            if (ok && g.antiviewonce.del) {
                meta ||= await getMeta(sock, m.chat)
                if (botIsAdmin(sock, meta)) await sock.sendMessage(m.chat, { delete: m.key }).catch(() => null)
            }
            return
        }

        if (global.guardPlusMessage && await global.guardPlusMessage(sock, m, { g, layers, exempt, hit })) return

        if (g.antilink?.on && body && (g.antilink.all ? LINK_ANY : LINK_WA).test(body) && !global.xLinkAllowed?.(g, body) && !(await exempt())) {
            return hit('dilarang mengirim link di grup ini.', !!g.antilink.kick, !!g.antilink.warn)
        }

        if (g.antitoxic?.on && body) {
            const words = new Set(g.antitoxic.words || DEFAULT_TOXIC)
            const tokens = body.toLowerCase().match(/[a-z0-9]+/g) || []
            if (tokens.some(t => words.has(t)) && !(await exempt())) {
                return hit('jaga bahasa ya, kata kasar dilarang di grup ini.', false, !!g.antitoxic.warn)
            }
        }

        if (g.antispam?.on && floodCheck(m.chat, m.sender, g.antispam) && !(await exempt())) {
            return hit('jangan spam di grup ini.', false, !!g.antispam.warn)
        }

        if (g.autoreply?.on && body) {
            const lower = body.toLowerCase()
            for (const [trigger, answer] of Object.entries(g.autoreply.rules || {})) {
                const hit = new RegExp(`(^|\\s)${escapeRegex(trigger)}(\\s|$|[?!.,])`, 'i').test(lower)
                if (!hit) continue
                const key = m.chat + trigger
                if (Date.now() - (replied.get(key) || 0) < 10000) break
                replied.set(key, Date.now())
                await sock.sendMessage(m.chat, { text: answer }, { quoted: m })
                break
            }
        }
    } catch (e) {
        console.error('[GROUP GUARD]', e.message)
    }
}
