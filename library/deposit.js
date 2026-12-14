import * as axiosModule from "axios";
import * as qrcodeModule from "qrcode";
import * as cryptoModule from "crypto";
import * as economyModule from "./economy.js";
import * as globalDatabaseModule from "./globalDatabase.js";
'use strict'

const axios = (axiosModule.default ?? axiosModule)
const QRCode = (qrcodeModule.default ?? qrcodeModule)
const crypto = (cryptoModule.default ?? cryptoModule)
const economy = economyModule.default
const { saveGlobalDatabase } = globalDatabaseModule.default

let sender = null
let paidHandler = null
let poller = null

const checkInFlight = new Map()
const createInFlight = new Map()
const paidHandlerInFlight = new Map()

// Gateway QRIS dinamis yang didukung. Urutan = prioritas saat mode "auto"
// (ShopeePay dipakai bila lengkap; bila tidak, KaseraPay; begitu pun sebaliknya).
const PROVIDER_KEYS = Object.freeze(['shopeepay', 'kaserapay'])
const PROVIDER_LABELS = Object.freeze({ shopeepay: 'ShopeePay', kaserapay: 'KaseraPay' })
const KASERA_HIGH_VALUE_THRESHOLD = 1000000
const KASERA_MIN_READ_GAP_MS = 1100
let kaseraBackoffUntil = 0
let kaseraMethodCache = { at: 0, key: '', methods: null }
let pollerRunning = false
let gatewayLogPrinted = false

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, Math.max(0, Number(ms) || 0)))
}

function cfg() {
    return global.depositConfig || {}
}

function formatMoney(value) {
    return Number(value || 0).toLocaleString('id-ID')
}

function makeRef() {
    return `DEP${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(3).toString('hex').toUpperCase()}`
}

function ensureDb() {
    if (!global.db) global.db = {}
    if (!global.db.deposits || typeof global.db.deposits !== 'object' || Array.isArray(global.db.deposits)) {
        global.db.deposits = {}
    }
    return global.db.deposits
}

function get(ref) {
    return ensureDb()[String(ref || '').toUpperCase()] || null
}

function save(tx) {
    const database = ensureDb()
    const key = String(tx.merchantRef).toUpperCase()
    const previous = database[key]
    database[key] = tx

    if (!saveGlobalDatabase()) {
        if (previous) database[key] = previous
        else delete database[key]
        throw new Error('Gagal menyimpan database pembayaran secara persisten. Transaksi perlu diperiksa; jangan membuat invoice ulang.')
    }
    return tx
}

function sanitizeWaMessageKey(value) {
    if (!value || typeof value !== 'object' || !value.id) return null
    const key = {
        id: String(value.id),
        remoteJid: String(value.remoteJid || ''),
        fromMe: value.fromMe !== false
    }
    if (value.participant) key.participant = String(value.participant)
    return key
}

function updateMessageReferences(ref, references = {}) {
    const tx = get(ref)
    if (!tx) throw new Error('Invoice pembayaran tidak ditemukan.')
    const next = { ...tx }
    for (const field of ['qrMessageKey', 'controlMessageKey']) {
        if (!Object.prototype.hasOwnProperty.call(references, field)) continue
        next[field] = sanitizeWaMessageKey(references[field])
    }
    if (Object.prototype.hasOwnProperty.call(references, 'telegramMessageRefs')) {
        const rawRefs = Array.isArray(references.telegramMessageRefs) ? references.telegramMessageRefs : []
        next.telegramMessageRefs = rawRefs.slice(0, 8).map(item => ({
            chatId: String(item?.chatId || '').slice(0, 80),
            messageId: Number(item?.messageId)
        })).filter(item => item.chatId && Number.isSafeInteger(item.messageId) && item.messageId > 0)
    }
    if (Object.prototype.hasOwnProperty.call(references, 'messagesDeletedAt')) {
        next.messagesDeletedAt = references.messagesDeletedAt == null ? null : Number(references.messagesDeletedAt)
    }
    return save(next)
}

function normalizeProviderKey(value) {
    const key = String(value || '').trim().toLowerCase().replace(/[^a-z]/g, '')
    if (['kasera', 'kaserapay', 'kaserapayid', 'kp'].includes(key)) return 'kaserapay'
    if (['shopee', 'shopeepay', 'spay', 'airpay'].includes(key)) return 'shopeepay'
    return key
}

function txProviderKey(tx) {
    // Invoice lama tanpa field provider dibuat saat ShopeePay satu-satunya gateway.
    return normalizeProviderKey(tx?.provider || 'shopeepay')
}

function providerNameFor(key) {
    const normalized = normalizeProviderKey(key)
    const raw = (cfg().providers || {})[normalized] || {}
    return String(raw.name || PROVIDER_LABELS[normalized] || normalized || 'QRIS')
}

function providerConfigFor(key) {
    return normalizeProviderKey(key) === 'kaserapay' ? kaseraPayProviderConfig() : shopeePayProviderConfig()
}

function providerConfigured(key) {
    const normalized = normalizeProviderKey(key)
    if (!PROVIDER_KEYS.includes(normalized)) return false
    const provider = providerConfigFor(normalized)
    return Boolean(provider.enabled && credentialsReady(provider))
}

function preferredProviderKey() {
    const raw = cfg().preferredProvider ?? global.qrisGatewayPreference ?? process.env.XERYUU_QRIS_GATEWAY ?? 'auto'
    const key = normalizeProviderKey(raw)
    return PROVIDER_KEYS.includes(key) ? key : 'auto'
}

function activeProviderKey() {
    const preferred = preferredProviderKey()
    if (preferred !== 'auto' && providerConfigured(preferred)) return preferred
    for (const key of PROVIDER_KEYS) {
        if (providerConfigured(key)) return key
    }
    return preferred !== 'auto' ? preferred : 'shopeepay'
}

function configuredProviderKeys() {
    return PROVIDER_KEYS.filter(providerConfigured)
}

function providerKeys() {
    return [...PROVIDER_KEYS]
}

function providerKey() {
    return activeProviderKey()
}

function providerConfig(key = '') {
    return providerConfigFor(key || activeProviderKey())
}

function positiveInt(value, fallback) {
    const n = Math.floor(Number(value))
    return Number.isFinite(n) && n > 0 ? n : fallback
}

function kaseraPayProviderConfig() {
    const root = cfg().providers || {}
    const raw = root.kaserapay || {}
    const kp = global.kaseraPayConfig || {}
    const apiKey = String(kp.apiKey || process.env.KASERAPAY_API_KEY || '').trim()
    const expires = positiveInt(kp.expiresInMinutes, positiveInt(cfg().expiresInMinutes, 10))
    return {
        key: 'kaserapay',
        name: String(raw.name || 'KaseraPay'),
        driver: 'kaserapay',
        // Tidak memakai cfg().enabled: pada settings.js lama nilai itu hanya mencerminkan ShopeePay.
        enabled: raw.enabled !== false && kp.enabled !== false,
        baseUrl: String(kp.baseUrl || process.env.KASERAPAY_BASE_URL || 'https://pay.kasera.id').trim().replace(/\/+$/, '').replace(/\/v1$/i, ''),
        apiKey,
        testMode: /^kp_test_/i.test(apiKey),
        paymentMethod: String(kp.paymentMethod || 'qris').trim().toLowerCase() || 'qris',
        minAmount: positiveInt(kp.minAmount, 1000),
        maxAmount: positiveInt(kp.maxAmount, KASERA_HIGH_VALUE_THRESHOLD),
        expiresInMinutes: Math.min(10080, Math.max(1, expires)),
        timeoutMs: positiveInt(kp.timeoutMs, positiveInt(cfg().timeoutMs, 20000)),
        pollIntervalMs: Math.max(3000, positiveInt(kp.pollIntervalMs, 6000)),
        qrWaitMs: Math.max(0, Number.isFinite(Number(kp.qrWaitMs)) ? Number(kp.qrWaitMs) : 8000),
        routes: {
            create: '/v1/transactions',
            status: '/v1/transactions/{id}',
            methods: '/v1/payment_methods',
            cancel: ''
        }
    }
}

