import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const SESSION_PREFIX = 'XERYUU_TG_BRIDGE_V1'
let client = null
let startPromise = null
let connectingClient = null
let activeSessionPath = ''
let lastAuthResetAt = 0
const dialogCache = new Map()

function decodeSessionKey(value) {
    const raw = String(value || '').trim()
    if (/^[a-f0-9]{64}$/i.test(raw)) return Buffer.from(raw, 'hex')
    const decoded = Buffer.from(raw, 'base64')
    if (decoded.length === 32) return decoded
    throw new Error('TELEGRAM_BRIDGE_SESSION_KEY harus 32 byte: 64 karakter hex atau base64 32 byte.')
}

function encryptSession(value, key) {
    const iv = crypto.randomBytes(12)
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
    const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()])
    return [SESSION_PREFIX, iv.toString('base64'), cipher.getAuthTag().toString('base64'), encrypted.toString('base64')].join(':')
}

function decryptSession(payload, key) {
    const [prefix, iv, tag, data] = String(payload || '').trim().split(':')
    if (prefix !== SESSION_PREFIX || !iv || !tag || !data) throw new Error('Format session Telegram tidak dikenali.')
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'))
    decipher.setAuthTag(Buffer.from(tag, 'base64'))
    return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8')
}

export function isTelegramAuthKeyError(error) {
    const details = [error?.message, error?.errorMessage, error?.code, error?.errorCode, error?.name]
        .filter(Boolean).join(' ').toUpperCase()
    return /AUTH_KEY_(?:UNREGISTERED|INVALID|DUPLICATED)|SESSION_(?:REVOKED|EXPIRED)|AUTH_KEY_UNREGISTERED/.test(details)
}

export async function verifySavedTelegramSession(instance) {
    if (!instance || typeof instance.getMe !== 'function') {
        throw new TypeError('GramJS TelegramClient.getMe() tidak tersedia untuk memverifikasi session.')
    }
    await instance.getMe()
    return true
}

function readConfig() {
    const cfg = global.telegramBridgeConfig || {}
    const apiId = Number(cfg.apiId)
    if (!Number.isSafeInteger(apiId) || apiId <= 0) throw new Error('TELEGRAM_BRIDGE_API_ID belum valid.')
    if (!/^[a-f0-9]{32}$/i.test(String(cfg.apiHash || ''))) throw new Error('TELEGRAM_BRIDGE_API_HASH harus 32 karakter hex.')
    return { cfg, apiId, apiHash: String(cfg.apiHash), key: decodeSessionKey(cfg.sessionKey) }
}

function resolveSessionPath(cfg) {
    return path.resolve(String(cfg.sessionFile || './database/telegram-bridge.session.enc'))
}

function saveEncryptedSession(sessionPath, session, key) {
    const tempPath = `${sessionPath}.${process.pid}.tmp`
    fs.writeFileSync(tempPath, encryptSession(session, key), { mode: 0o600 })
    fs.renameSync(tempPath, sessionPath)
    try { fs.chmodSync(sessionPath, 0o600) } catch {}
}

async function loginClient(instance, { phoneNumber, requestInput } = {}) {
    const normalizedPhone = String(phoneNumber || '').trim()
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
        throw new Error('Nomor Telegram harus menggunakan format internasional, contoh +6281234567890.')
    }
    if (typeof requestInput !== 'function') {
        throw new Error('Login Telegram baru harus dimulai dari grup WhatsApp dengan .tgconnect +nomor; OTP dan password 2FA dimasukkan secara pribadi.')
    }
    console.log('[TG BRIDGE] Memulai login Telegram dari grup WhatsApp; input OTP/2FA dikirim secara pribadi.')
    await instance.start({
        phoneNumber: async () => normalizedPhone,
        phoneCode: async () => String(await requestInput({ stage: 'code' }) || '').trim(),
        password: async () => String(await requestInput({ stage: 'password' }) || ''),
        onError: error => console.error('[TG BRIDGE LOGIN]', String(error?.message || error || 'Login gagal').slice(0, 300))
    })
    return instance
}

