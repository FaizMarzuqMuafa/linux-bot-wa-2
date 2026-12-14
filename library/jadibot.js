import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import * as cryptoModule from "crypto";
import * as pinoModule from "pino";
import * as baileysModule from '@whiskeysockets/baileys';
import { resolveBaileys } from './baileysLoader.js';
import * as upsertPolicyModule from "../source/upsertPolicy.js";
import { pesanDariBot } from "./antreanKirim.js";
import { buatCacheGrupSocket } from "./groupCache.js";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict'

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const crypto = (cryptoModule.default ?? cryptoModule)
const pino = (pinoModule.default ?? pinoModule)
const {
    default: makeWASocket,
    useMultiFileAuthState,
    makeInMemoryStore,
    makeCacheableSignalKeyStore,
    DisconnectReason
} = resolveBaileys(baileysModule)
const { shouldProcessLiveAppendMessage, isCommandCandidate } = upsertPolicyModule.default
const waConn = globalThis.sharedServices.waConnection

const PROJECT_ROOT = path.resolve(__dirname, '..')
const PROJECT_JADIBOT_ROOT = path.join(PROJECT_ROOT, 'connection', 'jadibot')
const LEGACY_JADIBOT_ROOT = path.join(process.cwd(), 'connection', 'jadibot')
function hasJadibotAuthState(root) {
    try {
        if (fs.existsSync(path.join(root, 'creds.json'))) return true
        return fs.readdirSync(root, { withFileTypes: true }).some(entry =>
            entry.isDirectory() && fs.existsSync(path.join(root, entry.name, 'creds.json'))
        )
    } catch { return false }
}
const useLegacyJadibotRoot = path.resolve(LEGACY_JADIBOT_ROOT) !== path.resolve(PROJECT_JADIBOT_ROOT) &&
    fs.existsSync(LEGACY_JADIBOT_ROOT) && (
        !fs.existsSync(PROJECT_JADIBOT_ROOT) ||
        (hasJadibotAuthState(LEGACY_JADIBOT_ROOT) && !hasJadibotAuthState(PROJECT_JADIBOT_ROOT))
    )
const ROOT = useLegacyJadibotRoot ? LEGACY_JADIBOT_ROOT : PROJECT_JADIBOT_ROOT
const PROJECT_META_FILE = path.join(PROJECT_ROOT, 'library', 'database', 'jadibot-session.json')
const LEGACY_META_FILE = path.join(process.cwd(), 'library', 'database', 'jadibot-session.json')
const META_FILE = path.resolve(LEGACY_META_FILE) !== path.resolve(PROJECT_META_FILE) &&
    fs.existsSync(LEGACY_META_FILE) && !fs.existsSync(PROJECT_META_FILE)
    ? LEGACY_META_FILE
    : PROJECT_META_FILE
const logger = pino({ level: global.runtimeConfig?.logLevel || 'silent' })
const WA_VERSION = String(
    global.runtimeConfig?.waVersion ||
    global.waVersion ||
    '2,3000,1044539926'
).split(',').map(v => Number(v.trim())).filter(Number.isFinite)

const sessions = new Map()

const pendingPairs = new Map()
let notify = null
let notifyCard = null
let shuttingDown = false
const JADIBOT_DAY_MS = 24 * 60 * 60 * 1000
const PAIRING_CODE_TTL_MS = 60 * 1000
const PAIRING_MAX_RENEWALS = 3
const JADIBOT_EXPIRY_INTERVAL_MS = 60 * 1000
let expirySweepInFlight = false

function normalizeDurationDays(value) {
    const days = Number(value)
    return Number.isSafeInteger(days) && days >= 1 && days <= 3650 ? days : 0
}

function ensureDirs() {
    fs.mkdirSync(ROOT, { recursive: true })
    fs.mkdirSync(path.dirname(META_FILE), { recursive: true })
}

function normalizePhone(value) {
    return waConn.normalizePairingNumber(value) || String(value || '').replace(/\D/g, '')
}

function normalizeNumber(value) {
    return String(value || '').replace(/\D/g, '')
}

function hashId(value) {
    return crypto.createHash('sha256').update(String(value || '')).digest('hex').slice(0, 24)
}

function makeSessionId(meta = {}) {
    const orderRef = String(meta.orderRef || '').trim()
    if (orderRef) return `order-${hashId(orderRef)}`

    return `owner-${hashId(`${meta.ownerJid || ''}|${normalizeNumber(meta.phoneNumber)}`)}`
}

function safeSessionId(value) {
    const id = String(value || '')
    return /^[a-zA-Z0-9_-]{1,100}$/.test(id) ? id : `session-${hashId(id)}`
}

function sessionPath(sessionId) {
    return path.join(ROOT, safeSessionId(sessionId))
}

function rawReadMeta() {
    ensureDirs()
    try {
        return JSON.parse(fs.readFileSync(META_FILE, 'utf8'))
    } catch {
        return null
    }
}