function shopeePayProviderConfig() {
    const root = cfg().providers || {}
    const raw = root.shopeepay || {}
    const sp = global.shopeePayConfig || {}
    const multiplier = Number(sp.amountMultiplier || raw.amountMultiplier || 100)
    return {
        key: 'shopeepay',
        name: String(raw.name || 'ShopeePay'),
        driver: 'shopeepay',
        enabled: raw.enabled !== false && sp.enabled !== false && cfg().enabled !== false,
        baseUrl: String(sp.baseUrl || 'https://api.wallet.airpay.co.id').trim().replace(/\/$/, ''),
        clientId: String(sp.clientId || '').trim(),
        clientSecret: String(sp.clientSecret || '').trim(),
        merchantExtId: String(sp.merchantExtId || '').trim(),
        storeExtId: String(sp.storeExtId || '').trim(),
        terminalId: String(sp.terminalId || '').trim(),
        amountMultiplier: Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 100,
        paidStatusCodes: Array.isArray(sp.paidStatusCodes) ? sp.paidStatusCodes.map(Number) : [3],
        minAmount: Number(sp.minAmount || cfg().minAmount || 1000),
        maxAmount: Number(sp.maxAmount || cfg().maxAmount || 10000000),
        expiresInMinutes: Number(sp.expiresInMinutes || cfg().expiresInMinutes || 10),
        timeoutMs: Number(sp.timeoutMs || cfg().timeoutMs || 20000),
        pollIntervalMs: Number(sp.pollIntervalMs || cfg().pollIntervalMs || 5000),
        routes: {
            create: sp.routes?.create || '/v3/merchant-host/qr/create',
            status: sp.routes?.status || '/v3/merchant-host/transaction/check',
            cancel: sp.routes?.cancel || ''
        }
    }
}

function credentialsReady(provider) {
    if (provider?.key === 'kaserapay') {
        return Boolean(provider.baseUrl && provider.apiKey && provider.apiKey.length >= 8)
    }
    return Boolean(provider.baseUrl && provider.clientId && provider.clientSecret && provider.merchantExtId && provider.storeExtId)
}

function minAmount() {
    const n = Number(providerConfig().minAmount)
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1000
}

function maxAmount() {
    const n = Number(providerConfig().maxAmount)
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 10000000
}

function providerName() {
    return providerConfig().name
}

function supportsAutomaticDeposit() {
    const provider = providerConfig()
    return Boolean(provider.enabled && credentialsReady(provider))
}

function ready() {
    const provider = providerConfig()
    return Boolean(provider.enabled && credentialsReady(provider))
}

function headers(extra = {}) {
    return {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...extra
    }
}

function unwrap(body) {
    if (!body || typeof body !== 'object') return body

    let current = body
    for (let depth = 0; depth < 4; depth++) {
        const next = current.data && typeof current.data === 'object' ? current.data
            : current.result && typeof current.result === 'object' ? current.result
            : current.response && typeof current.response === 'object' ? current.response
            : null
        if (!next || next === current) break
        current = next
    }
    return current
}

function first(obj, keys, fallback = undefined) {
    for (const key of keys) {
        const value = key.split('.').reduce((acc, part) => acc == null ? undefined : acc[part], obj)
        if (value !== undefined && value !== null && value !== '') return value
    }
    return fallback
}

function numeric(value) {
    const n = Number(value)
    return Number.isFinite(n) ? n : null
}

function parseExpiry(value, fallback) {
    if (value == null || value === '') return fallback
    const n = Number(value)
    if (Number.isFinite(n) && n > 0) {
        return n < 100000000000 ? Math.floor(n * 1000) : Math.floor(n)
    }
    const parsed = new Date(value).getTime()
    return Number.isFinite(parsed) ? parsed : fallback
}

function normalizeStatus(value) {

    if (typeof value === 'boolean' || value == null || value === '') return 'UNPAID'

    if (typeof value === 'number' || /^\d+$/.test(String(value).trim())) {
        // Kode status numerik hanya dipakai ShopeePay; KaseraPay selalu mengirim string.
        return shopeePayProviderConfig().paidStatusCodes.includes(Number(value)) ? 'PAID' : 'UNPAID'
    }
    const status = String(value).trim().toLowerCase().replace(/[-\s]+/g, '_')
    if (['paid', 'success', 'succeeded', 'settled', 'completed', 'complete', 'done', 'success_payment', 'successful', 'settlement', 'confirmed'].includes(status)) return 'PAID'
    if ([
        'pending', 'unpaid', 'waiting', 'wait', 'processing', 'created', 'unpaid_payment',
        'active', 'open', 'new', 'initialized', 'waiting_payment', 'awaiting_payment',
        'in_progress', 'inprogress', 'pending_payment'
    ].includes(status)) return 'UNPAID'
    if (['expired', 'expire'].includes(status)) return 'EXPIRED'
    if (['cancel', 'cancelled', 'canceled'].includes(status)) return 'CANCELED'
    if (['failed', 'failure', 'error', 'declined', 'rejected'].includes(status)) return 'FAILED'
    if (['refunded', 'refund', 'reversed'].includes(status)) return 'REFUNDED'
    return 'UNPAID'
}

function extractPaymentStatus(root, defaults = {}) {

    const explicit = first(root, [
        'payment_status', 'paymentStatus', 'transaction_status', 'transactionStatus',
        'trx_status', 'trxStatus', 'invoice_status', 'invoiceStatus',
        'payment.status', 'transaction.status', 'invoice.status'
    ], null)
    if (explicit !== null && typeof explicit !== 'boolean') return normalizeStatus(explicit)

    const state = first(root, ['state', 'payment.state', 'transaction.state', 'invoice.state'], null)
    if (state !== null && typeof state !== 'boolean') return normalizeStatus(state)

    const genericStatus = root && typeof root === 'object' ? root.status : null
    if (typeof genericStatus === 'string' && genericStatus.trim()) {
        const value = genericStatus.trim().toLowerCase().replace(/[-\s]+/g, '_')

        if (['success', 'succeeded', 'successful'].includes(value) && defaults.statusContext !== 'check') {
            return normalizeStatus(defaults.status || 'UNPAID')
        }
        return normalizeStatus(value)
    }

    return normalizeStatus(defaults.status || 'UNPAID')
}