async function start(options = {}) {
    const loginOptions = options && typeof options === 'object' ? options : {}
    const interactiveLoginRequested = Boolean(loginOptions.phoneNumber && typeof loginOptions.requestInput === 'function')
    if (startPromise) {
        const existingStart = startPromise
        if (!interactiveLoginRequested) return existingStart
        const existingClient = await existingStart
        if (existingClient?.connected) return existingClient
        if (startPromise === existingStart) startPromise = null
    }
    if (startPromise) return startPromise
    startPromise = (async () => {
        const { cfg, apiId, apiHash, key } = readConfig()
        if (!cfg.enabled) throw new Error('Telegram Bridge belum diaktifkan. Atur TELEGRAM_BRIDGE_ENABLED=true lalu restart bot.')

        const [{ TelegramClient }, { StringSession }] = await Promise.all([
            import('telegram'),
            import('telegram/sessions/index.js')
        ])
        const sessionPath = resolveSessionPath(cfg)
        activeSessionPath = sessionPath
        fs.mkdirSync(path.dirname(sessionPath), { recursive: true })

        let saved = ''
        if (fs.existsSync(sessionPath)) {
            try {
                saved = decryptSession(fs.readFileSync(sessionPath, 'utf8'), key)
            } catch (error) {
                console.error('[TG BRIDGE SESSION]', error?.message || error)
                fs.rmSync(sessionPath, { force: true })
                console.warn('[TG BRIDGE] File session terenkripsi tidak dapat dibaca dan telah dihapus. Login ulang diperlukan.')
            }
        }

        let instance = new TelegramClient(
            new StringSession(saved),
            apiId,
            apiHash,
            { connectionRetries: Number(cfg.connectionRetries || 5) }
        )
        connectingClient = instance

        if (saved) {
            try {
                await instance.connect()
                await verifySavedTelegramSession(instance)
                client = instance
                connectingClient = null
                console.log('[TG BRIDGE] Terhubung memakai session tersimpan.')
                return client
            } catch (error) {
                if (!isTelegramAuthKeyError(error)) throw error
                console.warn('[TG BRIDGE] Session ditolak Telegram (AUTH_KEY tidak terdaftar/berlaku). Menghapus session lama dan meminta login ulang.')
                try { await instance.disconnect() } catch {}
                fs.rmSync(sessionPath, { force: true })
                instance = new TelegramClient(
                    new StringSession(''),
                    apiId,
                    apiHash,
                    { connectionRetries: Number(cfg.connectionRetries || 5) }
                )
                connectingClient = instance
            }
        }

        if (!loginOptions.phoneNumber || typeof loginOptions.requestInput !== 'function') {
            connectingClient = null
            startPromise = null
            console.log('[TG BRIDGE] Belum ada session aktif. Gunakan .tgconnect +nomor dari grup WhatsApp untuk pairing.')
            return null
        }

        await loginClient(instance, loginOptions)
        saveEncryptedSession(sessionPath, instance.session.save(), key)
        client = instance
        connectingClient = null
        lastAuthResetAt = 0
        console.log('[TG BRIDGE] Login berhasil. Session disimpan terenkripsi.')
        return client
    })().catch(error => {
        startPromise = null
        client = null
        const pending = connectingClient
        connectingClient = null
        if (pending) void Promise.resolve(pending.disconnect()).catch(() => {})
        console.error('[TG BRIDGE START ERROR]', error?.stack || error)
        return null
    })
    return startPromise
}

async function invalidateSession(error) {
    const active = client
    client = null
    startPromise = null
    dialogCache.clear()
    lastAuthResetAt = Date.now()
    const sessionPath = activeSessionPath || resolveSessionPath(global.telegramBridgeConfig || {})
    try { fs.rmSync(sessionPath, { force: true }) }
    catch (fileError) { console.warn('[TG BRIDGE SESSION CLEANUP]', fileError?.message || fileError) }
    if (active) {
        try { await active.disconnect() }
        catch (disconnectError) { console.warn('[TG BRIDGE DISCONNECT]', disconnectError?.message || disconnectError) }
    }
    console.error('[TG BRIDGE AUTH INVALID]', error?.message || error)
}