function writeSessionStore(store) {
    ensureDirs()
    const tmp = `${META_FILE}.${process.pid}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(store, null, 2))
    fs.renameSync(tmp, META_FILE)
}

function migrateLegacyAuthFiles(sessionId) {

    ensureDirs()
    const destination = sessionPath(sessionId)
    const entries = fs.readdirSync(ROOT, { withFileTypes: true })
        .filter(entry => entry.isFile())
    if (!entries.length) return
    fs.mkdirSync(destination, { recursive: true })
    for (const entry of entries) {
        const from = path.join(ROOT, entry.name)
        const to = path.join(destination, entry.name)
        try {
            if (!fs.existsSync(to)) fs.renameSync(from, to)
            else fs.rmSync(from, { force: true })
        } catch (err) {
            console.error('[JADIBOT LEGACY MIGRATION]', entry.name, err?.message || err)
        }
    }
}

function loadSessionStore() {
    const raw = rawReadMeta()
    if (raw && raw.version === 2 && raw.sessions && typeof raw.sessions === 'object') {
        return { version: 2, sessions: raw.sessions }
    }

    if (raw && raw.ownerJid) {
        const sessionId = safeSessionId(raw.sessionId || makeSessionId(raw))
        migrateLegacyAuthFiles(sessionId)
        const migrated = {
            version: 2,
            sessions: {
                [sessionId]: { ...raw, sessionId }
            }
        }
        writeSessionStore(migrated)
        return migrated
    }
    return { version: 2, sessions: {} }
}

function saveMeta(sessionId, meta) {
    const id = safeSessionId(sessionId || makeSessionId(meta))
    const store = loadSessionStore()
    const previous = store.sessions[id] || {}
    store.sessions[id] = {
        ...previous,
        ...meta,
        sessionId: id,
        updatedAt: Date.now()
    }
    store.version = 2
    writeSessionStore(store)
    return store.sessions[id]
}

function clearMeta(sessionId) {
    if (!sessionId) {
        try { fs.unlinkSync(META_FILE) } catch {}
        return
    }
    const id = safeSessionId(sessionId)
    const store = loadSessionStore()
    delete store.sessions[id]
    writeSessionStore(store)
}

function allMetas() {
    const store = loadSessionStore()
    return Object.entries(store.sessions).map(([sessionId, meta]) => ({
        ...meta,
        sessionId: safeSessionId(meta?.sessionId || sessionId)
    }))
}

function clearAuthFiles(sessionId) {
    const directory = sessionPath(sessionId)
    try { fs.rmSync(directory, { recursive: true, force: true }) } catch (err) {
        console.error('[JADIBOT AUTH CLEANUP]', err?.message || err)
    }
}

function isConnected(next) {

    return Boolean(next?.socket?.isConnected === true && next?.socket?.user)
}

function connected() {
    for (const next of sessions.values()) {
        if (isConnected(next)) return true
    }
    return false
}

function normalizeOwner(value) {
    const raw = String(value || '').trim().toLowerCase().replace(/:\d+(?=@)/, '')
    if (!raw) return ''
    if (raw.includes('@s.whatsapp.net')) return `${normalizeNumber(raw.split('@')[0])}@s.whatsapp.net`
    if (raw.includes('@c.us')) return `${normalizeNumber(raw.split('@')[0])}@s.whatsapp.net`
    return raw
}

function sameOwner(a, b) {
    const left = normalizeOwner(a)
    const right = normalizeOwner(b)
    if (!left || !right) return false
    if (left === right) return true
    const leftDigits = normalizeNumber(left.split('@')[0])
    const rightDigits = normalizeNumber(right.split('@')[0])

    return leftDigits.length >= 7 && leftDigits === rightDigits
}

function ownerSelectorMatches(meta, selector) {
    const selectors = Array.isArray(selector) ? selector : [selector]
    return selectors.filter(Boolean).some(value => sameOwner(meta?.ownerJid, value))
}

function describeSession(meta) {
    const id = safeSessionId(meta?.sessionId || makeSessionId(meta))
    const live = sessions.get(id)
    let status = String(meta?.status || 'DISCONNECTED').toUpperCase()
    if (live) {
        if (isConnected(live)) status = 'CONNECTED'
        else if (live.connectionClosed && (live.reconnecting || live.reconnectTimer)) status = 'CONNECTING'
        else if (live.pairingCode && !live.connectionClosed) status = 'PAIRING'
        else if (!live.connectionClosed) status = 'CONNECTING'
        else status = 'DISCONNECTED'
    }
    return {
        ...meta,
        sessionId: id,
        status,
        pairingCode: live?.pairingCode || ''
    }
}

function getInfo(ownerSelector) {
    let infos = allMetas().map(describeSession)
    if (ownerSelector) infos = infos.filter(info => ownerSelectorMatches(info, ownerSelector))

    infos.sort((a, b) => {
        const aLoggedOut = String(a.status).toUpperCase() === 'LOGGED_OUT' ? 1 : 0
        const bLoggedOut = String(b.status).toUpperCase() === 'LOGGED_OUT' ? 1 : 0
        return bLoggedOut - aLoggedOut || Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0)
    })
    return infos[0] || null
}

function getInfos(ownerSelector) {
    let infos = allMetas().map(describeSession)
    if (ownerSelector) infos = infos.filter(info => ownerSelectorMatches(info, ownerSelector))
    return infos.sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0))
}

async function sendNotice(jid, text) {
    if (typeof notify !== 'function') return false
    try {
        await notify(jid, text)
        return true
    } catch (e) {
        console.error('[JADIBOT NOTIFY]', e?.message || e)
        return false
    }
}

// ── Gerbang kode pairing ─────────────────────────────────────────────────────────────────────────
// Satu-satunya pintu penerbitan kode pairing. Semua jalur (pairing awal, kode kedaluwarsa, socket putus
// saat pairing, auto-repair, restart bot) wajib lewat sini, jadi:
//   - jarak antar kode minimal PAIRING_CODE_TTL_MS (tidak ada kode baru sebelum 1 menit),
//   - total kode per siklus maksimal 1 + PAIRING_MAX_RENEWALS (kode baru maksimal 3x),
//   - hitungan disimpan di meta, jadi restart/crash-loop tidak mengulang dari nol.
// Siklus baru (hitungan nol) hanya dimulai oleh aksi pengguna: order/kirim nomor atau .jadibotrepair.
const pairingGates = new Map()

function pairingGate(sessionId) {
    let gate = pairingGates.get(sessionId)
    if (!gate) {
        const stored = allMetas().find(item => item.sessionId === sessionId) || {}
        gate = {
            issued: Math.max(0, Number(stored.pairingIssued) || 0),
            lastIssuedAt: Math.max(0, Number(stored.pairingLastIssuedAt) || 0)
        }
        pairingGates.set(sessionId, gate)
    }
    return gate
}

function resetPairingGate(sessionId) {
    pairingGates.set(sessionId, { issued: 0, lastIssuedAt: 0 })
}

function pairingGateWaitMs(sessionId) {
    const gate = pairingGate(sessionId)
    if (!gate.issued || !gate.lastIssuedAt) return 0
    return Math.max(0, gate.lastIssuedAt + PAIRING_CODE_TTL_MS - Date.now())
}

function pairingGateExhausted(sessionId) {
    return pairingGate(sessionId).issued > PAIRING_MAX_RENEWALS
}

// ── Notifikasi hasil pairing ─────────────────────────────────────────────────────────────────────
function readJsonList(file) {
    try {
        const value = JSON.parse(fs.readFileSync(file, 'utf8'))
        return Array.isArray(value) ? value : []
    } catch { return [] }
}

// owner > premium > jadibot. Dicocokkan lewat nomor; akun yang hanya terbaca sebagai LID jatuh ke 'jadibot'.
function resolveBuyerRole(ownerJid) {
    const digits = normalizeNumber(String(ownerJid || '').split('@')[0].split(':')[0])
    if (digits.length < 7) return 'jadibot'
    const hasNumber = list => list.some(item => {
        const raw = item && typeof item === 'object' ? (item.id || item.jid || item.number || '') : item
        const other = normalizeNumber(String(raw || '').split('@')[0].split(':')[0])
        return other.length >= 7 && other === digits
    })
    const databaseDir = path.join(PROJECT_ROOT, 'library', 'database')
    const owners = [global.owner, ...(Array.isArray(global.owners) ? global.owners : []), ...readJsonList(path.join(databaseDir, 'owner.json'))]
    if (hasNumber(owners)) return 'owner'
    if (hasNumber(readJsonList(path.join(databaseDir, 'premium.json')))) return 'premium'
    return 'jadibot'
}

// Contoh hasil: "30 hari (sampai 04 Jan 2027, 14.33 WIB)". Kosong bila paket tidak punya masa aktif.
function formatMasaAktif(expiresAt, durationDays) {
    const until = Number(expiresAt) || 0
    if (!until) return '-'
    const date = new Date(until).toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    })
    const days = normalizeDurationDays(durationDays)
    return `${days ? `${days} hari ` : ''}(sampai ${date} WIB)`
}

function buildPairingResultText({ phone = '', orderRef = '', ok = true, role = 'jadibot', expiresAt = 0, durationDays = 0 } = {}) {
    const donate = String(global.saweriaConfig?.url || '').trim() || '-'
    const saluran = String(global.linkSaluran || '').trim() || '-'
    return `*⛈️ WhatsApp Jadibot Pairing*\n` +
        `🍁 nomor : ${String(phone || '').trim() || '-'}\n` +
        `📥 order id : ${String(orderRef || '').trim() || '-'}\n` +
        `🗂 status pairing : ${ok ? 'berhasil ✅' : 'gagal ❌'}\n` +
        `🌐 status : ${role}\n` +
        `⏳ masa aktif : ${formatMasaAktif(expiresAt, durationDays)}\n\n` +
        `💡gunakan bot dengan bijak dan jangan menyalahgunakan fitur bot untuk hal hal kejahatan atau melanggar aturan hukum, terimakasih\n\n` +
        `> 𝐂𝐫𝐞𝐚𝐭𝐞𝐝 𝐁𝐲 : 𝐱𝐧𝐚𝐥𝐳𝐧𝐨𝐭𝐝𝐞𝐯\n` +
        `> support creator :\n` +
        `link donate : ${donate}\n` +
        `link saluran : ${saluran}`
}

const PAIRING_STATUS_LABEL = { waiting: 'menunggu', success: 'berhasil', failed: 'gagal' }

// Teks kartu pairing (format baku). Dipakai juga oleh pengirim kartu bertombol di index.js.
function buildPairingText({ username = '', phone = '', code = '', status = 'waiting' } = {}) {
    const label = PAIRING_STATUS_LABEL[status] || String(status || 'menunggu')
    return `*📥 XERYUU JADIBOT PAIRING:*\n` +
        `🗂 username : ${String(username || '').trim() || '-'}\n` +
        `⛈️ nomor : ${String(phone || '').trim() || '-'}\n` +
        `✳️ kode pairing : ${String(code || '').trim() || '-'}\n` +
        `🌀 status pairing : ${label}\n\n` +
        `> 💡 kode ini berlaku hanya 1  menit, silahkan masukan kodenya sebelum expired, jika expired bot akan mengirimkan kode whatsapp yang baru maximal 3x`
}

// Kirim kartu pairing: lewat pengirim kartu (dengan tombol salin kode) bila tersedia, kalau gagal jatuh ke teks biasa.
async function sendPairingCard(jid, data) {
    if (typeof notifyCard === 'function') {
        try {
            await notifyCard(jid, data)
            return true
        } catch (e) {
            console.error('[JADIBOT PAIRING CARD]', e?.message || e)
        }
    }
    return sendNotice(jid, buildPairingText(data))
}

async function sendPairingCodeNotice(sessionId, current, attempt = 0) {
    const code = String(current?.pairingCode || '').trim()
    if (!code || shuttingDown || current?.credentialsRegistered || current?.socket?.isConnected === true || sessions.get(sessionId)?.socket !== current?.socket) return false
    // Satu kartu per kode: jalur otomatis tidak boleh mengirim kode yang sama dua kali.
    if (current.pairingCardSentFor === code) return true
    const sent = await sendPairingCard(current.ownerJid, { phone: current.phoneNumber, code, status: 'waiting' })
    if (sent) current.pairingCardSentFor = code
    if (!sent && attempt < 5 && !shuttingDown) {
        const retry = setTimeout(() => {
            void sendPairingCodeNotice(sessionId, current, attempt + 1)
        }, 5000)
        retry.unref?.()
    }
    return sent
}

// Kode pairing hanya berlaku 1 menit. Bila belum dimasukkan, sesi pending ditutup dan kode baru dikirim,
// paling banyak PAIRING_MAX_RENEWALS kali; setelah itu statusnya gagal.
async function handlePairingExpiry(next, state) {
    const sessionId = next.sessionId
    if (shuttingDown || sessions.get(sessionId) !== next || next.loggedOut) return
    if (state?.creds?.registered || state?.creds?.account || next.credentialsRegistered || next.socket?.isConnected === true) return

    // Pemanggilan terlalu cepat (mis. timer lama): tunda sampai masa berlaku kode terakhir benar-benar habis.
    const waitMs = pairingGateWaitMs(sessionId)
    if (waitMs > 0) {
        armPairingExpiry(next, state, waitMs + 250)
        return
    }

    const renewals = Math.max(0, pairingGate(sessionId).issued - 1)
    const owner = next.ownerJid
    const phone = next.phoneNumber
    const lastCode = next.pairingCode
    const stored = allMetas().find(item => item.sessionId === sessionId) || {}

    clearTimeout(next.reconnectTimer)
    next.connectionClosed = true
    try { next.socket?.ws?.close() } catch {}
    try { next.socket?.end?.(undefined) } catch {}
    if (sessions.get(sessionId) === next) sessions.delete(sessionId)
    clearAuthFiles(sessionId)

    const base = {
        sessionId,
        ownerJid: owner,
        phoneNumber: phone,
        orderRef: next.orderRef,
        durationDays: next.durationDays,
        activatedAt: next.activatedAt,
        expiresAt: next.expiresAt,
        autoRepairAttempts: next.autoRepairAttempts
    }

    const giveUp = async reason => {
        // Status LOGGED_OUT supaya pemilik bisa meminta kode baru lewat .jadibotrepair tanpa order ulang.
        saveMeta(sessionId, {
            ownerJid: owner,
            phoneNumber: phone,
            orderRef: next.orderRef,
            durationDays: next.durationDays || undefined,
            activatedAt: next.activatedAt || undefined,
            expiresAt: next.expiresAt || undefined,
            autoRepairAttempts: Math.max(1, Number(next.autoRepairAttempts || stored.autoRepairAttempts || 0)),
            status: 'LOGGED_OUT',
            loggedOutAt: Date.now(),
            lastError: String(reason).slice(0, 300)
        })
        await sendNotice(owner, buildPairingResultText({ phone, orderRef: next.orderRef, ok: false, role: resolveBuyerRole(owner) }))
        await sendNotice(owner, '> ❌ Pairing belum berhasil. Kirim *.jadibotrepair* di chat pribadi bot untuk meminta kode pairing baru.')
    }

    if (pairingGateExhausted(sessionId)) {
        await giveUp(`Kode pairing kedaluwarsa ${PAIRING_MAX_RENEWALS}x tanpa dimasukkan.`)
        return
    }

    try {
        const renewed = await openSession({ ...base, pairingRenewals: renewals + 1, status: 'PAIRING' }, true)
        if (renewed.pairingCode) await sendPairingCodeNotice(sessionId, renewed)
    } catch (err) {
        console.error(`[JADIBOT PAIRING RENEW][${sessionId}]`, err?.stack || err)
        const failed = sessions.get(sessionId)
        if (failed) {
            clearTimeout(failed.reconnectTimer)
            clearTimeout(failed.pairingExpiryTimer)
            try { failed.socket?.ws?.close() } catch {}
            try { failed.socket?.end?.(err) } catch {}
            if (sessions.get(sessionId) === failed) sessions.delete(sessionId)
        }
        clearAuthFiles(sessionId)
        await giveUp(`Gagal membuat kode pairing baru: ${err?.message || err}`)
    }
}

function armPairingExpiry(next, state, delayMs = PAIRING_CODE_TTL_MS) {
    clearTimeout(next.pairingExpiryTimer)
    next.pairingExpiryTimer = setTimeout(() => {
        void handlePairingExpiry(next, state).catch(err => console.error(`[JADIBOT PAIRING EXPIRY][${next.sessionId}]`, err?.stack || err))
    }, Math.max(250, Number(delayMs) || PAIRING_CODE_TTL_MS))
    next.pairingExpiryTimer.unref?.()
}

// Socket fase pairing putus sebelum kode dimasukkan (jaringan, 401, dll.): JANGAN langsung minta kode baru.
// Keputusan kode baru hanya diambil handlePairingExpiry setelah masa berlaku kode lama habis dan lewat gerbang.
function schedulePairingRetry(next) {
    if (!next || shuttingDown || next.loggedOut) return
    armPairingExpiry(next, next.authState, Math.max(1000, pairingGateWaitMs(next.sessionId) + 250))
}

// Dipakai store.js dan .jadibotrepair untuk mengumumkan kode pairing yang sedang aktif sebagai kartu.
async function announcePairing(sessionId) {
    const live = sessions.get(safeSessionId(sessionId))
    if (!live?.pairingCode || live.connectionClosed) return false
    return sendPairingCard(live.ownerJid, { phone: live.phoneNumber, code: live.pairingCode, status: 'waiting' })
}

function makeOptions(state, store, version, groupCache) {
    const options = {
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(
                state.keys,
                pino({ level: 'silent' }).child({ level: 'silent', stream: 'jadibot-keys' })
            )
        },
        logger,
        printQRInTerminal: false,
        markOnlineOnConnect: false,
        syncFullHistory: false,
        generateHighQualityLinkPreview: true,
        connectTimeoutMs: 60000,
        defaultQueryTimeoutMs: 60000,
        // Fork Baileys ini auto-follow channel pihak ketiga di tiap koneksi: dimatikan untuk nomor pembeli.
        autoJoinChannels: false,
        keepAliveIntervalMs: waConn.KEEPALIVE_INTERVAL_MS,
        browser: ['Ubuntu', 'Chrome', '22.04.4'],
        getMessage: async key => {
            try {
                const saved = await store?.loadMessage?.(key.remoteJid, key.id)
                return saved?.message || undefined
            } catch {
                return undefined
            }
        }
    }
    if (Array.isArray(version) && version.length === 3) options.version = version
    if (groupCache?.cachedGroupMetadata) options.cachedGroupMetadata = groupCache.cachedGroupMetadata
    return options
}

function scheduleReconnect(next, delay = 5000) {
    if (!next || shuttingDown || next.reconnectTimer || next.loggedOut) return
    // Belum pernah tertaut = masih fase pairing: kode baru hanya lewat gerbang kode pairing, bukan reconnect.
    if (!(next.credentialsRegistered || next.authState?.creds?.registered || next.authState?.creds?.account)) {
        schedulePairingRetry(next)
        return
    }
    const sessionId = next.sessionId
    next.reconnectTimer = setTimeout(async () => {
        next.reconnectTimer = null
        if (shuttingDown || sessions.get(sessionId) !== next || next.loggedOut) return

        next.reconnecting = true
        try {

            await openSession({
                sessionId,
                ownerJid: next.ownerJid,
                phoneNumber: next.phoneNumber,
                orderRef: next.orderRef,
                durationDays: next.durationDays,
                activatedAt: next.activatedAt,
                expiresAt: next.expiresAt,
                waAttempt: next.waAttempt,
                failures: next.failures,
                status: 'CONNECTING'
            }, false)
        } catch (err) {
            next.reconnecting = false
            console.error('[JADIBOT RECONNECT]', err?.stack || err)
            saveMeta(sessionId, {
                ownerJid: next.ownerJid,
                phoneNumber: next.phoneNumber,
                orderRef: next.orderRef,
                durationDays: next.durationDays,
                activatedAt: next.activatedAt,
                expiresAt: next.expiresAt,
                status: 'RECONNECT_FAILED',
                lastError: String(err?.message || err).slice(0, 300)
            })

            if (!shuttingDown && !sessions.has(sessionId)) sessions.set(sessionId, next)
            if (sessions.get(sessionId) === next) scheduleReconnect(next, 10000)
        }
    }, delay)
}

async function openSession(meta, requestCode = false) {
    ensureDirs()
    const sessionId = safeSessionId(meta.sessionId || makeSessionId(meta))
    const authDir = sessionPath(sessionId)
    fs.mkdirSync(authDir, { recursive: true })
    const { state, saveCreds } = await useMultiFileAuthState(authDir)
    const store = makeInMemoryStore({
        logger: pino({ level: 'silent' }).child({ level: 'silent', stream: `jadibot-store-${sessionId}` })
    })
    const resolvedVersion = await waConn.resolveWaVersion({
        attempt: Number(meta.waAttempt) || 0,
        force: Number(meta.waAttempt) > 0
    })
    const groupCache = buatCacheGrupSocket()
    const socket = makeWASocket(makeOptions(state, store, resolvedVersion.version, groupCache))
    groupCache.pasang(socket)
    socket.sessionStore = store
    socket.botRole = 'JADIBOT'
    socket.isConnected = false
    socket.connectionOpenedAt = 0

    socket.ev.on('connection.update', update => {
        if (update?.connection === 'open') {
            socket.connectionOpenedAt = Math.floor(Date.now() / 1000)
        }
    })

    const next = {
        sessionId,
        socket,
        store,
        ownerJid: String(meta.ownerJid || ''),
        phoneNumber: normalizePhone(meta.phoneNumber),
        orderRef: String(meta.orderRef || ''),
        durationDays: normalizeDurationDays(meta.durationDays),
        activatedAt: Number(meta.activatedAt || 0),
        expiresAt: Number(meta.expiresAt || 0),
        autoRepairAttempts: Number(meta.autoRepairAttempts) || 0,
        waAttempt: Number(meta.waAttempt) || 0,
        failures: Number(meta.failures) || 0,
        pairingCode: '',
        pairingRequested: false,
        pairingRenewals: Number(meta.pairingRenewals) || 0,
        pairingExpiryTimer: null,
        credentialsRegistered: Boolean(state.creds?.registered),
        authState: state,
        pairingCardSentFor: '',
        reconnecting: false,
        connectionClosed: false,
        loggedOut: false,
        reconnectTimer: null
    }
    socket.__xeryuuSessionId = sessionId
    socket.__xeryuuOwnerJid = next.ownerJid
    socket.__xeryuuOwnerJids = next.ownerJid ? [next.ownerJid] : []
    socket.__xeryuuOrderRef = next.orderRef
    sessions.set(sessionId, next)

    try {

        const { MessagesUpsert, Solving, getMessageBody } = (await import('../source/message.js')).default
        await Solving(socket, store)
        socket.public = true
        store.bind(socket.ev)

        socket.ev.on('creds.update', update => {
            // connectionClosed sengaja tidak dicek: creds terakhir setelah pair-success tiba tepat sebelum WhatsApp
            // menutup koneksi (515) dan HARUS tetap tersimpan. Socket lama yang sudah diganti tetap diabaikan.
            if (next.loggedOut || sessions.get(sessionId)?.socket !== socket) return
            next.credentialsRegistered = Boolean(state.creds?.registered)
            Promise.resolve(saveCreds(update)).catch(err => {
                console.error(`[JADIBOT SAVE CREDS][${sessionId}]`, err?.message || err)
            })
        })

        const dispatchUpsert = async update => {
            try {
                if (shuttingDown || !Array.isArray(update?.messages) || !update.messages.length) return
                if (sessions.get(sessionId)?.socket !== socket) return
                const updateType = String(update?.type || 'notify')
                let fresh = update.messages
                if (updateType === 'append') {

                    fresh = update.messages.filter(msg => {
                        const body = String(getMessageBody({ message: msg?.message || {} }) || '').trim()
                        const chat = String(msg?.key?.remoteJid || '')
                        const prefix = chat.endsWith('@g.us')
                            ? (global.db?.groups?.[chat]?.prefix || '.')
                            : '.'
                        return shouldProcessLiveAppendMessage(
                            msg,
                            socket.connectionOpenedAt,
                            body,
                            prefix,
                            pesanDariBot(socket, msg?.key?.id)
                        )
                    })
                    if (!fresh.length) {
                        const candidateCount = update.messages.filter(msg => {
                            const body = String(getMessageBody({ message: msg?.message || {} }) || '').trim()
                            const chat = String(msg?.key?.remoteJid || '')
                            const prefix = chat.endsWith('@g.us')
                                ? (global.db?.groups?.[chat]?.prefix || '.')
                                : '.'
                            return isCommandCandidate(body, chat, prefix)
                        }).length
                        if (candidateCount) {
                            console.warn(`[JADIBOT UPSERT SKIPPED][${sessionId}] type=append candidates=${candidateCount}; tidak diproses karena bukan command live setelah koneksi siap.`)
                        }
                        return
                    }
                    console.log(`[JADIBOT UPSERT APPEND LIVE][${sessionId}] count=${fresh.length}`)
                }

                const commandMessages = fresh.filter(msg => {
                    const body = String(getMessageBody({ message: msg?.message || {} }) || '').trim()
                    const chat = String(msg?.key?.remoteJid || '')
                    const prefix = chat.endsWith('@g.us')
                        ? (global.db?.groups?.[chat]?.prefix || '.')
                        : '.'
                    return isCommandCandidate(body, chat, prefix)
                })
                if (commandMessages.length) {
                    console.log(`[UPSERT COMMAND CANDIDATE][JADIBOT:${sessionId}] type=${updateType} count=${commandMessages.length}`)
                }

                await MessagesUpsert(socket, { ...update, messages: fresh }, store)
            } catch (err) {
                console.error(`[JADIBOT MESSAGE HANDLER][${sessionId}]`, err?.stack || err)
            }
        }

        socket.ev.on('messages.upsert', update => {
            void dispatchUpsert(update).catch(err => console.error(`[JADIBOT UPSERT ERROR][${sessionId}]`, err?.stack || err))
        })
        console.log(`[DIAGNOSTIC][JADIBOT:${sessionId}] message pipeline: single ev.on listener aktif; append-live guard armed; dedup terpusat`)

        socket.ev.on('connection.update', async update => {
            const { connection, lastDisconnect } = update || {}
            if (connection === 'open') {
                socket.isConnected = true
                socket.connectionOpenedAt = Math.floor(Date.now() / 1000)
                next.credentialsRegistered = Boolean(state.creds?.registered || socket.user)
                next.connectionClosed = false
                next.loggedOut = false
                next.reconnecting = false
                next.pairingRequested = true
                clearTimeout(next.pairingExpiryTimer)
                next.failures = 0
                next.autoRepairAttempts = 0
                next.waAttempt = 0
                const storedBeforeOpen = allMetas().find(item => item.sessionId === sessionId) || {}
                // Koneksi ini menyelesaikan pairing bila kode diminta setelah koneksi sukses terakhir.
                const completesPairing = Number(storedBeforeOpen.pairingRequestedAt || 0) > Number(storedBeforeOpen.connectedAt || 0)
                const activationNow = Number(storedBeforeOpen.activatedAt || next.activatedAt || Date.now())
                const effectiveDays = normalizeDurationDays(storedBeforeOpen.durationDays || next.durationDays)
                next.durationDays = effectiveDays
                next.activatedAt = activationNow
                next.expiresAt = Number(storedBeforeOpen.expiresAt || next.expiresAt || (effectiveDays ? activationNow + effectiveDays * JADIBOT_DAY_MS : 0))
                saveMeta(sessionId, {
                    ownerJid: next.ownerJid,
                    phoneNumber: next.phoneNumber,
                    orderRef: next.orderRef,
                    durationDays: next.durationDays || undefined,
                    activatedAt: next.activatedAt || undefined,
                    expiresAt: next.expiresAt || undefined,
                    autoRepairAttempts: 0,
                    status: 'CONNECTED',
                    connectedAt: Date.now(),
                    lastPairingCode: '',
                    pairingIssued: 0,
                    pairingLastIssuedAt: 0
                })
                resetPairingGate(sessionId)
                // Notifikasi hanya untuk pairing yang baru selesai. Reconnect biasa / restart bot tidak mengirim apa pun.
                if (completesPairing) {
                    await sendNotice(next.ownerJid, buildPairingResultText({
                        phone: next.phoneNumber,
                        orderRef: next.orderRef,
                        ok: true,
                        role: resolveBuyerRole(next.ownerJid),
                        expiresAt: next.expiresAt,
                        durationDays: next.durationDays
                    }))
                }
                return
            }

            if (connection !== 'close' || shuttingDown) return
            socket.isConnected = false
            next.connectionClosed = true
            if (sessions.get(sessionId)?.socket !== socket) return

            const code = Number(lastDisconnect?.error?.output?.statusCode ?? lastDisconnect?.error?.statusCode ?? 0)
            console.warn(`[JADIBOT CONNECTION CLOSED][${sessionId}] code=${code || 'unknown'} error=${String(lastDisconnect?.error?.message || 'unknown').slice(0, 180)}`)

            // Belum pernah tertaut: ini percobaan pairing yang putus (termasuk 401), BUKAN logout sesi. Tidak ada
            // pesan "WhatsApp mencabut sesi", tidak ada auto-repair, dan tidak ada kode baru sebelum gerbang mengizinkan.
            if (!(state.creds?.registered || state.creds?.account || next.credentialsRegistered)) {
                saveMeta(sessionId, {
                    ownerJid: next.ownerJid,
                    phoneNumber: next.phoneNumber,
                    orderRef: next.orderRef,
                    status: 'PAIRING',
                    lastDisconnectAt: Date.now(),
                    lastDisconnectCode: code || null
                })
                schedulePairingRetry(next)
                return
            }

            if (code === DisconnectReason.loggedOut) {
                next.loggedOut = true
                clearTimeout(next.pairingExpiryTimer)
                if (sessions.get(sessionId) === next) sessions.delete(sessionId)
                clearAuthFiles(sessionId)

                const storedMeta = allMetas().find(item => item.sessionId === sessionId) || {}
                const previousAttempts = Number(next.autoRepairAttempts || storedMeta.autoRepairAttempts || 0)
                const expiresAt = Number(next.expiresAt || storedMeta.expiresAt || 0)
                const packageExpired = expiresAt > 0 && Date.now() >= expiresAt
                const shouldAutoRepair = previousAttempts < 1 && !packageExpired && !shuttingDown
                const autoRepairAttempts = shouldAutoRepair ? previousAttempts + 1 : previousAttempts

                saveMeta(sessionId, {
                    ownerJid: next.ownerJid,
                    phoneNumber: next.phoneNumber,
                    orderRef: next.orderRef,
                    durationDays: next.durationDays || undefined,
                    activatedAt: next.activatedAt || undefined,
                    expiresAt: next.expiresAt || undefined,
                    autoRepairAttempts,
                    status: 'LOGGED_OUT',
                    loggedOutAt: Date.now()
                })
                console.warn(`[JADIBOT LOGGED OUT][${sessionId}] auth files cleared; order=${next.orderRef || '-'}`)

                if (shouldAutoRepair) {
                    await sendNotice(
                        next.ownerJid,
                        '> ⚠️ *SESSION JADIBOT LOGOUT*\n> WhatsApp mencabut sesi perangkat tertaut. Bot sedang mencoba membuat satu kode pairing baru.\n> Kamu tidak perlu membuat order baru. Masukkan kode terbaru yang akan dikirim setelah proses selesai.\n> Jika percobaan otomatis gagal, gunakan *.jadibotrepair*.'
                    )
                    const retryTimer = setTimeout(() => {
                        void autoRepairLoggedOutSession({
                            sessionId,
                            ownerJid: next.ownerJid,
                            phoneNumber: next.phoneNumber,
                            orderRef: next.orderRef,
                            durationDays: next.durationDays,
                            expiresAt,
                            autoRepairAttempts
                        })
                    }, 1200)
                    retryTimer.unref?.()
                } else {
                    await sendNotice(
                        next.ownerJid,
                        '> ❌ *SESSION JADIBOT TERPUTUS DARI WHATSAPP*\n> Satu percobaan pairing otomatis sudah digunakan atau masa aktif paket telah berakhir.\n> Jika paket masih aktif, buka chat pribadi bot penjual dan kirim *.jadibotrepair*.\n> Logout resmi dari WhatsApp tidak dapat dicegah oleh bot; perangkat perlu ditautkan ulang.'
                    )
                }
                return
            }

            const pairingPending = !Boolean(state.creds?.registered || next.credentialsRegistered)
            saveMeta(sessionId, {
                ownerJid: next.ownerJid,
                phoneNumber: next.phoneNumber,
                orderRef: next.orderRef,
                durationDays: next.durationDays || undefined,
                activatedAt: next.activatedAt || undefined,
                expiresAt: next.expiresAt || undefined,
                status: pairingPending ? 'PAIRING' : 'RECONNECTING',
                lastDisconnectAt: Date.now(),
                lastDisconnectCode: code || null
            })

            if (code === 515 && next.failures < 5) {
                // Restart wajib setelah pair-success: pastikan creds final (me/account/registered) sudah di disk
                // sebelum socket baru membukanya, kalau tidak sesi terbuka dengan creds setengah jadi dan bot diam.
                try { await saveCreds() } catch (err) { console.error(`[JADIBOT SAVE CREDS 515][${sessionId}]`, err?.message || err) }
                scheduleReconnect(next, 1500)
                return
            }
            next.failures += 1

            if (code === 405) next.waAttempt += 1

            if (code === DisconnectReason.connectionReplaced && next.failures >= 3) {
                console.warn(`[JADIBOT STOP][${sessionId}] session dipakai koneksi lain berulang kali; reconnect dihentikan.`)
                saveMeta(sessionId, {
                    ownerJid: next.ownerJid,
                    phoneNumber: next.phoneNumber,
                    orderRef: next.orderRef,
                    durationDays: next.durationDays || undefined,
                    activatedAt: next.activatedAt || undefined,
                    expiresAt: next.expiresAt || undefined,
                    status: 'RECONNECT_FAILED',
                    lastError: 'Session dipakai koneksi lain (440). Pastikan hanya satu instance bot berjalan.'
                })
                return
            }
            if (next.failures > 12) {
                console.warn(`[JADIBOT STOP][${sessionId}] gagal tersambung ${next.failures} kali beruntun; reconnect dihentikan sampai bot di-restart.`)
                saveMeta(sessionId, {
                    ownerJid: next.ownerJid,
                    phoneNumber: next.phoneNumber,
                    orderRef: next.orderRef,
                    durationDays: next.durationDays || undefined,
                    activatedAt: next.activatedAt || undefined,
                    expiresAt: next.expiresAt || undefined,
                    status: pairingPending ? 'PAIRING' : 'RECONNECT_FAILED',
                    lastError: `Gagal tersambung ${next.failures} kali beruntun (kode terakhir ${code || 'unknown'}).`
                })
                return
            }
            scheduleReconnect(next, waConn.backoffDelay(next.failures, 5000, 60000))
        })

        // Jangan pernah minta kode untuk kredensial yang sudah tertaut (requestPairingCode menimpa creds.me).
        if (requestCode && !state.creds.registered && !state.creds.account) {
            const gate = pairingGate(sessionId)
            if (gate.issued > PAIRING_MAX_RENEWALS) throw new Error(`Batas kode pairing (${PAIRING_MAX_RENEWALS}x kode baru) sudah tercapai.`)
            const waitMs = pairingGateWaitMs(sessionId)
            if (waitMs > 0) throw new Error(`Kode pairing sebelumnya masih berlaku ${Math.ceil(waitMs / 1000)} detik lagi.`)
            await new Promise(resolve => setTimeout(resolve, 2500))
            if (sessions.get(sessionId)?.socket !== socket || next.connectionClosed) {
                throw new Error('Session jadibot tidak aktif.')
            }
            const code = await socket.requestPairingCode(next.phoneNumber)
            if (!code) throw new Error('Pairing code tidak berhasil dibuat.')
            gate.issued += 1
            gate.lastIssuedAt = Date.now()
            next.pairingCode = String(code)
            next.pairingRequested = true
            next.pairingRenewals = Math.max(0, gate.issued - 1)
            armPairingExpiry(next, state)
            saveMeta(sessionId, {
                ownerJid: next.ownerJid,
                phoneNumber: next.phoneNumber,
                orderRef: next.orderRef,
                status: 'PAIRING',
                pairingRequestedAt: gate.lastIssuedAt,
                pairingIssued: gate.issued,
                pairingLastIssuedAt: gate.lastIssuedAt,
                lastPairingCode: next.pairingCode
            })
        }
        return next
    } catch (err) {
        if (sessions.get(sessionId)?.socket === socket) sessions.delete(sessionId)
        next.connectionClosed = true
        clearTimeout(next.reconnectTimer)
        try { socket.ws?.close() } catch {}
        try { socket.end?.(err) } catch {}
        throw err
    }
}

async function expireSession(meta) {
    if (!meta) return false
    const sessionId = safeSessionId(meta.sessionId || makeSessionId(meta))
    const current = sessions.get(sessionId)
    if (current) {
        clearTimeout(current.reconnectTimer)
        current.loggedOut = true
        current.connectionClosed = true
        current.reconnecting = false
        if (sessions.get(sessionId) === current) sessions.delete(sessionId)
        try { current.socket?.ws?.close() } catch {}
        try { current.socket?.end?.(undefined) } catch {}
    }
    clearAuthFiles(sessionId)
    const alreadyExpired = String(meta.status || '').toUpperCase() === 'EXPIRED'
    const expiredAt = Number(meta.expiredAt || Date.now())
    saveMeta(sessionId, {
        ownerJid: meta.ownerJid,
        phoneNumber: meta.phoneNumber,
        orderRef: meta.orderRef || '',
        durationDays: normalizeDurationDays(meta.durationDays) || undefined,
        activatedAt: Number(meta.activatedAt || 0) || undefined,
        expiresAt: Number(meta.expiresAt || 0) || undefined,
        status: 'EXPIRED',
        expiredAt
    })
    if (!alreadyExpired) {
        const expiryText = Number(meta.expiresAt || 0) > 0
            ? new Date(Number(meta.expiresAt)).toLocaleString('id-ID')
            : new Date(expiredAt).toLocaleString('id-ID')
        await sendNotice(
            meta.ownerJid,
            `> ⏰ *MASA AKTIF JADIBOT BERAKHIR*\n> \n> 📱 Nomor: *${meta.phoneNumber || '-'}*\n> 🧾 Order: *${meta.orderRef || '-'}*\n> 📅 Berakhir: *${expiryText}*\n> \n> Session sudah dihentikan. Untuk melanjutkan, buat order Jadibot baru.`
        )
    }
    return true
}

async function sweepExpiredSessions() {
    if (expirySweepInFlight || shuttingDown) return false
    expirySweepInFlight = true
    try {
        const now = Date.now()
        const expired = allMetas().filter(meta =>
            String(meta.status || '').toUpperCase() !== 'EXPIRED' &&
            Number(meta.expiresAt || 0) > 0 && now >= Number(meta.expiresAt)
        )
        for (const meta of expired) await expireSession(meta)
        return expired.length > 0
    } finally {
        expirySweepInFlight = false
    }
}

async function pairSession({ ownerJid, phoneNumber, orderRef = '', durationDays, keepGate = false }) {
    const owner = String(ownerJid || '')
    const phone = normalizePhone(phoneNumber)
    if (!owner) throw new Error('Pemilik jadibot tidak valid.')
    if (phone.length < 8 || phone.length > 15) throw new Error('Nomor WhatsApp tidak valid.')

    const meta = { ownerJid: owner, phoneNumber: phone, orderRef: String(orderRef || '') }
    const sessionId = makeSessionId(meta)
    let existingLive = sessions.get(sessionId)
    if (existingLive) {
        if (!sameOwner(existingLive.ownerJid, owner)) throw new Error('Order Jadibot ini dimiliki user lain.')
        const oldPhone = normalizePhone(existingLive.phoneNumber)
        if (oldPhone && oldPhone !== phone) {

            if (isConnected(existingLive) || existingLive.credentialsRegistered || existingLive.socket?.user) {
                throw new Error(`Order ini sudah terhubung/terdaftar pada nomor ${existingLive.phoneNumber}. Untuk memakai nomor lain, buat order Jadibot baru.`)
            }
            clearTimeout(existingLive.reconnectTimer)
            try { existingLive.socket?.ws?.close() } catch {}
            try { existingLive.socket?.end?.(undefined) } catch {}
            if (sessions.get(sessionId) === existingLive) sessions.delete(sessionId)
            clearAuthFiles(sessionId)
            clearMeta(sessionId)
            existingLive = null
        }
        if (existingLive && Number(existingLive.expiresAt || 0) > 0 && Date.now() >= Number(existingLive.expiresAt)) {
            const expiredMeta = allMetas().find(item => item.sessionId === sessionId) || existingLive
            await expireSession(expiredMeta)
            throw new Error('Masa aktif paket Jadibot untuk order ini sudah berakhir. Silakan buat order baru untuk memperpanjang layanan.')
        }
        if (existingLive && isConnected(existingLive)) return { status: 'CONNECTED', socket: existingLive.socket, sessionId }
        if (existingLive && existingLive.pairingCode && !existingLive.connectionClosed && !existingLive.reconnecting) {
            return { status: 'PAIRING', code: existingLive.pairingCode, socket: existingLive.socket, sessionId }
        }
        if (existingLive && !existingLive.connectionClosed) throw new Error('Session Jadibot sedang diproses, coba lagi sebentar.')

        if (existingLive && (existingLive.reconnecting || existingLive.reconnectTimer)) {
            return { status: 'CONNECTING', socket: existingLive.socket, sessionId }
        }
    }

    let persisted = allMetas().find(item => item.sessionId === sessionId)
    if (persisted?.ownerJid && !sameOwner(persisted.ownerJid, owner)) {
        throw new Error('Order Jadibot ini dimiliki user lain.')
    }
    const persistedPhone = normalizePhone(persisted?.phoneNumber)
    if (persistedPhone && persistedPhone !== phone) {
        let credentialsAlreadyRegistered = false
        try {
            const { state } = await useMultiFileAuthState(sessionPath(sessionId))
            credentialsAlreadyRegistered = Boolean(state?.creds?.registered)
        } catch {}
        const persistedStatus = String(persisted?.status || '').toUpperCase()
        const wasActive = ['CONNECTED', 'CONNECTING', 'RECONNECT_FAILED'].includes(persistedStatus) ||
            Number(persisted?.activatedAt || 0) > 0 || Number(persisted?.expiresAt || 0) > 0
        if (credentialsAlreadyRegistered || wasActive) {
            throw new Error(`Order ini sudah terdaftar pada nomor ${persisted.phoneNumber}. Untuk memakai nomor lain, buat order Jadibot baru.`)
        }
        clearAuthFiles(sessionId)
        clearMeta(sessionId)
        persisted = null
    }
    if (String(persisted?.status || '').toUpperCase() === 'EXPIRED' || (Number(persisted?.expiresAt || 0) > 0 && Date.now() >= Number(persisted.expiresAt))) {
        await expireSession(persisted)
        throw new Error('Masa aktif paket Jadibot untuk order ini sudah berakhir. Silakan buat order baru untuk memperpanjang layanan.')
    }
    const effectiveDurationDays = normalizeDurationDays(persisted?.durationDays || durationDays)
    meta.durationDays = effectiveDurationDays || undefined
    meta.activatedAt = Number(persisted?.activatedAt || 0) || undefined
    meta.expiresAt = Number(persisted?.expiresAt || 0) || undefined
    meta.autoRepairAttempts = Number(persisted?.autoRepairAttempts || 0)

    let registeredCredentials = false
    try {
        const { state } = await useMultiFileAuthState(sessionPath(sessionId))
        registeredCredentials = Boolean(state?.creds?.registered)
    } catch (err) {
        console.error(`[JADIBOT AUTH READ][${sessionId}]`, err?.message || err)
    }

    const canRestorePersistedSession = persisted &&
        !['LOGGED_OUT', 'PAIRING_FAILED', 'WAITING_NUMBER'].includes(String(persisted.status || '').toUpperCase())

    if (registeredCredentials && canRestorePersistedSession) {
        try {
            const restored = await openSession({ ...persisted, sessionId }, false)
            return { status: isConnected(restored) ? 'CONNECTED' : 'CONNECTING', socket: restored.socket, sessionId }
        } catch (err) {
            saveMeta(sessionId, {
                ownerJid: persisted.ownerJid,
                phoneNumber: persisted.phoneNumber,
                orderRef: persisted.orderRef || '',
                status: 'RECONNECT_FAILED',
                lastError: String(err?.message || err).slice(0, 300)
            })
            throw new Error(`Sesi Jadibot tersimpan gagal dibuka; kredensial yang ada dipertahankan. Coba lagi setelah koneksi stabil. Detail: ${String(err?.message || err).slice(0, 180)}`)
        }
    }

    // Aksi pengguna (kirim nomor / .jadibotrepair) memulai siklus kode baru; auto-repair melanjutkan siklus lama.
    if (!keepGate) resetPairingGate(sessionId)
    saveMeta(sessionId, {
        ...meta,
        status: 'PAIRING',
        durationDays: meta.durationDays,
        activatedAt: meta.activatedAt,
        expiresAt: meta.expiresAt,
        createdAt: persisted?.createdAt || Date.now(),
        pairingStartedAt: Date.now()
    })

    try {
        const current = await openSession({ ...meta, sessionId }, true)
        return {
            status: 'PAIRING',
            code: current.pairingCode,
            socket: current.socket,
            sessionId
        }
    } catch (err) {
        const failed = sessions.get(sessionId)
        if (failed) {
            clearTimeout(failed.reconnectTimer)
            try { failed.socket?.ws?.close() } catch {}
            try { failed.socket?.end?.(err) } catch {}
            if (sessions.get(sessionId) === failed) sessions.delete(sessionId)
        }
        clearAuthFiles(sessionId)
        saveMeta(sessionId, {
            ...meta,
            status: 'PAIRING_FAILED',
            lastError: String(err?.message || err).slice(0, 300),
            failedAt: Date.now()
        })
        throw err
    }
}

async function pair(options = {}) {
    const meta = {
        ownerJid: String(options.ownerJid || ''),
        phoneNumber: normalizePhone(options.phoneNumber),
        orderRef: String(options.orderRef || '')
    }
    const sessionId = safeSessionId(makeSessionId(meta))
    const existingPending = pendingPairs.get(sessionId)
    if (existingPending) {
        if (normalizePhone(existingPending.phoneNumber) !== meta.phoneNumber) {
            throw new Error('Permintaan Jadibot untuk order ini masih diproses dengan nomor berbeda. Tunggu hasil proses sebelumnya terlebih dahulu.')
        }

        return existingPending.promise
    }

    const task = pairSession({ ...meta, durationDays: normalizeDurationDays(options.durationDays) || undefined, keepGate: options.keepGate === true })
    const pendingEntry = { phoneNumber: meta.phoneNumber, promise: task }
    pendingPairs.set(sessionId, pendingEntry)
    try {
        return await task
    } finally {
        if (pendingPairs.get(sessionId) === pendingEntry) pendingPairs.delete(sessionId)
    }
}

async function autoRepairLoggedOutSession(meta = {}) {
    const sessionId = safeSessionId(meta.sessionId)
    const currentMeta = allMetas().find(item => item.sessionId === sessionId)
    if (!currentMeta || String(currentMeta.status || '').toUpperCase() !== 'LOGGED_OUT') return false

    const expiresAt = Number(currentMeta.expiresAt || 0)
    if (expiresAt > 0 && Date.now() >= expiresAt) {
        await expireSession(currentMeta)
        return false
    }

    try {
        const result = await pair({
            ownerJid: meta.ownerJid || currentMeta.ownerJid,
            phoneNumber: meta.phoneNumber || currentMeta.phoneNumber,
            orderRef: meta.orderRef || currentMeta.orderRef || '',
            durationDays: meta.durationDays || currentMeta.durationDays,
            keepGate: true
        })
        const active = sessions.get(sessionId)
        if (result.status === 'PAIRING' && active?.pairingCode) {
            await sendPairingCodeNotice(sessionId, active)
            await sendNotice(active.ownerJid, '> 🔐 Kode pairing baru sudah dikirim. Masukkan kode tersebut di WhatsApp pada nomor yang digunakan untuk Jadibot.')
            return true
        }
        if (result.status === 'CONNECTED') {
            await sendNotice(meta.ownerJid || currentMeta.ownerJid, '> ✅ Sesi Jadibot berhasil tersambung kembali.')
            return true
        }
        await sendNotice(meta.ownerJid || currentMeta.ownerJid, '> ⚠️ Pairing otomatis belum selesai. Gunakan *.jadibotrepair* untuk meminta kode pairing baru.')
        return false
    } catch (error) {
        saveMeta(sessionId, {
            status: 'LOGGED_OUT',
            autoRepairAttempts: Math.max(1, Number(currentMeta.autoRepairAttempts || 0)),
            lastAutoRepairError: String(error?.message || error).slice(0, 300)
        })
        await sendNotice(meta.ownerJid || currentMeta.ownerJid,
            '> ⚠️ Pairing ulang otomatis gagal. Paket tidak dihapus. Jika masa aktif masih berlaku, kirim *.jadibotrepair* untuk mencoba lagi.')
        console.error(`[JADIBOT AUTO REPAIR][${sessionId}]`, error?.stack || error?.message || error)
        return false
    }
}

async function repair({ ownerJid, orderRef = '' }) {
    const selector = ownerJid
    if (!selector || !(Array.isArray(selector) ? selector.length : String(selector).trim())) {
        throw new Error('Pemilik Jadibot tidak valid.')
    }
    const candidates = allMetas()
        .filter(meta => String(meta.status || '').toUpperCase() === 'LOGGED_OUT')
        .filter(meta => ownerSelectorMatches(meta, selector))
        .filter(meta => !orderRef || String(meta.orderRef || '') === String(orderRef))
        .sort((a, b) => Number(b.loggedOutAt || b.updatedAt || 0) - Number(a.loggedOutAt || a.updatedAt || 0))
    const meta = candidates[0]
    if (!meta) throw new Error('Tidak ada sesi Jadibot milik kamu yang berstatus logout dan perlu dipairing ulang.')

    const sessionId = safeSessionId(meta.sessionId || makeSessionId(meta))
    const inFlight = pendingPairs.get(sessionId)
    if (inFlight) return inFlight.promise
    const active = sessions.get(sessionId)
    if (active && !active.loggedOut && !active.connectionClosed) {
        throw new Error('Sesi Jadibot masih berjalan atau sedang pairing. Tunggu sampai prosesnya selesai sebelum repair.')
    }
    if (active) {
        clearTimeout(active.reconnectTimer)
        active.loggedOut = true
        try { active.socket?.ws?.close() } catch {}
        try { active.socket?.end?.(undefined) } catch {}
        if (sessions.get(sessionId) === active) sessions.delete(sessionId)
    }
    saveMeta(sessionId, { autoRepairAttempts: 0 })
    clearAuthFiles(sessionId)
    try {
        return await pair({
            ownerJid: meta.ownerJid,
            phoneNumber: meta.phoneNumber,
            orderRef: meta.orderRef || '',
            durationDays: meta.durationDays
        })
    } catch (err) {
        saveMeta(sessionId, {
            ownerJid: meta.ownerJid,
            phoneNumber: meta.phoneNumber,
            orderRef: meta.orderRef || '',
            status: 'LOGGED_OUT',
            loggedOutAt: meta.loggedOutAt || Date.now(),
            lastRepairError: String(err?.message || err).slice(0, 300)
        })
        throw err
    }
}

async function startExisting() {
    await sweepExpiredSessions()
    const metas = allMetas()
    let started = 0
    for (const meta of metas) {
        const sessionId = safeSessionId(meta.sessionId || makeSessionId(meta))
        if (!meta.ownerJid || !meta.phoneNumber) continue
        if (['LOGGED_OUT', 'EXPIRED'].includes(String(meta.status || '').toUpperCase())) continue
        if (sessions.has(sessionId)) continue
        try {
            const { state } = await useMultiFileAuthState(sessionPath(sessionId))
            if (!state.creds.registered) {

                if (String(meta.status || '').toUpperCase() !== 'PAIRING') continue
                if (pairingGateExhausted(sessionId)) {
                    // Batas kode sudah habis sebelum restart: jangan kirim kode lagi, pembeli cukup .jadibotrepair.
                    saveMeta(sessionId, { status: 'LOGGED_OUT', loggedOutAt: Date.now(), lastError: 'Batas kode pairing tercapai sebelum bot direstart.' })
                    continue
                }
                const resumePairing = async () => {
                    try {
                        if (shuttingDown || sessions.has(sessionId)) return
                        const pending = await openSession({ ...meta, sessionId, status: 'PAIRING' }, true)
                        if (pending.pairingCode) void sendPairingCodeNotice(sessionId, pending)
                    } catch (err) {
                        console.error(`[JADIBOT START PAIRING][${sessionId}]`, err?.message || err)
                    }
                }
                const gateWait = pairingGateWaitMs(sessionId)
                if (gateWait > 0) {
                    const timer = setTimeout(() => void resumePairing(), gateWait + 250)
                    timer.unref?.()
                } else {
                    await resumePairing()
                }
                started++
                continue
            }
            await openSession({ ...meta, sessionId }, false)
            started++
        } catch (err) {
            const live = sessions.get(sessionId)
            if (live) {
                try { live.socket?.ws?.close() } catch {}
                try { live.socket?.end?.(err) } catch {}
                sessions.delete(sessionId)
            }
            console.error(`[JADIBOT START][${sessionId}]`, err?.stack || err)
            saveMeta(sessionId, {
                ownerJid: meta.ownerJid,
                phoneNumber: meta.phoneNumber,
                orderRef: meta.orderRef || '',

                status: String(meta.status || '').toUpperCase() === 'PAIRING' ? 'PAIRING' : 'START_FAILED',
                lastError: String(err?.message || err).slice(0, 300)
            })
        }
    }
    console.log(`[JADIBOT START] ${started}/${metas.length} sesi dipulihkan.`)
    return started > 0
}

async function stop(clear = false) {
    shuttingDown = true
    const current = [...sessions.entries()]
    sessions.clear()
    for (const [sessionId, next] of current) {
        clearTimeout(next.reconnectTimer)
        clearTimeout(next.pairingExpiryTimer)
        next.connectionClosed = true
        try { next.socket?.ws?.close() } catch {}
        try { next.socket?.end?.(undefined) } catch {}
        if (clear) {
            clearAuthFiles(sessionId)
            clearMeta(sessionId)
        }
    }
    if (clear) {

        try {
            for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
                if (entry.isFile()) fs.rmSync(path.join(ROOT, entry.name), { force: true })
            }
        } catch {}
        const remaining = allMetas()
        if (!remaining.length) clearMeta()
    }
    shuttingDown = false
}

function setNotifier(fn, cardFn) {
    notify = typeof fn === 'function' ? fn : null
    notifyCard = typeof cardFn === 'function' ? cardFn : null
}

const jadibotExpiryTimer = setInterval(() => {
    void sweepExpiredSessions().catch(error => console.error('[JADIBOT EXPIRY SWEEP]', error?.stack || error))
}, JADIBOT_EXPIRY_INTERVAL_MS)
jadibotExpiryTimer.unref?.()

export default {
    pair,
    repair,
    startExisting,
    stop,
    connected,
    getInfo,
    getInfos,
    setNotifier,
    announcePairing,
    buildPairingText,
    buildPairingResultText
}