function parseDeposit(body, defaults = {}) {
    const root = unwrap(body) || {}

    const multiplier = shopeePayProviderConfig().amountMultiplier
    // numeric(null) bernilai 0; respons create ShopeePay umumnya tidak memuat amount,
    // jadi nilai kosong harus tetap null agar nominal default (yang diminta) dipakai.
    const rawGatewayAmountValue = first(root, [
        'amount',
        'transaction.amount',
        'gross_amount',
        'grossAmount',
        'nominal',
        'deposit.amount'
    ], null)
    const rawGatewayAmount = rawGatewayAmountValue == null ? null : numeric(rawGatewayAmountValue)
    const baseAmount = rawGatewayAmount != null
        ? Math.round(rawGatewayAmount / multiplier)
        : Number(defaults.amount || 0)

    const finalAmount = numeric(first(root, [
        'payment_amount',
        'paymentAmount',
        'total_payment',
        'totalPayment',
        'charge_amount',
        'chargeAmount'
    ], null))

    const transactionId = String(first(root, [
        'transaction_sn',
        'transactionSn',
        'transaction.transaction_sn',
        'trx_id',
        'trxId',
        'transaction_id',
        'transactionId',
        'deposit_id',
        'depositId',
        'id',
        'reference_id',
        'referenceId',
        'transaction.reference_id',
        'reference',
        'ref'
    ], defaults.gatewayId || '') || '')

    const status = extractPaymentStatus(root, defaults)

    const merchantRef = String(
        defaults.merchantRef ||
        first(root, ['external_id', 'externalId', 'merchant_ref', 'merchantRef'], '') ||
        makeRef()
    )

    const fallbackExpiry =
        Date.now() +
        Number(defaults.expiresInMinutes || shopeePayProviderConfig().expiresInMinutes || 10) * 60000

    const rawQrisData = first(root, [
        'qris_data',
        'qrisData',
        'qr_content',
        'qrContent',
        'qr_payload',
        'qrPayload',
        'qr_data',
        'qrData',
        'qris_string',
        'qrisString',
        'qr_string',
        'qrString',
        'payment.qris_data',
        'payment.qr_content',
        'qr.content',
        'qris.content',
        'qr_code.content',
        'qr_code.payload',
        'qr_code.data',
        'qr_code',
        'qris'
    ], defaults.qrString || null)

    const qrisData = typeof rawQrisData === 'string'
        ? rawQrisData.trim()
        : first(rawQrisData, ['content', 'payload', 'text', 'value', 'data'], defaults.qrString || null)

    const rawQrImage = first(root, [
        'qris_image',
        'qrisImage',
        'qr_image',
        'qrImage',
        'qr_url',
        'qrUrl',
        'qr_image_url',
        'qrImageUrl',
        'qris_image_url',
        'qrisImageUrl',
        'qr_image_base64',
        'qrImageBase64',
        'qris_image_base64',
        'qrisImageBase64',
        'payment.qr_url',
        'payment.qr_image',
        'qr.url',
        'qr.image',
        'qr_code.url',
        'qr_code.image',
        'qris.url',
        'qris.image',
        'data_url',
        'dataUrl'
    ], defaults.qrImage || null)
    const qrImage = typeof rawQrImage === 'string'
        ? rawQrImage.trim()
        : first(rawQrImage, ['url', 'src', 'imageUrl', 'image_url', 'base64', 'data', 'content'], defaults.qrImage || null)

    return {
        ...root,
        merchantRef,
        gatewayId: transactionId,
        depositId: transactionId,
        externalId: String(first(root, ['external_id', 'externalId'], merchantRef)),
        reference: String(first(root, ['reference', 'ref'], merchantRef)),
        jid: defaults.jid || root.jid,
        amount: baseAmount,
        paymentAmount: finalAmount || baseAmount,
        totalPay: finalAmount || baseAmount,
        method: 'QRIS',
        paymentName: 'QRIS',
        qrString: typeof qrisData === 'string' && qrisData ? qrisData : (defaults.qrString || null),
        qrImage: qrImage || null,
        checkoutUrl: first(root, [
            'checkout_url',
            'checkoutUrl',
            'payment_url',
            'paymentUrl',
            'url'
        ], defaults.checkoutUrl || null),
        finalAmount: finalAmount || baseAmount,
        uniqueSuffix: numeric(first(root, ['unique_suffix', 'uniqueSuffix'], null)),
        status,
        credited: Boolean(defaults.credited),
        kind: String(defaults.kind || 'DEPOSIT').toUpperCase(),
        orderRef: String(defaults.orderRef || merchantRef),
        createdAt: defaults.createdAt || Date.now(),
        expiredAt: parseExpiry(
            first(root, ['expired_at', 'expiredAt', 'expires_at', 'expiresAt', 'expiry', 'expiry_time', 'transaction.expiry_time'], null),
            defaults.expiredAt || fallbackExpiry
        ),
        gatewayData: body
    }
}

function apiError(response, bodyOverride = null) {
    const body = bodyOverride ?? response?.data ?? {}
    const root = unwrap(body) || {}
    const message = first(root, [
        'error.message',
        'error',
        'errors.0.message',
        'debug_msg',
        'errmsg',
        'message',
        'msg',
        'detail'
    ], `HTTP ${response?.status || 0}`)
    return String(message)
}

async function request(route, data) {
    const provider = shopeePayProviderConfig()
    if (!readyForRequest()) {
        throw Object.assign(new Error('ShopeePay belum dikonfigurasi. Isi SHOPEEPAY_CLIENT_ID, SHOPEEPAY_CLIENT_SECRET, SHOPEEPAY_MERCHANT_EXT_ID, dan SHOPEEPAY_STORE_EXT_ID (atau field shopeePay* di settings.js).'), { definiteFailure: true })
    }

    const payload = {
        request_id: crypto.randomUUID(),
        merchant_ext_id: provider.merchantExtId,
        store_ext_id: provider.storeExtId,
        ...data
    }
    if (provider.terminalId && !payload.terminal_id) payload.terminal_id = provider.terminalId

    const rawBody = JSON.stringify(payload)
    const signature = crypto.createHmac('sha256', provider.clientSecret).update(rawBody).digest('base64')

    const response = await axios({
        method: 'POST',
        url: `${provider.baseUrl}/${String(route).replace(/^\//, '')}`,
        data: rawBody,
        headers: headers({
            'X-Airpay-ClientId': provider.clientId,
            'X-Airpay-Req-H': signature
        }),
        timeout: provider.timeoutMs,
        validateStatus: () => true
    })

    if (response.status < 200 || response.status >= 300) {
        const error = new Error(apiError(response))
        error.status = response.status
        error.response = response
        throw error
    }

    const body = response.data || {}
    const errcode = body?.errcode ?? body?.err_code
    if (body?.success === false || body?.status === false || (errcode !== undefined && errcode !== null && Number(errcode) !== 0)) {
        const error = new Error(apiError(response, body))
        error.status = Number(response.status || 400)
        error.errcode = errcode
        error.response = response
        throw error
    }

    return body
}

function readyForRequest() {
    return providerConfigured('shopeepay')
}

//======================= KASERAPAY (pay.kasera.id) =======================//
// Dokumentasi: https://pay.kasera.id/v1/openapi.json
// Auth: Authorization: Bearer kp_live_... / kp_test_...  •  Nominal: rupiah penuh.
// POST /v1/transactions (Direct API, tanpa objek checkout) → payment.qr_string (EMV QRIS).
// GET  /v1/transactions/{id} → status pending|succeeded|failed|expired|canceled.

function cleanText(value, max) {
    return String(value == null ? '' : value)
        .replace(/[\u0000-\u001f\u007f]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max)
}

function kaseraErrorMessage(status, code, message, fieldText, requestId, provider) {
    const suffix = requestId ? ` (ref: ${requestId})` : ''
    switch (code) {
        case 'unauthorized':
        case 'invalid_api_key':
            return `API key KaseraPay ditolak. Periksa kaseraPayApiKey / KASERAPAY_API_KEY di settings.js.${suffix}`
        case 'merchant_suspended':
            return `Akun KaseraPay sedang disuspend. Hubungi KaseraPay sebelum menerima pembayaran.${suffix}`
        case 'payment_method_unavailable':
            return `Metode "${provider?.paymentMethod || 'qris'}" belum aktif di akun KaseraPay. Aktifkan QRIS di dashboard KaseraPay.${suffix}`
        case 'amount_too_small':
            return `Nominal di bawah batas minimal QRIS KaseraPay.${fieldText ? ` ${fieldText}` : ''}${suffix}`
        case 'amount_too_large':
            return `Nominal melebihi batas maksimal QRIS KaseraPay.${fieldText ? ` ${fieldText}` : ''}${suffix}`
        case 'unverified_count_cap':
        case 'unverified_amount_cap':
            return `Batas transaksi akun KaseraPay yang belum terverifikasi sudah tercapai. Selesaikan verifikasi akun di dashboard KaseraPay.${suffix}`
        case 'rate_limited':
            return `KaseraPay sedang membatasi permintaan. Coba lagi beberapa detik lagi.${suffix}`
        case 'buyer_contact_required':
        case 'buyer_name_required':
            return `Pembayaran di atas Rp${formatMoney(KASERA_HIGH_VALUE_THRESHOLD)} lewat KaseraPay wajib menyertakan nama dan nomor HP pembeli.${suffix}`
        default:
            if (status === 401) return `API key KaseraPay ditolak (401). Periksa kaseraPayApiKey / KASERAPAY_API_KEY di settings.js.${suffix}`
            return `KaseraPay: ${message || `HTTP ${status}`}${code ? ` [${code}]` : ''}${fieldText ? ` — ${fieldText}` : ''}${suffix}`
    }
}