async function withAuthorizedClient(operation) {
    const active = client
    if (!active?.connected) throw new Error('Telegram Bridge belum terhubung. Jalankan .tgconnect +nomor dari grup WhatsApp untuk pairing.')
    try {
        return await operation(active)
    } catch (error) {
        if (isTelegramAuthKeyError(error)) {
            await invalidateSession(error)
            throw new Error('401 AUTH_KEY_UNREGISTERED: session Telegram sudah tidak berlaku dan telah dihapus. Jalankan .tgconnect +nomor dari grup WhatsApp untuk pairing ulang. Perintah ini belum dijalankan ulang.')
        }
        throw error
    }
}

async function stop() {
    const active = client
    const pending = connectingClient
    client = null
    connectingClient = null
    startPromise = null
    dialogCache.clear()
    if (active) { try { await active.disconnect() } catch {} }
    if (pending && pending !== active) { try { await pending.disconnect() } catch {} }
}

function getClient() { return client }
function isConnected() { return Boolean(client?.connected) }
function isConnecting() { return Boolean(startPromise && !client?.connected) }
function getLastAuthResetAt() { return lastAuthResetAt }

function displayName(entity) {
    if (!entity) return 'Unknown'
    const title = entity.title || [entity.firstName, entity.lastName].filter(Boolean).join(' ')
    return String(title || entity.username || entity.id || 'Unknown').replace(/[\r\n]/g, ' ').slice(0, 80)
}

function dialogKey(dialog) {
    const entity = dialog?.entity
    return String(entity?.id ?? dialog?.id ?? '')
}

async function getDialogs(ownerKey, limit = 20, query = '') {
    const safeLimit = Math.max(1, Math.min(50, Number(limit) || 20))
    const dialogs = await withAuthorizedClient(active => active.getDialogs({ limit: 100 }))
    const needle = String(query || '').trim().toLowerCase()
    const filtered = dialogs.filter(d => !needle || displayName(d.entity).toLowerCase().includes(needle) || String(d.entity?.username || '').toLowerCase().includes(needle))
    const selected = filtered.slice(0, safeLimit)
    dialogCache.set(String(ownerKey), selected)
    return selected.map((d, i) => ({
        index: i + 1,
        name: displayName(d.entity),
        type: d.isUser ? 'Pribadi' : d.isGroup ? 'Grup' : 'Channel',
        username: d.entity?.username ? '@' + d.entity.username : '',
        unread: Number(d.unreadCount || 0),
        preview: String(d.message?.message || '').replace(/\s+/g, ' ').slice(0, 90),
        id: dialogKey(d)
    }))
}

async function getHistory(ownerKey, index, limit = 10) {
    const dialogs = dialogCache.get(String(ownerKey))
    const dialog = dialogs?.[Number(index) - 1]
    if (!dialog) throw new Error('Nomor chat tidak valid. Jalankan .tginbox atau .tgsearch terlebih dahulu.')
    const messages = await withAuthorizedClient(active => active.getMessages(dialog.entity, { limit: Math.max(1, Math.min(30, Number(limit) || 10)) }))
    return [...messages].reverse().map(msg => ({
        id: Number(msg.id),
        date: msg.date ? new Date(Number(msg.date) * 1000).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : '',
        outgoing: Boolean(msg.out),
        text: String(msg.message || (msg.media ? '[media]' : '[pesan kosong]')).replace(/\u0000/g, '').slice(0, 1200)
    }))
}

async function sendReply(ownerKey, index, message, replyToId = null) {
    const dialogs = dialogCache.get(String(ownerKey))
    const dialog = dialogs?.[Number(index) - 1]
    if (!dialog) throw new Error('Nomor chat tidak valid. Jalankan .tginbox atau .tgsearch terlebih dahulu.')
    const body = String(message || '').trim()
    if (!body) throw new Error('Isi balasan tidak boleh kosong.')
    if (body.length > 4096) throw new Error('Pesan terlalu panjang (maksimal 4096 karakter).')
    await withAuthorizedClient(active => active.sendMessage(dialog.entity, { message: body, ...(replyToId ? { replyTo: Number(replyToId) } : {}) }))
    return displayName(dialog.entity)
}

export default {
    start,
    stop,
    getClient,
    isConnected,
    isConnecting,
    getLastAuthResetAt,
    getDialogs,
    getHistory,
    sendReply
}
