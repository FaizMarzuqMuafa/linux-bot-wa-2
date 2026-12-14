import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import * as baileysModule from '@whiskeysockets/baileys';
import { resolveBaileys } from './baileysLoader.js';
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict'

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const { areJidsSameUser } = resolveBaileys(baileysModule)

const SEWA_FILE = path.join(__dirname, 'database', 'sewa.json')
let monitor = null
let connection = null
let running = false

function ensureFile() {
    fs.mkdirSync(path.dirname(SEWA_FILE), { recursive: true })
    if (!fs.existsSync(SEWA_FILE)) fs.writeFileSync(SEWA_FILE, '{}')
}

function normalizeRecord(key, value, now = Date.now()) {
    if (!value || typeof value !== 'object') return null
    const rawGroupId = String(value.groupId || key || '').trim()
    if (!rawGroupId) return null
    if (value.status === 'pending') {
        const requestedAt = Number(value.requestedAt) > 0 ? Number(value.requestedAt) : now
        return {
            groupId: rawGroupId,
            legacyRef: '',
            startTime: requestedAt,
            endTime: 0,
            expired: 0,
            status: 'pending',
            warned24h: false,
            appliedOrderRefs: [],
            notifiedAt: 0,
            leaveAttemptedAt: 0,
            leftAt: 0,
            lastError: '',
            durationSeconds: Number(value.durationSeconds) > 0 ? Number(value.durationSeconds) : 0,
            requestedAt,
            pendingUntil: Number(value.pendingUntil) > 0 ? Number(value.pendingUntil) : 0,
            notifyJid: value.notifyJid ? String(value.notifyJid) : '',
            groupName: value.groupName ? String(value.groupName) : ''
        }
    }
    const endTime = Number(value.endTime ?? value.expired ?? value.expiresAt ?? 0)
    if (!Number.isFinite(endTime) || endTime <= 0) return null
    const startTime = Number(value.startTime ?? value.startAt ?? now)
    const status = endTime > now && value.status !== 'left' ? 'active' : (value.status === 'left' ? 'left' : 'expired')
    return {
        groupId: rawGroupId,
        legacyRef: value.legacyRef ? String(value.legacyRef) : (rawGroupId.endsWith('@g.us') ? '' : rawGroupId),
        startTime: Number.isFinite(startTime) && startTime > 0 ? startTime : now,
        endTime,
        expired: endTime,
        status,
        warned24h: Boolean(value.warned24h ?? value.warned),

        appliedOrderRefs: Array.isArray(value.appliedOrderRefs)
            ? [...new Set(value.appliedOrderRefs.map(ref => String(ref || '').trim()).filter(Boolean))].slice(-100)
            : [],
        notifiedAt: Number(value.notifiedAt || 0),
        leaveAttemptedAt: Number(value.leaveAttemptedAt || 0),
        leftAt: Number(value.leftAt || 0),
        lastError: value.lastError ? String(value.lastError) : ''
    }
}

function loadRaw() {
    ensureFile()
    try {
        const raw = fs.readFileSync(SEWA_FILE, 'utf8').trim()
        if (!raw) return {}
        const parsed = JSON.parse(raw)
        return parsed && typeof parsed === 'object' ? parsed : {}
    } catch {
        return {}
    }
}

function load() {
    const raw = loadRaw()
    const result = {}
    const now = Date.now()
    if (Array.isArray(raw)) {
        for (const item of raw) {
            const record = normalizeRecord(item?.groupId, item, now)
            if (record) result[record.groupId] = record
        }
    } else {
        for (const [key, value] of Object.entries(raw)) {
            const record = normalizeRecord(key, value, now)
            if (record) result[record.groupId] = record
        }
    }
    return result
}