async function kaseraRequest(method, route, { body, idempotencyKey = '' } = {}) {
    const provider = kaseraPayProviderConfig()
    if (!providerConfigured('kaserapay')) {
        throw Object.assign(new Error('KaseraPay belum dikonfigurasi. Isi KASERAPAY_API_KEY (atau field kaseraPayApiKey di settings.js).'), { definiteFailure: true })
    }

    const extraHeaders = {
        Authorization: `Bearer ${provider.apiKey}`,
        'User-Agent': 'Xeryuu-MD/18.0 KaseraPay-QRIS'
    }
    if (idempotencyKey) extraHeaders['Idempotency-Key'] = String(idempotencyKey).slice(0, 255)

    let response
    try {
        response = await axios({
            method,
            url: `${provider.baseUrl}/${String(route).replace(/^\//, '')}`,
            data: body === undefined ? undefined : JSON.stringify(body),
            headers: headers(extraHeaders),
            timeout: provider.timeoutMs,
            validateStatus: () => true
        })
    } catch (error) {
        // Sengaja tidak menyertakan objek axios (berisi header Authorization) agar API key tidak ikut ter-log.
        const wrapped = new Error(`KaseraPay tidak dapat dihubungi: ${error?.code || error?.message || error}`)
        wrapped.networkError = true
        throw wrapped
    }

    if (response.status >= 200 && response.status < 300) return response.data || {}

    const err = response.data && typeof response.data === 'object' && response.data.error && typeof response.data.error === 'object'
        ? response.data.error
        : {}
    const code = String(err.code || '').trim()
    const fields = err.fields && typeof err.fields === 'object' ? err.fields : null
    const fieldText = fields ? Object.entries(fields).slice(0, 4).map(([k, v]) => `${k}: ${v}`).join('; ') : ''
    const requestId = String(err.request_id || response.headers?.['x-request-id'] || '')
    const error = new Error(kaseraErrorMessage(response.status, code, String(err.message || ''), fieldText, requestId, provider))
    error.status = response.status
    error.code = code
    error.fields = fields
    error.requestId = requestId
    if (response.status === 429) {
        const retryAfter = Number(response.headers?.['retry-after'])
        error.rateLimited = true
        error.retryAfterMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 2000
        kaseraBackoffUntil = Math.max(kaseraBackoffUntil, Date.now() + error.retryAfterMs)
    }
    // 4xx = permintaan ditolak; tidak ada transaksi yang terbuat di KaseraPay.
    if (response.status >= 400 && response.status < 500) error.definiteFailure = true
    throw error
}

async function kaseraCreateWithRetry(body, idempotencyKey) {
    // Idempotency-Key yang sama + body identik = KaseraPay mengembalikan transaksi yang sama,
    // jadi aman diulang saat koneksi putus/timeout tanpa membuat QRIS ganda.
    let lastError = null
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            return await kaseraRequest('POST', kaseraPayProviderConfig().routes.create, { body, idempotencyKey })
        } catch (error) {
            lastError = error
            const retryable = error?.networkError || Number(error?.status || 0) >= 500
            if (!retryable || attempt === 2) throw error
            await sleep(1000 * (attempt + 1))
        }
    }
    throw lastError
}

async function kaseraPaymentMethod(provider) {
    const cacheKey = `${provider.baseUrl}|${provider.apiKey.slice(-6)}|${provider.paymentMethod}`
    if (kaseraMethodCache.methods && kaseraMethodCache.key === cacheKey && Date.now() - kaseraMethodCache.at < 10 * 60000) {
        return kaseraMethodCache.methods.find(item => String(item?.code || '').toLowerCase() === provider.paymentMethod) || null
    }
    try {
        const body = await kaseraRequest('GET', provider.routes.methods)
        const methods = Array.isArray(body?.data) ? body.data : []
        kaseraMethodCache = { at: Date.now(), key: cacheKey, methods }
        return methods.find(item => String(item?.code || '').toLowerCase() === provider.paymentMethod) || null
    } catch (error) {
        if (error?.status === 401) throw error
        console.error('[KASERAPAY METHODS]', error?.message || error)
        return null
    }
}

function kaseraQrString(root) {
    const payment = root && typeof root === 'object' ? root.payment : null
    if (!payment || typeof payment !== 'object') return null
    if (String(payment.type || '').toLowerCase() !== 'qr') return null
    const value = typeof payment.qr_string === 'string' ? payment.qr_string.trim() : ''
    return value || null
}

function kaseraPhoneFromJid(jid) {
    const match = String(jid || '').match(/^(\d{8,15})(?::\d+)?@s\.whatsapp\.net$/)
    return match ? `+${match[1]}` : ''
}

function kaseraCustomer({ jid, pushname, needName = false, needPhone = false }) {
    const customer = {}
    if (needName) customer.name = cleanText(pushname, 120) || 'Customer'
    if (needPhone) {
        const phone = kaseraPhoneFromJid(jid)
        if (phone) customer.phone = phone
    }
    return Object.keys(customer).length ? customer : null
}

function kaseraOrderItems(kind, nominal, items) {
    let list = null
    if (Array.isArray(items) && items.length) {
        list = items.slice(0, 50).map(item => {
            const entry = {
                name: cleanText(item?.name, 120) || 'Produk',
                price: Math.floor(Number(item?.price)),
                quantity: Math.max(1, Math.floor(Number(item?.quantity || 1)))
            }
            const sku = cleanText(item?.sku, 64)
            if (sku) entry.sku = sku
            return entry
        })
        if (list.some(item => !Number.isSafeInteger(item.price) || item.price < 1)) list = null
    } else if (kind === 'DEPOSIT') {
        list = [{ name: 'Deposit Saldo', price: nominal, quantity: 1, sku: 'DEPOSIT' }]
    }
    if (!list) return null
    const total = list.reduce((sum, item) => sum + item.price * item.quantity, 0)
    return total === nominal ? list : null
}

function kaseraDescription(kind, merchantRef, items) {
    const bot = cleanText(global.botname || 'Xeryuu-MD', 60) || 'Xeryuu-MD'
    if (kind === 'DEPOSIT') return cleanText(`Deposit saldo ${bot} - ${merchantRef}`, 255)
    const product = Array.isArray(items) && items[0]?.name ? cleanText(items[0].name, 120) : 'Produk digital'
    return cleanText(`${product} - ${bot} - ${merchantRef}`, 255)
}

function todayWib() {
    return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10)
}

async function createKaseraTransaction({ jid, nominal, kind, merchantRef, pushname, items }) {
    const provider = kaseraPayProviderConfig()
    const method = await kaseraPaymentMethod(provider)
    if (method) {
        const methodMin = Number(method.min_amount)
        const methodMax = Number(method.max_amount)
        if (Number.isFinite(methodMin) && methodMin > 0 && nominal < methodMin) {
            throw Object.assign(new Error(`Nominal minimal QRIS KaseraPay untuk akun ini Rp${formatMoney(methodMin)}.`), { definiteFailure: true })
        }
        if (Number.isFinite(methodMax) && methodMax > 0 && nominal > methodMax) {
            throw Object.assign(new Error(`Nominal maksimal QRIS KaseraPay untuk akun ini Rp${formatMoney(methodMax)}.`), { definiteFailure: true })
        }
    }

    const required = new Set(Array.isArray(method?.required_customer_fields) ? method.required_customer_fields.map(String) : [])
    const highValue = nominal > KASERA_HIGH_VALUE_THRESHOLD
    const body = {
        amount: nominal,
        description: kaseraDescription(kind, merchantRef, items),
        external_id: merchantRef.slice(0, 64),
        merchant_ref: merchantRef.slice(0, 64),
        payment_methods: [provider.paymentMethod],
        expires_in_minutes: provider.expiresInMinutes
    }
    const orderItems = kaseraOrderItems(kind, nominal, items)
    if (orderItems) body.order_items = orderItems

    const customer = kaseraCustomer({
        jid,
        pushname,
        needName: highValue || required.has('customer.name'),
        needPhone: highValue || required.has('customer.phone')
    })
    if (customer) body.customer = customer

    if (highValue) {
        // Aturan KaseraPay di atas Rp1.000.000: wajib nama + kontak pembeli + tanggal pengiriman.
        // Produk bot dikirim otomatis setelah pembayaran, sehingga tanggal pengiriman = hari ini (WIB).
        if (!body.customer?.phone) {
            throw Object.assign(new Error(`Pembayaran di atas Rp${formatMoney(KASERA_HIGH_VALUE_THRESHOLD)} lewat KaseraPay wajib menyertakan nomor HP pembeli. Gunakan akun WhatsApp dengan nomor yang terlihat, atau pilih nominal yang lebih kecil.`), { definiteFailure: true })
        }
        body.delivery_date = todayWib()
        body.delivery_terms_shown = true
    }

    let raw
    try {
        raw = await kaseraCreateWithRetry(body, `xeryuu:${merchantRef}`)
    } catch (error) {
        if (error?.code !== 'customer_required') throw error
        // Akun mewajibkan data pembeli untuk metode ini: kirim ulang sekali dengan data yang tersedia.
        const fallbackCustomer = kaseraCustomer({ jid, pushname, needName: true, needPhone: true })
        if (!fallbackCustomer) throw error
        raw = await kaseraCreateWithRetry({ ...body, customer: fallbackCustomer }, `xeryuu:${merchantRef}:customer`)
    }

    // payment.qr_string bisa belum ada sesaat setelah dibuat; tunggu sebentar (maks 1 baca/detik).
    let latest = raw
    const deadline = Date.now() + provider.qrWaitMs
    while (latest?.id && !kaseraQrString(latest) && String(latest.status || 'pending').toLowerCase() === 'pending' && Date.now() < deadline) {
        await sleep(KASERA_MIN_READ_GAP_MS)
        try {
            latest = await kaseraRequest('GET', provider.routes.status.replace('{id}', encodeURIComponent(latest.id)))
        } catch (error) {
            if (!error?.rateLimited) {
                console.error('[KASERAPAY QR WAIT]', merchantRef, error?.message || error)
                break
            }
        }
    }
    return latest || raw
}

function parseKaseraTransaction(body, defaults = {}) {
    const root = body && typeof body === 'object' ? body : {}
    const provider = kaseraPayProviderConfig()
    const merchantRef = String(defaults.merchantRef || root.merchant_ref || root.external_id || makeRef())
    const gatewayAmount = numeric(root.amount)
    const amount = gatewayAmount != null ? Math.round(gatewayAmount) : Number(defaults.amount || 0)
    const fallbackExpiry = Date.now() + Number(defaults.expiresInMinutes || provider.expiresInMinutes || 10) * 60000
    const instructions = root.instructions && Array.isArray(root.instructions.steps)
        ? { title: cleanText(root.instructions.title, 120), steps: root.instructions.steps.slice(0, 10).map(step => cleanText(step, 300)) }
        : (defaults.instructions || null)
    const paidAt = root.paid_at ? parseExpiry(root.paid_at, null) : null
    const gatewayId = String(root.id || defaults.gatewayId || '')

    return {
        merchantRef,
        gatewayId,
        depositId: gatewayId,
        externalId: String(root.external_id || merchantRef),
        reference: String(root.merchant_ref || merchantRef),
        referenceId: merchantRef,
        jid: defaults.jid || root.jid,
        amount,
        paymentAmount: amount,
        totalPay: amount,
        finalAmount: amount,
        fee: numeric(root.fee),
        net: numeric(root.net),
        method: 'QRIS',
        paymentName: 'QRIS',
        qrString: kaseraQrString(root) || defaults.qrString || null,
        qrImage: defaults.qrImage || null,
        checkoutUrl: typeof root.checkout_url === 'string' && root.checkout_url ? root.checkout_url : (defaults.checkoutUrl || null),
        status: normalizeStatus(root.status || defaults.status || 'pending'),
        providerStatus: String(root.status || defaults.providerStatus || ''),
        livemode: typeof root.livemode === 'boolean' ? root.livemode : (defaults.livemode ?? null),
        instructions,
        providerPaidAt: paidAt || defaults.providerPaidAt || null,
        credited: Boolean(defaults.credited),
        kind: String(defaults.kind || 'DEPOSIT').toUpperCase(),
        orderRef: String(defaults.orderRef || merchantRef),
        createdAt: defaults.createdAt || Date.now(),
        expiredAt: parseExpiry(root.expires_at, defaults.expiredAt || fallbackExpiry),
        gatewayData: body
    }
}

async function checkKasera(tx) {
    const provider = kaseraPayProviderConfig()
    const gap = Date.now() - Number(tx.lastProviderCheckAt || 0)
    if (gap < KASERA_MIN_READ_GAP_MS) await sleep(KASERA_MIN_READ_GAP_MS - gap)

    let raw
    try {
        raw = await kaseraRequest('GET', provider.routes.status.replace('{id}', encodeURIComponent(tx.gatewayId)))
    } catch (error) {
        // Rate limit: kembalikan data lokal terakhir; poller akan mencoba lagi.
        if (error?.rateLimited) return get(tx.merchantRef) || tx
        if (Number(error?.status) === 404) {
            tx.providerNotFoundCount = Number(tx.providerNotFoundCount || 0) + 1
            tx.providerLastError = String(error.message || error).slice(0, 300)
            tx.lastProviderCheckAt = Date.now()
            if (tx.providerNotFoundCount >= 20) tx.providerPollStoppedAt = Date.now()
            save(tx)
        }
        throw error
    }

    const parsed = parseKaseraTransaction(raw, { ...tx, merchantRef: tx.merchantRef })
    Object.assign(tx, {
        provider: 'kaserapay',
        providerName: provider.name,
        referenceId: tx.referenceId || tx.merchantRef,
        wallet: '',
        walletName: 'Saldo Biasa',
        qrString: tx.qrString || parsed.qrString,
        checkoutUrl: tx.checkoutUrl || parsed.checkoutUrl,
        expiredAt: parsed.expiredAt || tx.expiredAt,
        fee: parsed.fee ?? tx.fee ?? null,
        net: parsed.net ?? tx.net ?? null,
        livemode: parsed.livemode ?? tx.livemode ?? null,
        instructions: parsed.instructions || tx.instructions || null,
        providerPaidAt: parsed.providerPaidAt || tx.providerPaidAt || null,
        providerStatus: parsed.providerStatus,
        providerNotFoundCount: 0,
        lastProviderCheckAt: Date.now(),
        status: parsed.status
    })
    if (['EXPIRED', 'FAILED', 'CANCELED'].includes(parsed.status)) {
        // Status final dari KaseraPay: invoice tidak bisa dibayar lagi, berhenti polling.
        tx.providerFinal = true
        tx.providerFinalAt = tx.providerFinalAt || Date.now()
    }

    save(tx)
    await processStatus(tx, tx.status, raw)
    return get(tx.merchantRef) || tx
}

function findPending(jid, provider = '') {
    const expectedProvider = normalizeProviderKey(provider)

    return Object.values(ensureDb())
        .filter(tx => {
            if (!tx || tx.jid !== jid || tx.credited || !tx.gatewayId) return false

            // Invoice ShopeePay dan KaseraPay sama-sama dikenali, apa pun gateway yang aktif sekarang.
            const txProvider = txProviderKey(tx)
            if (expectedProvider && txProvider !== expectedProvider) return false
            if (!PROVIDER_KEYS.includes(txProvider)) return false

            return tx.kind === 'DEPOSIT' &&
                ['UNPAID', 'PENDING', 'PROCESSING', 'WAITING', 'CREATED'].includes(String(tx.status || '').toUpperCase()) &&
                (!tx.expiredAt || Number(tx.expiredAt) > Date.now())
        })
        .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
}

function findLatestPending(jid, provider = '') {
    return findPending(jid, provider)[0] || null
}

function findByOrderRef(orderRef) {
    const target = String(orderRef || '').toUpperCase()
    if (!target) return null
    return Object.values(ensureDb()).find(tx => String(tx?.orderRef || '').toUpperCase() === target) || null
}