function save(data) {
    ensureFile()
    const normalized = {}
    for (const [key, value] of Object.entries(data || {})) {
        const record = normalizeRecord(key, value)
        if (record) normalized[record.groupId] = { ...value, ...record }
    }
    const tmp = `${SEWA_FILE}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(normalized, null, 2))
    fs.renameSync(tmp, SEWA_FILE)
    return normalized
}

function add(groupId, totalDetik, options = {}) {
    const jid = String(groupId || '').trim()
    const seconds = Number(totalDetik)
    if (!jid.endsWith('@g.us')) throw new Error('ID grup tidak valid.')
    if (!Number.isFinite(seconds) || seconds <= 0) throw new Error('Durasi sewa tidak valid.')
    const data = load()
    const now = Date.now()
    const orderRef = String(options?.orderRef || '').trim().toUpperCase()
    const previous = data[jid]

    if (orderRef && previous?.appliedOrderRefs?.includes(orderRef)) return previous

    const baseTime = orderRef && previous && previous.status === 'active' && Number(previous.endTime) > now
        ? Number(previous.endTime)
        : now
    const endTime = baseTime + Math.floor(seconds * 1000)
    const appliedOrderRefs = [...new Set([...(previous?.appliedOrderRefs || []), ...(orderRef ? [orderRef] : [])])].slice(-100)
    const record = {
        groupId: jid,
        legacyRef: previous?.legacyRef || '',
        startTime: orderRef && previous && Number(previous.startTime) > 0 ? Number(previous.startTime) : now,
        endTime,
        expired: endTime,
        status: 'active',
        // Sewa yang durasinya <= 24 jam tidak perlu peringatan "sisa < 24 jam"; kalau tidak, grup
        // langsung dikirimi peringatan itu pada putaran monitor pertama (30 detik setelah diaktifkan).
        warned24h: endTime - now <= 86400000,
        appliedOrderRefs,
        notifiedAt: 0,
        leaveAttemptedAt: 0,
        leftAt: 0,
        lastError: ''
    }
    data[jid] = record
    save(data)
    return record
}

function remove(groupId) {
    const data = load()
    const jid = String(groupId || '').trim()
    if (data[jid]) {
        delete data[jid]
        save(data)
        return true
    }
    const entry = Object.entries(data).find(([, record]) => String(record?.legacyRef || '') === jid || String(record?.groupId || '') === jid)
    if (!entry) return false
    delete data[entry[0]]
    save(data)
    return true
}

function list(activeOnly = false) {
    const data = load()
    const now = Date.now()
    return Object.values(data)
        .filter(item => !activeOnly || (item.status === 'active' && Number(item.endTime) > now))
        .sort((a, b) => Number(a.endTime) - Number(b.endTime))
}

function botIsParticipant(metadata, sock) {
    const botIds = [sock?.user?.id, sock?.user?.lid].filter(Boolean)
    return (metadata?.participants || []).some(p => {
        const ids = [p?.id, p?.jid, p?.lid, p?.phoneNumber].filter(Boolean)
        return botIds.some(botId => ids.some(id => {
            try {
                return areJidsSameUser(String(id), String(botId))
            } catch {
                return String(id) === String(botId)
            }
        }))
    })
}

async function resolveGroupId(sock, record) {
    const raw = String(record?.groupId || '').trim()
    if (raw.endsWith('@g.us')) return raw
    if (!raw) return ''
    try {
        if (typeof sock?.groupGetInviteInfo === 'function') {
            const info = await sock.groupGetInviteInfo(raw)
            const jid = String(info?.id || info?.jid || '').trim()
            if (jid.endsWith('@g.us')) return jid
        }
    } catch (error) {
        record.lastError = String(error?.message || error)
    }
    return ''
}

function formatWib(value) {
    return `${new Date(Number(value)).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB`
}

async function resolveGroupName(sock, targetGroupId) {
    try {
        const metadata = await sock.groupMetadata(targetGroupId)
        const subject = String(metadata?.subject || '').trim()
        if (subject) return subject
    } catch {}
    return '-'
}

async function sendOwnerContact(sock, targetGroupId) {
    const ownerNumber = String(global.owner || '').replace(/\D/g, '')
    if (!ownerNumber) return false
    const ownerName = String(global.namaOwner || 'Owner Bot').replace(/[\r\n;]/g, ' ').trim() || 'Owner Bot'
    const vcard =
        'BEGIN:VCARD\n' +
        'VERSION:3.0\n' +
        `N:;${ownerName};;;\n` +
        `FN:${ownerName}\n` +
        'ORG:Owner Bot\n' +
        `TEL;type=CELL;type=VOICE;waid=${ownerNumber}:+${ownerNumber}\n` +
        'END:VCARD'
    for (let attempt = 1; attempt <= 2; attempt++) {
        try {
            await sock.sendMessage(targetGroupId, { contacts: { displayName: ownerName, contacts: [{ vcard }] } })
            return true
        } catch (error) {
            if (attempt === 2) console.error(`[SEWA OWNER CONTACT] ${targetGroupId}:`, error?.message || error)
        }
    }
    return false
}

async function notifyExpired(sock, record, targetGroupId) {
    if (record.notifiedAt) return true
    const groupName = await resolveGroupName(sock, targetGroupId)
    const active = Number(record.endTime) > Date.now()
    const message =
        `*Yah masa sewa bot abis nih🥺*\n\n` +
        `🍁Nama grup : ${groupName}\n` +
        `🆔 Id grup : ${targetGroupId}\n` +
        `🕒 Tanggal mulai : ${formatWib(record.startTime)}\n` +
        `⏰ Waktu Berakhir : ${formatWib(record.endTime)}\n` +
        `🌐 Status : ${active ? 'aktif' : 'berakhir'}\n\n` +
        `> 💡 silahkan hubungi nomor owner dibawah untuk membeli masa sewa bot kembali, terimakasih`
    try {
        await sock.sendMessage(targetGroupId, { text: message })
        record.notifiedAt = Date.now()
    } catch (error) {
        record.lastError = String(error?.message || error)
        return false
    }
    // Kartu kontak owner dikirim setelah teks; gagal kirim kontak tidak menghalangi bot keluar.
    await sendOwnerContact(sock, targetGroupId)
    return true
}

async function notifyWarning(sock, record) {
    if (record.warned24h) return
    const remaining = Math.max(0, Number(record.endTime) - Date.now())
    if (remaining > 86400000) return
    try {
        await sock.sendMessage(record.groupId, {
            text:
                `⚠️ *SEWA BOT AKAN BERAKHIR*\n\n` +
                `🆔 Grup: *${record.groupId}*\n` +
                `⏰ Berakhir: *${new Date(record.endTime).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB*\n\n` +
                `Sisa waktu kurang dari 24 jam. Hubungi owner untuk perpanjangan.`
        })
        record.warned24h = true
    } catch (error) {
        record.lastError = String(error?.message || error)
    }
}

// ───────── Sewa lewat link grup yang butuh persetujuan admin ─────────
// Sewa disimpan berstatus 'pending'; aktif otomatis begitu bot resmi masuk grup, dibatalkan bila ditolak admin
// (event group.join-request) atau tidak disetujui sampai PENDING_TIMEOUT_MS.
const PENDING_TIMEOUT_MS = 24 * 60 * 60 * 1000
const PENDING_CHECK_MS = 45 * 1000
const pendingCheckedAt = new Map()
const pendingRejected = new Map()

async function isBotMember(sock, groupId) {
    try {
        const metadata = await sock.groupMetadata(groupId)
        return botIsParticipant(metadata, sock)
    } catch {
        return false
    }
}

function addPending(groupId, totalDetik, meta = {}) {
    const jid = String(groupId || '').trim()
    const seconds = Number(totalDetik)
    if (!jid.endsWith('@g.us')) throw new Error('ID grup tidak valid.')
    if (!Number.isFinite(seconds) || seconds <= 0) throw new Error('Durasi sewa tidak valid.')
    const data = load()
    const now = Date.now()
    data[jid] = {
        groupId: jid,
        status: 'pending',
        durationSeconds: Math.floor(seconds),
        requestedAt: now,
        pendingUntil: now + PENDING_TIMEOUT_MS,
        notifyJid: String(meta.notifyJid || ''),
        groupName: String(meta.groupName || '')
    }
    pendingRejected.delete(jid)
    pendingCheckedAt.delete(jid)
    save(data)
    return load()[jid]
}

function ownerJid() {
    const owner = String(global.owner || '').replace(/\D/g, '')
    return owner ? `${owner}@s.whatsapp.net` : ''
}

async function notifyPendingResult(sock, record, text) {
    const targets = [...new Set([record.notifyJid, ownerJid()].filter(Boolean))]
    for (const target of targets) {
        try {
            await sock.sendMessage(target, { text })
            return
        } catch (error) {
            console.error(`[SEWA PENDING NOTIFY] ${target}:`, error?.message || error)
        }
    }
}

// Dipanggil dari event 'group.join-request'. Hanya permintaan milik bot sendiri yang ditolak/dibatalkan yang dihitung.
function handleJoinRequest(update, sock = connection) {
    try {
        const groupId = String(update?.id || '')
        const action = String(update?.action || '').toLowerCase()
        if (!groupId || !['rejected', 'revoked'].includes(action)) return false
        const record = load()[groupId]
        if (!record || record.status !== 'pending') return false
        const botIds = [sock?.user?.id, sock?.user?.lid].filter(Boolean)
        const participant = String(update?.participant || '')
        const mine = botIds.some(botId => {
            try { return areJidsSameUser(participant, String(botId)) } catch { return participant === String(botId) }
        })
        if (!mine) return false
        pendingRejected.set(groupId, action)
        processOnce(sock).catch(() => {})
        return true
    } catch (error) {
        console.error('[SEWA JOIN REQUEST]', error?.message || error)
        return false
    }
}

async function processPending(sock, data, record, now) {
    const groupId = record.groupId
    const rejected = pendingRejected.get(groupId)
    if (rejected) {
        pendingRejected.delete(groupId)
        pendingCheckedAt.delete(groupId)
        delete data[groupId]
        await notifyPendingResult(sock, record,
            `❌ *PERMINTAAN BERGABUNG DITOLAK*\n\n` +
            `🍁 Grup: ${record.groupName || '-'}\n` +
            `🆔 Id grup: ${groupId}\n\n` +
            `Admin grup menolak permintaan bot, jadi sewa dibatalkan.`)
        return true
    }

    if (now - (pendingCheckedAt.get(groupId) || 0) < PENDING_CHECK_MS) return false
    pendingCheckedAt.set(groupId, now)

    let groupName = record.groupName
    let member = false
    try {
        const metadata = await sock.groupMetadata(groupId)
        member = botIsParticipant(metadata, sock)
        if (member && metadata?.subject) groupName = String(metadata.subject)
    } catch {}

    if (member) {
        const seconds = Number(record.durationSeconds) > 0 ? Number(record.durationSeconds) : 0
        if (!seconds) {
            delete data[groupId]
            return true
        }
        const endTime = now + Math.floor(seconds * 1000)
        data[groupId] = {
            groupId,
            legacyRef: '',
            startTime: now,
            endTime,
            expired: endTime,
            status: 'active',
            warned24h: endTime - now <= 86400000,
            appliedOrderRefs: [],
            notifiedAt: 0,
            leaveAttemptedAt: 0,
            leftAt: 0,
            lastError: ''
        }
        pendingCheckedAt.delete(groupId)
        await notifyPendingResult(sock, record,
            `✅ *PERMINTAAN BERGABUNG DISETUJUI*\n\n` +
            `🍁 Grup: ${groupName || '-'}\n` +
            `🆔 Id grup: ${groupId}\n` +
            `⏰ Berakhir: ${formatWib(endTime)}\n\n` +
            `Sewa sudah aktif sejak admin menyetujui.`)
        return true
    }

    if (record.pendingUntil && now >= record.pendingUntil) {
        pendingCheckedAt.delete(groupId)
        delete data[groupId]
        await notifyPendingResult(sock, record,
            `⌛ *SEWA DIBATALKAN*\n\n` +
            `🍁 Grup: ${record.groupName || '-'}\n` +
            `🆔 Id grup: ${groupId}\n\n` +
            `Permintaan bergabung tidak disetujui admin dalam ${Math.round(PENDING_TIMEOUT_MS / 3600000)} jam, jadi sewa dibatalkan.`)
        return true
    }
    return false
}

async function processOnce(sock = connection) {
    if (running || !sock?.user) return
    running = true
    try {
        const data = load()
        const now = Date.now()
        let changed = false
        for (const record of Object.values(data)) {
            if (!record?.groupId) continue
            if (record.status === 'left') continue
            if (record.status === 'pending') {
                if (await processPending(sock, data, record, now)) changed = true
                continue
            }
            const targetGroupId = await resolveGroupId(sock, record)
            if (!targetGroupId) {
                if (Number(record.endTime) <= now) record.status = 'expired_pending_leave'
                record.lastError = record.lastError || 'ID grup tidak dapat di-resolve dari data sewa.'
                changed = true
                continue
            }
            if (record.groupId !== targetGroupId) {
                record.legacyRef = record.groupId
                record.groupId = targetGroupId
                changed = true
            }
            if (Number(record.endTime) > now) {
                await notifyWarning(sock, record)
                changed = true
                continue
            }
            if (record.status !== 'expired' && record.status !== 'expired_pending_leave') {
                record.status = 'expired_pending_leave'
                changed = true
            }
            if (!record.notifiedAt) {
                const notified = await notifyExpired(sock, record, targetGroupId)
                changed = true
                if (!notified) continue
            }
            try {
                const metadata = await sock.groupMetadata(targetGroupId)
                if (!botIsParticipant(metadata, sock)) {
                    record.status = 'left'
                    record.leftAt = record.leftAt || now
                    record.lastError = ''
                    changed = true
                    continue
                }
            } catch (error) {
                record.lastError = String(error?.message || error)
                record.leaveAttemptedAt = now
                changed = true
                continue
            }
            try {
                record.leaveAttemptedAt = now
                await sock.groupLeave(targetGroupId)
                record.status = 'left'
                record.leftAt = Date.now()
                record.lastError = ''
                changed = true
                console.log(`[SEWA EXPIRED] ${targetGroupId} -> bot keluar`)
                const owner = String(global.owner || '').replace(/\D/g, '')
                if (owner) {
                    await sock.sendMessage(`${owner}@s.whatsapp.net`, {
                        text: `📢 *SEWA EXPIRED*\n\nGrup: *${targetGroupId}*\nStatus: *Bot sudah keluar*\nExpired: *${new Date(record.endTime).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB*`
                    }).catch(() => {})
                }
            } catch (error) {
                record.status = 'expired_pending_leave'
                record.lastError = String(error?.message || error)
                changed = true
                console.error(`[SEWA LEAVE ERROR] ${targetGroupId}:`, error?.message || error)
            }
        }
        if (changed) save(data)
    } catch (error) {
        console.error('[SEWA SCHEDULER ERROR]', error?.stack || error)
    } finally {
        running = false
    }
}

function setConnection(sock) {
    connection = sock || null
    return connection
}

function startMonitor(sock, intervalMs = 30000) {
    connection = sock || connection
    if (monitor) return monitor
    monitor = setInterval(() => processOnce(connection), Math.max(10000, Number(intervalMs) || 30000))
    processOnce(connection).catch(error => console.error('[SEWA START ERROR]', error?.stack || error))
    return monitor
}

function stopMonitor() {
    if (monitor) clearInterval(monitor)
    monitor = null
    connection = null
    running = false
}

export default {
    load,
    save,
    add,
    addPending,
    isBotMember,
    handleJoinRequest,
    remove,
    list,
    setConnection,
    startMonitor,
    stopMonitor,
    processOnce,
    SEWA_FILE
}