function createPayment({
    jid,
    amount,
    pushname = 'Customer',
    kind = 'DEPOSIT',
    orderRef = '',
    items = null
}) {
    const normalizedKind = String(kind || 'DEPOSIT').toUpperCase()

    if (!['DEPOSIT', 'STORE'].includes(normalizedKind)) {
        const error = new Error(`${providerName()} tersedia untuk deposit saldo dan checkout Store (Panel/Jadibot/Sewa Bot). Pembelian Nokos dan Top Up harus memakai metode pembayaran yang didukung providernya.`)
        error.definiteFailure = true
        error.providerPaymentUnavailable = true
        throw error
    }
    const key = String(`${jid}:${normalizedKind}:${amount}:${orderRef || ''}`)
    if (createInFlight.has(key)) return createInFlight.get(key)

    const promise = (async () => {
        const gateway = activeProviderKey()
        const provider = providerConfigFor(gateway)
        const nominal = Math.floor(Number(amount))
        const requestedRef = String(orderRef || '').toUpperCase()
        if (requestedRef) {
            const existing = get(requestedRef) || findByOrderRef(requestedRef)
            if (existing) {
                if (String(existing.jid) !== String(jid) || String(existing.kind).toUpperCase() !== String(kind).toUpperCase() || Number(existing.amount) !== nominal) {
                    throw new Error('Referensi checkout sudah dipakai transaksi lain; buat checkout baru.')
                }
                return existing
            }
        }

        if (!Number.isSafeInteger(nominal) || nominal < minAmount() || nominal > maxAmount()) {
            throw Object.assign(new Error(`Nominal pembayaran harus Rp${formatMoney(minAmount())} - Rp${formatMoney(maxAmount())}.`), { definiteFailure: true })
        }

        if (!ready()) {
            throw Object.assign(new Error('Gateway QRIS belum siap. Isi kredensial ShopeePay (shopeePay*) atau KaseraPay (kaseraPayApiKey) di settings.js, lalu restart bot.'), { definiteFailure: true })
        }

        if (normalizedKind === 'DEPOSIT') {
            const pending = findLatestPending(jid)
            if (pending) {
                const error = new Error(`Masih ada deposit unpaid: ${pending.merchantRef}. Batalkan deposit tersebut sebelum membuat yang baru.`)
                error.code = 'PENDING_DEPOSIT'
                error.pendingRef = pending.merchantRef
                throw error
            }
        }

        const merchantRef = String(orderRef || makeRef())
        let tx
        let raw

        if (gateway === 'kaserapay') {
            raw = await createKaseraTransaction({ jid, nominal, kind: normalizedKind, merchantRef, pushname, items })
            tx = parseKaseraTransaction(raw, {
                jid,
                amount: nominal,
                kind,
                orderRef: orderRef || merchantRef,
                merchantRef,
                createdAt: Date.now(),
                expiresInMinutes: provider.expiresInMinutes
            })
            tx.lastProviderCheckAt = Date.now()
            if (!tx.gatewayId) throw new Error('KaseraPay tidak mengembalikan id transaksi (payreq_...).')
            if (!tx.qrString && !tx.checkoutUrl) throw new Error('KaseraPay tidak mengembalikan QRIS maupun link pembayaran.')
            if (tx.amount !== nominal) {
                throw new Error(`Nominal QRIS KaseraPay tidak sama. Diminta Rp${formatMoney(nominal)}, diterima Rp${formatMoney(tx.amount)}.`)
            }
            if (tx.livemode === false) {
                console.warn(`[KASERAPAY] Invoice ${merchantRef} dibuat dengan API key TEST (kp_test_): tidak ada uang sungguhan yang berpindah.`)
            }
        } else {
            const referenceId = merchantRef.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || makeRef()
            raw = await request(provider.routes.create, {
                reference_id: referenceId,
                amount: nominal * provider.amountMultiplier,
                currency: 'IDR',
                validity_period: Math.max(60, Math.floor(provider.expiresInMinutes * 60)),
                point_of_initiation: 'app'
            })

            tx = parseDeposit(raw, {
                jid,
                amount: nominal,
                kind,
                orderRef: orderRef || merchantRef,
                merchantRef,
                pushname,
                createdAt: Date.now(),
                expiresInMinutes: provider.expiresInMinutes,
                gatewayId: referenceId
            })

            tx.referenceId = referenceId
            if (!tx.gatewayId) throw new Error('ShopeePay tidak mengembalikan transaction_sn/reference_id.')
            if (!tx.qrString && !tx.qrImage && !tx.checkoutUrl) throw new Error('ShopeePay tidak mengembalikan QRIS.')
            if (tx.amount !== nominal) {
                throw new Error(`Nominal QRIS ShopeePay tidak sama. Diminta Rp${formatMoney(nominal)}, diterima Rp${formatMoney(tx.amount)}.`)
            }
        }

        tx.pushname = String(pushname || 'Customer')
        tx.items = Array.isArray(items) ? items : null
        tx.provider = gateway
        tx.providerName = provider.name
        tx.wallet = ''
        tx.walletName = 'Saldo Biasa'
        tx.status = normalizeStatus(tx.status)
        save(tx)

        if (tx.status === 'PAID') {

            try {
                await processStatus(tx, 'PAID', raw)
            } catch (error) {
                console.error('[PAYMENT IMMEDIATE FULFILLMENT]', tx.merchantRef, error?.stack || error)
            }
        }
        return get(tx.merchantRef) || tx
    })().finally(() => createInFlight.delete(key))

    createInFlight.set(key, promise)
    return promise
}

async function create(args) {
    return createPayment({ ...args, kind: 'DEPOSIT' })
}

function isImageBuffer(value) {
    if (!Buffer.isBuffer(value) || value.length < 12) return false

    return (
        value.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])) ||
        (value[0] === 0xFF && value[1] === 0xD8 && value[2] === 0xFF) ||
        (value.toString('ascii', 0, 4) === 'RIFF' && value.toString('ascii', 8, 12) === 'WEBP') ||
        value.toString('ascii', 0, 4) === 'GIF8'
    )
}

function decodeImageValue(value) {
    if (typeof value !== 'string') return null
    const text = value.trim()
    if (!text) return null

    const dataUrl = text.match(/^data:image\/[a-z0-9.+-]+;base64,([\s\S]+)$/i)
    if (dataUrl) {
        const buffer = Buffer.from(dataUrl[1].replace(/\s+/g, ''), 'base64')
        return isImageBuffer(buffer) ? buffer : null
    }

    if (text.length > 100 && /^[A-Za-z0-9+/=\r\n]+$/.test(text)) {
        const buffer = Buffer.from(text.replace(/\s+/g, ''), 'base64')
        if (isImageBuffer(buffer)) return buffer
    }
    return null
}

async function fetchQrImage(value) {
    if (typeof value !== 'string' || !/^https?:\/\//i.test(value.trim())) return null
    const url = value.trim()
    const response = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: Math.max(5000, Number(providerConfig().timeoutMs || 20000)),
        maxRedirects: 5,
        headers: {
            Accept: 'image/png,image/jpeg,image/webp,image/gif,application/octet-stream;q=0.8,*/*;q=0.5',
            'User-Agent': 'Xeryuu-MD/18.0 QRIS renderer'
        },
        validateStatus: status => status >= 200 && status < 300
    })
    const buffer = Buffer.from(response.data || [])
    if (!isImageBuffer(buffer)) {
        throw new Error('URL QRIS tidak mengembalikan file gambar yang valid (respons bukan PNG/JPEG/WEBP/GIF).')
    }
    return buffer
}

async function qrBuffer(tx) {
    if (!tx || typeof tx !== 'object') return null

    // KaseraPay kadang menerbitkan payment.qr_string beberapa detik setelah invoice dibuat.
    if (txProviderKey(tx) === 'kaserapay' && !tx.qrString && tx.gatewayId && tx.merchantRef &&
        ['UNPAID', 'PENDING', 'CREATED', 'WAITING', 'PROCESSING'].includes(String(tx.status || '').toUpperCase())) {
        try {
            const fresh = await check(tx.merchantRef)
            if (fresh?.qrString) tx = fresh
        } catch (error) {
            console.error('[KASERAPAY QR REFRESH]', tx.merchantRef, error?.message || error)
        }
    }

    const rawPayload = tx.qrString ?? tx.qrContent ?? tx.qrisData ?? tx.qris_data ?? tx.qr_content ?? null
    if (typeof rawPayload === 'string' && rawPayload.trim()) {
        const payload = rawPayload.trim()

        const imageFromPayload = decodeImageValue(payload)
        if (imageFromPayload) return imageFromPayload
        if (/^https?:\/\//i.test(payload)) {
            try {
                const fetched = await fetchQrImage(payload)
                if (fetched) return fetched
            } catch (error) {

                tx.qrImageFetchError = String(error?.message || error)
            }
        } else if (!/^data:image\//i.test(payload)) {
            return QRCode.toBuffer(payload, {
                type: 'png',
                width: 900,
                margin: 3,
                errorCorrectionLevel: 'M'
            })
        }
    }

    const imageValue = tx.qrImage ?? tx.qrUrl ?? tx.qrisImage ?? tx.qris_image ?? null
    if (Buffer.isBuffer(imageValue) && isImageBuffer(imageValue)) return imageValue
    if (typeof imageValue === 'string' && imageValue.trim()) {
        const embeddedImage = decodeImageValue(imageValue)
        if (embeddedImage) return embeddedImage
        if (/^https?:\/\//i.test(imageValue.trim())) {
            return fetchQrImage(imageValue)
        }
    }

    return null
}

async function check(ref) {
    const key = String(ref || '').toUpperCase()
    if (checkInFlight.has(key)) return checkInFlight.get(key)

    const tx = get(key)
    if (!tx) throw new Error('Invoice pembayaran tidak ditemukan.')

    const txProvider = txProviderKey(tx)
    if (!PROVIDER_KEYS.includes(txProvider)) {
        throw new Error('Invoice ini dibuat oleh gateway lama dan tidak lagi dikelola oleh bot.')
    }
    if (!providerConfigured(txProvider)) {
        throw new Error(`Invoice ${tx.merchantRef} dibuat lewat ${providerNameFor(txProvider)}, tetapi konfigurasi ${providerNameFor(txProvider)} sekarang kosong/tidak lengkap. Isi kembali kredensialnya di settings.js untuk mengecek status invoice ini.`)
    }

    if (txProvider === 'kaserapay') {
        const kaseraPromise = checkKasera(tx).finally(() => checkInFlight.delete(key))
        checkInFlight.set(key, kaseraPromise)
        return kaseraPromise
    }

    const provider = shopeePayProviderConfig()

    const promise = (async () => {
        const raw = await request(provider.routes.status, {
            reference_id: tx.referenceId || tx.merchantRef,
            transaction_type: 13,
            amount: Math.round(Number(tx.amount || 0) * provider.amountMultiplier)
        })

        const parsed = parseDeposit(raw, {
            ...tx,
            jid: tx.jid,
            amount: tx.amount,
            merchantRef: tx.merchantRef,
            orderRef: tx.orderRef,
            createdAt: tx.createdAt,
            credited: tx.credited,
            expiredAt: tx.expiredAt,
            expiresInMinutes: provider.expiresInMinutes,
            statusContext: 'check'
        })

        Object.assign(tx, parsed, {
            merchantRef: tx.merchantRef,
            gatewayId: tx.gatewayId,
            depositId: tx.depositId || tx.gatewayId,
            amount: tx.amount,
            paymentAmount: parsed.paymentAmount || tx.paymentAmount,
            totalPay: parsed.totalPay || tx.totalPay,
            jid: tx.jid,
            kind: tx.kind,
            orderRef: tx.orderRef,
            createdAt: tx.createdAt,
            credited: tx.credited,
            provider: 'shopeepay',
            providerName: provider.name,
            referenceId: tx.referenceId || tx.merchantRef,
            wallet: '',
            walletName: 'Saldo Biasa',
            qrString: tx.qrString || parsed.qrString,
            qrImage: tx.qrImage || parsed.qrImage,
            checkoutUrl: tx.checkoutUrl || parsed.checkoutUrl,
            expiredAt: parsed.expiredAt || tx.expiredAt,
            status: normalizeStatus(parsed.status)
        })

        save(tx)
        await processStatus(tx, tx.status, raw)
        return get(tx.merchantRef) || tx
    })().finally(() => checkInFlight.delete(key))

    checkInFlight.set(key, promise)
    return promise
}

async function processStatus(tx, status, raw = {}) {
    if (!tx) return tx
    const normalized = normalizeStatus(status)
    tx.updatedAt = Date.now()
    tx.gatewayData = raw

    if (['PAID', 'SUCCESS', 'SETTLED'].includes(normalized)) {
        const kind = String(tx.kind || 'DEPOSIT').toUpperCase()
        if (tx.cancelledLocally && kind === 'DEPOSIT') {

            const amount = Math.floor(Number(tx.amount || 0))
            if (!tx.credited) {
                const credit = economy.applyMoneyTransaction(
                    tx.jid,
                    amount,
                    `deposit-credit:${tx.merchantRef}`,
                    'Deposit QRIS terlambat terkonfirmasi setelah pembatalan lokal'
                )
                tx.credited = true
                tx.creditedAmount = amount
                tx.balanceAfter = Number(credit?.balance ?? economy.getBalance(tx.jid))
                tx.depositCreditTransactionKey = `deposit-credit:${tx.merchantRef}`
                tx.wallet = ''
                tx.walletName = 'Saldo Biasa'
            }
            tx.status = 'PAID'
            tx.paidAt = tx.paidAt || Date.now()
            tx.latePaidAt = tx.latePaidAt || Date.now()
            tx.latePaidAfterCancel = true
            save(tx)
            if (!tx.latePaidNoticeSent && sender) {
                tx.latePaidNoticeSent = true
                save(tx)
                await sender(tx.jid,
                    `⚠️ *PEMBAYARAN TERDETEKSI SETELAH PEMBATALAN*\n\n` +
                    `Invoice: *${tx.merchantRef}*\n` +
                    `Nominal terkonfirmasi: *Rp${formatMoney(amount)}*\n` +
                    `Karena QR sempat dibayar setelah dibatalkan di bot, nominal telah ditambahkan ke Saldo Biasa agar dana tidak hilang.\n` +
                    `Saldo sekarang: *Rp${formatMoney(tx.balanceAfter)}*\n` +
                    `Simpan referensi invoice ini jika perlu bantuan.`
                ).catch(() => {})
            }
            return tx
        }

        tx.status = 'PAID'
        tx.paidAt = tx.paidAt || Date.now()
        if (kind === 'DEPOSIT') {
            if (!tx.credited) {
                const credit = economy.applyMoneyTransaction(tx.jid, Math.floor(Number(tx.amount || 0)), `deposit-credit:${tx.merchantRef}`, 'Deposit QRIS')
                tx.credited = true
                tx.creditedAmount = Number(tx.amount || 0)
                tx.balanceAfter = credit.balance
                tx.wallet = ''
                tx.walletName = 'Saldo Biasa'
                tx.depositCreditTransactionKey = `deposit-credit:${tx.merchantRef}`
                save(tx)
            } else {
                save(tx)
            }
            if (!tx.depositNoticeSent && sender) {
                tx.depositNoticeSent = true
                save(tx)
                await sender(tx.jid,
                    `> ✅ *DEPOSIT BERHASIL*\n> \n` +
                    `> 🧾 Invoice: *${tx.merchantRef}*\n` +
                    `> 🏦 Gateway: *${tx.providerName || providerNameFor(txProviderKey(tx))}*\n` +
                    `> 💰 Deposit: *Rp${formatMoney(tx.amount)}*\n` +
                    `> 💳 Saldo Biasa: *Rp${formatMoney(tx.balanceAfter ?? economy.getBalance(tx.jid))}*`
                ).catch(() => {})
            }
            return tx
        }

        save(tx)
        if (!paidHandler || tx.handlerProcessedAt || tx.fulfillmentPaused) return tx
        const key = String(tx.merchantRef || '').toUpperCase()
        if (paidHandlerInFlight.has(key)) return paidHandlerInFlight.get(key)
        const handlerPromise = (async () => {
            tx.handlerAttempts = Number(tx.handlerAttempts || 0) + 1
            tx.handlerLastStartedAt = Date.now()
            save(tx)
            try {
                const result = await paidHandler(tx)
                if (result?.reviewRequired || result?.paused || String(result?.intent?.status || '').toUpperCase() === 'REVIEW_REQUIRED') {
                    tx.fulfillmentPaused = true
                    tx.fulfillmentError = result?.message || result?.intent?.reviewReason || 'Memerlukan pemeriksaan manual.'
                } else {
                    tx.handlerProcessedAt = Date.now()
                    tx.fulfillmentPaused = false
                    tx.fulfillmentError = ''
                }
                save(tx)
                return result || tx
            } catch (error) {
                tx.fulfillmentError = String(error?.message || error)
                tx.fulfillmentPaused = Boolean(error?.fulfillmentPaused)
                tx.handlerLastErrorAt = Date.now()
                save(tx)
                console.error('[PAYMENT FULFILLMENT]', tx.merchantRef, error?.stack || error)
                throw error
            }
        })().finally(() => paidHandlerInFlight.delete(key))
        paidHandlerInFlight.set(key, handlerPromise)
        return handlerPromise
    }

    tx.status = tx.cancelledLocally ? 'CANCELED' : normalized
    save(tx)
    return tx
}

async function cancel(ref, requesterJid = '') {
    let tx = get(ref)
    if (!tx) throw new Error('Invoice pembayaran tidak ditemukan.')
    if (requesterJid && tx.jid !== requesterJid) throw new Error('Invoice ini bukan milik kamu.')

    const stateAtStart = String(tx.status || '').toUpperCase()
    if (!['PAID', 'SUCCESS', 'SETTLED'].includes(stateAtStart) && !tx.credited && tx.gatewayId) {
        try { await check(tx.merchantRef) }
        catch (error) { console.error('[DEPOSIT CANCEL STATUS CHECK]', tx.merchantRef, error?.message || error) }
        tx = get(tx.merchantRef) || tx
    }

    const state = String(tx.status || '').toUpperCase()
    if (tx.credited || ['PAID', 'SUCCESS', 'SETTLED'].includes(state)) {
        throw new Error('Transaksi sudah dibayar dan tidak bisa dibatalkan.')
    }
    if (['EXPIRED', 'FAILED', 'REFUNDED'].includes(state)) {
        throw new Error(`Transaksi sudah berstatus ${state}.`)
    }
    if (state === 'CANCELED') return tx

    const txProvider = txProviderKey(tx)
    const provider = providerConfigFor(txProvider)

    // KaseraPay tidak punya endpoint pembatalan: invoice dibatalkan lokal, QR otomatis kedaluwarsa
    // sesuai expires_at. Bila tetap dibayar sebelum kedaluwarsa, poller mendeteksinya (deposit masuk saldo).
    if (txProvider === 'shopeepay' && provider.routes.cancel) {
        try {
            const raw = await request(provider.routes.cancel, {
                reference_id: tx.referenceId || tx.merchantRef
            })

            const parsed = parseDeposit(raw, {
                ...tx,
                merchantRef: tx.merchantRef,
                amount: tx.amount
            })

            const providerState = normalizeStatus(parsed.status)
            if (['PAID', 'SUCCESS', 'SETTLED'].includes(providerState)) {
                throw Object.assign(new Error('ShopeePay melaporkan invoice sudah dibayar.'), { alreadyPaid: true })
            }

            tx.gatewayData = raw
            tx.providerStatus = parsed.status
        } catch (e) {

            if (e?.alreadyPaid) throw e
            console.error('[DEPOSIT CANCEL PROVIDER]', tx.merchantRef, e?.message || e)
        }
    }

    tx.status = 'CANCELED'
    tx.cancelledAt = Date.now()
    tx.cancelledLocally = true
    save(tx)
    return tx
}

function startPoller() {
    if (poller) return poller

    const intervals = PROVIDER_KEYS.map(key => Number(providerConfigFor(key).pollIntervalMs || 5000)).filter(n => Number.isFinite(n) && n > 0)
    const interval = Math.max(3000, Math.min(...(intervals.length ? intervals : [5000])))

    if (!gatewayLogPrinted) {
        gatewayLogPrinted = true
        const configured = configuredProviderKeys()
        if (configured.length) {
            const active = activeProviderKey()
            console.log(`[QRIS] Gateway aktif: ${providerNameFor(active)} (terkonfigurasi: ${configured.map(providerNameFor).join(', ')}).`)
            if (configured.includes('kaserapay') && kaseraPayProviderConfig().testMode) {
                console.warn('[QRIS] KaseraPay memakai API key TEST (kp_test_): QRIS hanya untuk uji coba, tidak ada uang sungguhan.')
            }
        } else {
            console.warn('[QRIS] Belum ada gateway QRIS yang dikonfigurasi (ShopeePay / KaseraPay). Deposit & checkout Store QRIS nonaktif.')
        }
    }

    poller = setInterval(async () => {
        if (pollerRunning) return
        pollerRunning = true
        try {
            for (const tx of Object.values(ensureDb())) {
                if (!tx || !tx.gatewayId) continue
                const txProvider = txProviderKey(tx)
                if (!PROVIDER_KEYS.includes(txProvider)) continue
                // Gateway invoice ini sudah tidak dikonfigurasi: jangan spam error tiap putaran.
                if (!providerConfigured(txProvider)) continue
                const kind = String(tx.kind || 'DEPOSIT').toUpperCase()
                const state = String(tx.status || '').toUpperCase()
                if (kind === 'DEPOSIT' && tx.credited) continue
                if (kind !== 'DEPOSIT' && (tx.handlerProcessedAt || tx.fulfillmentPaused)) continue
                if (['FAILED', 'REFUNDED'].includes(state)) continue
                if (state === 'CANCELED' && !tx.cancelledLocally) continue
                if (txProvider === 'kaserapay') {
                    if (tx.providerFinal || tx.providerPollStoppedAt) continue
                    if (Date.now() < kaseraBackoffUntil) continue
                    if (Date.now() - Number(tx.lastProviderCheckAt || 0) < kaseraPayProviderConfig().pollIntervalMs - 250) continue
                    // Pengaman: invoice yang sudah lewat jauh dari masa berlaku tidak dipolling selamanya.
                    if (tx.expiredAt && Number(tx.expiredAt) + 6 * 3600000 < Date.now()) continue
                }

                try {

                    const latest = await check(tx.merchantRef)
                    if (latest && ['UNPAID', 'PENDING', 'PROCESSING', 'CREATED', 'WAITING'].includes(String(latest.status || '').toUpperCase()) && latest.expiredAt && Number(latest.expiredAt) <= Date.now()) {
                        latest.status = 'EXPIRED'
                        latest.expiredLocallyAt = Date.now()
                        save(latest)
                    }
                } catch (error) {
                    console.error('[DEPOSIT POLL]', error?.message || error)
                }
            }
        } catch (error) {
            console.error('[DEPOSIT POLLER]', error?.message || error)
        } finally {
            pollerRunning = false
        }
    }, interval)

    return poller
}

function setSender(fn) {
    sender = fn
}

function setPaidHandler(fn) {
    paidHandler = fn
}

export default {
    ready,
    formatMoney,
    minAmount,
    maxAmount,
    providerName,
    providerNameFor,
    providerConfig,
    providerKey,
    providerKeys,
    configuredProviderKeys,
    isProviderConfigured: providerConfigured,
    supportsAutomaticDeposit,
    parseDeposit,
    findLatestPending,
    findPending,
    findByOrderRef,
    create,
    createPayment,
    qrBuffer,
    check,
    get,
    cancel,
    updateMessageReferences,
    processStatus,
    startPoller,
    setSender,
    setPaidHandler
}
