import { fileURLToPath as urlFileURLToPath } from 'node:url';
import durableJson from './durableJson.js'
const { readJsonRecover, writeJsonDurable } = durableJson
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import * as axiosModule from "axios";
import * as economyModule from "./economy.js";
import * as globalDatabaseModule from "./globalDatabase.js";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

"use strict"

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const axios = (axiosModule.default ?? axiosModule)
const economy = economyModule.default
const { migrateLegacyCwdDatabaseFile } = globalDatabaseModule.default
migrateLegacyCwdDatabaseFile("nokos-orders.json")

const DB_FILE = path.join(__dirname, "database", "nokos-orders.json")
const cache = new Map()
const inFlight = new Map()
const statusInFlight = new Map()
const orderInFlight = new Map()
let requestChain = Promise.resolve()
let lastRequestAt = 0
let authBlockedUntil = 0
let lastAuthFailureMessage = ""
let lastAuthFailureStatus = 0

let rateLimitUntil = 0

function config() { return global.nokosConfig || {} }

function getRoutes() {
    const r = config().routes || {}
    return {
        balance: r.balance || "/balance",
        servers: r.servers || "/servers",
        apps: r.apps || "/apps",
        countries: r.countries || "/countries",
        prices: r.prices || "/prices",
        orders: r.orders || "/orders"
    }
}

function baseUrl() {
    const value = String(config().baseUrl || "https://telekos.id/v1").trim()
    return value.replace(/\/$/, "")
}

function getApiKey() {
    const value = String(config().apiKey || "").trim()
    return value && !["-", "null", "undefined"].includes(value) ? value : ""
}

function ready() {
    return Boolean(config().enabled !== false && getApiKey())
}

function maskedApiKey() {
    const key = getApiKey()
    return key.length >= 8
        ? `${key.slice(0, 4)}${"*".repeat(Math.max(0, key.length - 8))}${key.slice(-4)}`
        : key ? "****" : "(kosong)"
}

function headers(extra = {}) {
    const key = getApiKey()
    return {
        ...(key ? { "Authorization": `Bearer ${key}` } : {}),
        "Accept": "application/json",
        ...extra
    }
}

function money(n) { return Number(n || 0).toLocaleString("id-ID") }

function sellPrice(providerCost) {
    const cost = Math.max(0, Number(providerCost || 0))
    const cfg = config()
    const fixed = Number(cfg.markup || 0)
    const percent = Number(cfg.markupPercent || 0)
    const raw = cost + fixed + (cost * Math.max(0, percent) / 100)
    return Math.max(cost, Math.ceil(raw))
}

function refundOnce(ref, reason = "refund") {
    const db = loadDb()
    const key = String(ref || "").toUpperCase()
    const order = db[key]
    if (!order) return null
    if (order.refunded) return { order, refundedNow: false, alreadyRefunded: true }
    let walletResult = null
    const amount = Math.floor(Number(order.sellingPrice || 0))
    if (order.charged && amount > 0) {
        walletResult = economy.applyMoneyTransaction(order.jid, amount, `nokos-refund:${key}`, `NOKOS refund: ${reason}`)
    }
    const latest = { ...order, refunded: true, refundReason: reason, refundedAt: Date.now(), refundTransactionKey: order.charged && amount > 0 ? `nokos-refund:${key}` : null, updatedAt: Date.now() }
    db[key] = latest
    saveDb(db)
    return { order: latest, refundedNow: Boolean(walletResult?.applied), alreadyCredited: Boolean(walletResult?.duplicate) }
}

function makeRef() {
    return `NOK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
}

function ensureDb() {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true })
    if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, "{}")
}

function loadDb() {
    ensureDb()
    return readJsonRecover(DB_FILE, { fallback: {} }).data
}

function saveDb(data) {
    ensureDb()
    writeJsonDurable(DB_FILE, data)
}

function unwrap(body) {
    if (body == null) return body
    if (Array.isArray(body)) return body
    if (typeof body !== "object") return body
    if (body.data !== undefined && body.data !== null) return body.data
    if (body.result !== undefined && body.result !== null) return body.result
    if (body.response !== undefined && body.response !== null) return body.response
    return body
}

function firstDefined(obj, keys, fallback = undefined) {
    for (const key of keys) {
        const value = key.split(".").reduce((acc, part) => acc == null ? undefined : acc[part], obj)
        if (value !== undefined && value !== null && value !== "") return value
    }
    return fallback
}

function numeric(value) {
    if (typeof value === "string") {
        const cleaned = value.replace(/rp\.?/ig, "").replace(/[^0-9,.-]/g, "").trim()
        if (cleaned.includes(",") && cleaned.includes(".")) {
            value = cleaned.replace(/\./g, "").replace(/,/g, ".")
        } else if (/^\d{1,3}(?:\.\d{3})+$/.test(cleaned)) {
            value = cleaned.replace(/\./g, "")
        } else if (cleaned.includes(",")) {
            value = cleaned.replace(/,/g, ".")
        } else {
            value = cleaned
        }
    }
    const n = Number(value)
    return Number.isFinite(n) ? n : null
}

function normalizeList(value) {
    if (Array.isArray(value)) return value
    if (!value || typeof value !== "object") return []
    for (const key of ["items", "list", "rows", "countries", "services", "data", "results"]) {
        if (Array.isArray(value[key])) return value[key]
    }
    return Object.entries(value).map(([key, item]) => {
        if (item && typeof item === "object" && !Array.isArray(item)) return { _key: key, ...item }
        return { _key: key, value: item }
    })
}

const COUNTRY_ISO_ALIASES = {
    afghanistan: 'AF', albania: 'AL', algeria: 'DZ', andorra: 'AD', angola: 'AO',
    antiguaandbarbuda: 'AG', argentina: 'AR', armenia: 'AM', australia: 'AU', austria: 'AT',
    azerbaijan: 'AZ', bahamas: 'BS', bahrain: 'BH', bangladesh: 'BD', barbados: 'BB',
    belarus: 'BY', belgium: 'BE', belize: 'BZ', benin: 'BJ', bhutan: 'BT', bolivia: 'BO',
    bosniaandherzegovina: 'BA', bosniaherzegovina: 'BA', botswana: 'BW', brazil: 'BR',
    brunei: 'BN', bulgaria: 'BG', burkinafaso: 'BF', burundi: 'BI', cambodia: 'KH',
    cameroon: 'CM', canada: 'CA', capeverde: 'CV', centralafricanrepublic: 'CF', chad: 'TD',
    chile: 'CL', china: 'CN', cina: 'CN', tiongkok: 'CN', colombia: 'CO', comoros: 'KM', costarica: 'CR', croatia: 'HR',
    cuba: 'CU', cyprus: 'CY', czechrepublic: 'CZ', czechia: 'CZ', denmark: 'DK', djibouti: 'DJ',
    dominica: 'DM', dominicanrepublic: 'DO', ecuador: 'EC', egypt: 'EG', elsalvador: 'SV',
    equatorialguinea: 'GQ', eritrea: 'ER', estonia: 'EE', ethiopia: 'ET', fiji: 'FJ', finland: 'FI',
    france: 'FR', gabon: 'GA', gambia: 'GM', georgia: 'GE', germany: 'DE', ghana: 'GH', greece: 'GR',
    grenada: 'GD', guatemala: 'GT', guinea: 'GN', guineabissau: 'GW', guyana: 'GY', haiti: 'HT',
    honduras: 'HN', hongkong: 'HK', hungary: 'HU', iceland: 'IS', india: 'IN', indonesia: 'ID',
    iran: 'IR', iraq: 'IQ', ireland: 'IE', israel: 'IL', italy: 'IT', jamaica: 'JM', japan: 'JP',
    jordan: 'JO', kazakhstan: 'KZ', kenya: 'KE', kiribati: 'KI', kuwait: 'KW', kyrgyzstan: 'KG',
    laos: 'LA', latvia: 'LV', lebanon: 'LB', lesotho: 'LS', liberia: 'LR', libya: 'LY',
    liechtenstein: 'LI', lithuania: 'LT', luxembourg: 'LU', macau: 'MO', madagascar: 'MG', malawi: 'MW',
    malaysia: 'MY', maldives: 'MV', mali: 'ML', malta: 'MT', mauritania: 'MR', mauritius: 'MU',
    mexico: 'MX', moldova: 'MD', monaco: 'MC', mongolia: 'MN', montenegro: 'ME', morocco: 'MA',
    mozambique: 'MZ', myanmar: 'MM', namibia: 'NA', nepal: 'NP', netherlands: 'NL', newzealand: 'NZ',
    nicaragua: 'NI', niger: 'NE', nigeria: 'NG', northkorea: 'KP', northmacedonia: 'MK', norway: 'NO',
    oman: 'OM', pakistan: 'PK', panama: 'PA', papuanewguinea: 'PG', paraguay: 'PY', peru: 'PE',
    philippines: 'PH', poland: 'PL', portugal: 'PT', puertorico: 'PR', puertorico: 'PR', qatar: 'QA',
    romania: 'RO', russia: 'RU', rwanda: 'RW', samoa: 'WS', sanmarino: 'SM', saudiarabia: 'SA',
    senegal: 'SN', serbia: 'RS', seychelles: 'SC', sierraleone: 'SL', singapore: 'SG', slovakia: 'SK',
    slovenia: 'SI', somalia: 'SO', southafrica: 'ZA', southkorea: 'KR', southsudan: 'SS', spain: 'ES',
    srilanka: 'LK', sudan: 'SD', suriname: 'SR', swaziland: 'SZ', eswatini: 'SZ', sweden: 'SE',
    switzerland: 'CH', syria: 'SY', taiwan: 'TW', tajikistan: 'TJ', tanzania: 'TZ', thailand: 'TH',
    togo: 'TG', tonga: 'TO', trinidadandtobago: 'TT', tunisia: 'TN', turkey: 'TR', turkmenistan: 'TM',
    uganda: 'UG', ukraine: 'UA', unitedarabemirates: 'AE', unitedkingdom: 'GB', uk: 'GB',
    unitedstates: 'US', unitedstatesofamerica: 'US', usa: 'US', amerika: 'US', amerikasarikat: 'US',
    unitedkingdom: 'GB', inggris: 'GB', britania: 'GB',
    uruguay: 'UY', uzbekistan: 'UZ',
    vanuatu: 'VU', vatican: 'VA', venezuela: 'VE', vietnam: 'VN', yemen: 'YE', zambia: 'ZM', zimbabwe: 'ZW'
}

const COUNTRY_PREFIX_ISO = {
    '20': 'EG', '27': 'ZA', '30': 'GR', '31': 'NL', '32': 'BE', '33': 'FR', '34': 'ES', '36': 'HU',
    '39': 'IT', '40': 'RO', '41': 'CH', '43': 'AT', '44': 'GB', '45': 'DK', '46': 'SE', '47': 'NO',
    '48': 'PL', '49': 'DE', '51': 'PE', '52': 'MX', '53': 'CU', '54': 'AR', '55': 'BR', '56': 'CL',
    '57': 'CO', '58': 'VE', '60': 'MY', '61': 'AU', '62': 'ID', '63': 'PH', '64': 'NZ', '65': 'SG',
    '66': 'TH', '81': 'JP', '82': 'KR', '84': 'VN', '86': 'CN', '90': 'TR', '91': 'IN', '92': 'PK',
    '93': 'AF', '94': 'LK', '95': 'MM', '98': 'IR', '211': 'SS', '212': 'MA', '213': 'DZ', '216': 'TN',
    '218': 'LY', '220': 'GM', '221': 'SN', '222': 'MR', '223': 'ML', '224': 'GN', '225': 'CI', '226': 'BF',
    '227': 'NE', '228': 'TG', '229': 'BJ', '230': 'MU', '231': 'LR', '232': 'SL', '233': 'GH', '234': 'NG',
    '235': 'TD', '236': 'CF', '237': 'CM', '238': 'CV', '239': 'ST', '240': 'GQ', '241': 'GA', '242': 'CG',
    '243': 'CD', '244': 'AO', '245': 'GW', '246': 'IO', '248': 'SC', '249': 'SD', '250': 'RW', '251': 'ET',
    '252': 'SO', '253': 'DJ', '254': 'KE', '255': 'TZ', '256': 'UG', '257': 'BI', '258': 'MZ', '260': 'ZM',
    '261': 'MG', '262': 'RE', '263': 'ZW', '264': 'NA', '265': 'MW', '266': 'LS', '267': 'BW', '268': 'SZ',
    '269': 'KM', '290': 'SH', '291': 'ER', '297': 'AW', '298': 'FO', '299': 'GL', '350': 'GI', '351': 'PT',
    '352': 'LU', '353': 'IE', '354': 'IS', '355': 'AL', '356': 'MT', '357': 'CY', '358': 'FI', '359': 'BG',
    '370': 'LT', '371': 'LV', '372': 'EE', '373': 'MD', '374': 'AM', '375': 'BY', '376': 'AD', '377': 'MC',
    '378': 'SM', '380': 'UA', '381': 'RS', '382': 'ME', '383': 'XK', '385': 'HR', '386': 'SI', '387': 'BA',
    '389': 'MK', '420': 'CZ', '421': 'SK', '423': 'LI', '500': 'FK', '501': 'BZ', '502': 'GT', '503': 'SV',
    '504': 'HN', '505': 'NI', '506': 'CR', '507': 'PA', '508': 'PM', '509': 'HT', '590': 'GP', '591': 'BO',
    '592': 'GY', '593': 'EC', '594': 'GF', '595': 'PY', '596': 'MQ', '597': 'SR', '598': 'UY', '599': 'CW',
    '670': 'TL', '672': 'AQ', '673': 'BN', '674': 'NR', '675': 'PG', '676': 'TO', '677': 'SB', '678': 'VU',
    '679': 'FJ', '680': 'PW', '685': 'WS', '686': 'KI', '687': 'NC', '688': 'TV', '689': 'PF', '690': 'TK',
    '691': 'FM', '692': 'MH', '850': 'KP', '852': 'HK', '853': 'MO', '855': 'KH', '856': 'LA', '880': 'BD',
    '960': 'MV', '961': 'LB', '962': 'JO', '963': 'SY', '964': 'IQ', '965': 'KW', '966': 'SA', '967': 'YE',
    '968': 'OM', '970': 'PS', '971': 'AE', '972': 'IL', '973': 'BH', '974': 'QA', '975': 'BT', '976': 'MN',
    '977': 'NP', '992': 'TJ', '993': 'TM', '994': 'AZ', '995': 'GE', '996': 'KG', '998': 'UZ'
}

function normalizeCountryKey(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '')
}

function isoToFlag(iso2) {
    const code = String(iso2 || '').trim().toUpperCase()
    if (!/^[A-Z]{2}$/.test(code)) return ''
    return [...code].map(ch => String.fromCodePoint(127397 + ch.charCodeAt(0))).join('')
}

function countryIso2(name = '', prefix = '', raw = {}) {
    const explicit = firstDefined(raw, ['iso2', 'iso', 'country_code', 'countryCode', 'alpha2', 'alpha_2', 'code_iso2', 'iso_code'], '')
    if (/^[A-Za-z]{2}$/.test(String(explicit || '').trim())) return String(explicit).trim().toUpperCase()

    const normalized = normalizeCountryKey(name)
    if (COUNTRY_ISO_ALIASES[normalized]) return COUNTRY_ISO_ALIASES[normalized]

    const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean)
    if (tokens.length) {
        const compact = tokens.join('')
        if (COUNTRY_ISO_ALIASES[compact]) return COUNTRY_ISO_ALIASES[compact]
    }

    const digits = String(prefix || '').replace(/\D/g, '')
    if (digits && COUNTRY_PREFIX_ISO[digits]) return COUNTRY_PREFIX_ISO[digits]
    return ''
}

function countryFlag(name = '', prefix = '', raw = {}) {
    return isoToFlag(countryIso2(name, prefix, raw)) || String(firstDefined(raw, ['flag', 'emoji', 'country_flag'], '') || '').trim() || '🏳️'
}

const PROVIDER_ERROR_TEXT = {
    INVALID_API_KEY: "API key provider ditolak. Owner perlu memeriksa API key di settings.js lalu restart bot.",
    INSUFFICIENT_BALANCE: "Saldo provider milik owner tidak cukup untuk memproses pesanan ini. Order tidak dibuat.",
    OUT_OF_STOCK: "Stok nomor sedang habis. Pilih server atau negara lain.",
    OFFER_EXPIRED: "Penawaran harga sudah kedaluwarsa. Pilih ulang server dan negara.",
    INVALID_OFFER: "Permintaan tidak valid. Pilih ulang server dan negara.",
    MAINTENANCE: "Server sedang maintenance; pembelian baru dihentikan sementara.",
    RATE_LIMITED: "Terlalu banyak permintaan. Coba lagi beberapa saat lagi.",
    CANCEL_NOT_AVAILABLE: "Pembatalan belum tersedia untuk order ini.",
    ORDER_NOT_FOUND: "Order tidak ditemukan di provider.",
    SERVICE_UNAVAILABLE: "Provider sedang mengalami gangguan sementara."
}

const DEFINITE_PURCHASE_CODES = new Set(["INVALID_OFFER", "INVALID_API_KEY", "INSUFFICIENT_BALANCE", "OUT_OF_STOCK", "OFFER_EXPIRED", "MAINTENANCE"])

function describeError(code, providerMessage, status) {
    const base = PROVIDER_ERROR_TEXT[code]
    const detail = String(providerMessage || "").trim()
    if (base) return detail && !base.includes(detail) && code === "INVALID_OFFER" ? `${base} (${detail})` : base
    return detail || `Provider HTTP ${status}`
}

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)) }

function enqueueRequest(task) {
    const run = requestChain.then(async () => {
        const minInterval = Math.max(0, Number(config().minRequestIntervalMs || 750))
        const wait = Math.max(0, lastRequestAt + minInterval - Date.now(), rateLimitUntil - Date.now())
        if (wait > 0) await sleep(wait)
        lastRequestAt = Date.now()
        return task()
    })
    requestChain = run.catch(() => {})
    return run
}

function noteRateLimit(res) {
    const remaining = Number(res?.headers?.["ratelimit-remaining"])
    const reset = Number(res?.headers?.["ratelimit-reset"])
    if (Number.isFinite(remaining) && remaining <= 1 && Number.isFinite(reset) && reset > 0) {
        rateLimitUntil = Date.now() + Math.min(30, reset) * 1000
    }
}

function routeUrl(route) { return `${baseUrl()}/${String(route || "").replace(/^\//, "")}` }

async function requestApi(method, route, options = {}, requestPolicy = {}) {
    if (authBlockedUntil > Date.now() && !requestPolicy.allowAuthProbe) {
        const previous = lastAuthFailureMessage || "Provider sebelumnya menolak API key (HTTP 401)."
        const waitSeconds = Math.max(1, Math.ceil((authBlockedUntil - Date.now()) / 1000))
        throw Object.assign(new Error(`${previous} Request otomatis ditahan sekitar ${waitSeconds} detik untuk mencegah request berulang. Owner dapat memakai .nokosdiag untuk satu pemeriksaan ulang.`), { definiteFailure: true, status: lastAuthFailureStatus, authBlocked: true, code: "INVALID_API_KEY", providerCode: "INVALID_API_KEY" })
    }
    if (!ready()) throw Object.assign(new Error("API nokos belum diatur. Owner perlu mengisi API key di settings.js lalu restart bot."), { definiteFailure: true, code: "NO_API_KEY" })
    const timeout = Number(config().timeoutMs || 20000)
    const params = options.params && Object.keys(options.params).length ? options.params : undefined

    const perform = async () => {
        const res = await axios({
            method, url: routeUrl(route), params, data: options.data,
            headers: headers(options.headers || {}), timeout, validateStatus: () => true
        })
        noteRateLimit(res)
        if (res.status >= 200 && res.status < 300) {
            authBlockedUntil = 0
            lastAuthFailureMessage = ""
            lastAuthFailureStatus = 0
            return res.data
        }
        const err = res.data?.error || {}
        const code = String(err.code || `HTTP_${res.status}`)
        const error = new Error(describeError(code, err.message, res.status))
        Object.assign(error, { status: res.status, code, providerCode: code, retryable: Boolean(err.retryable), response: res })
        if (res.status === 401 || code === "INVALID_API_KEY") {
            authBlockedUntil = Date.now() + 60000
            lastAuthFailureMessage = error.message
            lastAuthFailureStatus = res.status
        }
        if (res.status === 429 || code === "RATE_LIMITED") {
            const retryAfterRaw = Number(res.headers?.["retry-after"])
            error.retryAfterMs = Math.min(15000, Math.max(1000, retryAfterRaw * 1000 || 3000))
        }
        throw error
    }

    return enqueueRequest(async () => {
        try {
            return await perform()
        } catch (e) {
            if (Number(e?.status) === 429) {
                await sleep(Number(e.retryAfterMs || 3000))
                return perform()
            }
            if (!e?.providerCode) {
                const timeoutError = new Error(e?.code === "ECONNABORTED" ? "Request ke provider timeout; status order belum dapat dipastikan." : `Koneksi ke provider gagal; status order belum dapat dipastikan: ${e?.message || e}`)
                timeoutError.uncertain = true
                timeoutError.cause = e
                throw timeoutError
            }
            throw e
        }
    })
}

function cacheGet(key) {
    const entry = cache.get(key)
    if (!entry || entry.expiresAt <= Date.now()) {
        cache.delete(key)
        return undefined
    }
    return entry.value
}

function cacheSet(key, value, ttl = 60000) {
    cache.set(key, { value, expiresAt: Date.now() + Math.max(1000, ttl) })
    return value
}

async function memo(key, fn, ttl) {
    const cached = cacheGet(key)
    if (cached !== undefined) return cached
    if (inFlight.has(key)) return inFlight.get(key)
    const promise = Promise.resolve().then(fn).then(value => {
        cacheSet(key, value, ttl || Number(config().cacheMs || 60000))
        return value
    }).finally(() => inFlight.delete(key))
    inFlight.set(key, promise)
    return promise
}

const slugCode = value => String(value ?? "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24)

function chooseProvider(providers, providerId = null) {
    if (!providers.length) return null
    const wanted = providerId == null || providerId === "" ? null : String(providerId).toLowerCase()
    const eligible = providers.filter(p => p.cost > 0 && (p.stock == null || p.stock > 0))
    const pool = eligible.length ? eligible : providers.filter(p => p.cost > 0)
    if (!pool.length) return null
    if (wanted) {
        const exact = pool.find(p => [p.providerId, p.provider].filter(Boolean).some(v => String(v).toLowerCase() === wanted))
        if (exact) return exact
        const sameServer = pool.filter(p => String(p.providerId || "").toLowerCase().startsWith(`${wanted}:`))
        if (sameServer.length) return sameServer.slice().sort((a, b) => Number(a.cost) - Number(b.cost))[0]
        return null
    }
    return pool.slice().sort((a, b) => Number(a.cost) - Number(b.cost))[0]
}

async function balance(policy = {}) {
    const body = await requestApi("GET", getRoutes().balance, {}, policy)
    const d = unwrap(body) || {}
    return { balance: Number(d.balance || 0), currency: String(d.currency || "IDR"), updatedAt: d.updated_at || null }
}

async function diagnoseConnection() {
    const bal = await balance({ allowAuthProbe: true })
    let serverList = []
    try { serverList = normalizeList(unwrap(await requestApi("GET", getRoutes().servers, {}, { allowAuthProbe: true }))) } catch {}
    return { ...bal, servers: serverList.map(s => ({ id: String(s.id), name: String(s.name || s.id), available: s.available !== false, maintenance: Boolean(s.maintenance) })) }
}

function serverNumber(id) { const m = String(id || "").match(/(\d+)\s*$/); return m ? Number(m[1]) : 9999 }

function serverLabel(server) {
    const id = String(server?.id || server || "")
    const m = id.match(/^server\s*[-_ ]?(\d+)$/i)
    if (m) return `Server ${m[1]}`
    const raw = String(server?.name || id).trim()
    return /telekos/i.test(raw) ? `Server ${serverNumber(id) === 9999 ? id : serverNumber(id)}` : raw
}

async function listServers() {
    return memo("servers:all", async () => {
        let list = normalizeList(unwrap(await requestApi("GET", getRoutes().servers)))
        if (!list.length) list = [{ id: "server1", name: "Server 1", available: true, maintenance: false }]
        const allow = Array.isArray(config().servers) && config().servers.length ? config().servers.map(s => String(s).toLowerCase()) : null
        return list
            .map(s => ({ id: String(s.id || ""), available: s.available !== false, maintenance: Boolean(s.maintenance) }))
            .filter(s => s.id && (!allow || allow.includes(s.id.toLowerCase())))
            .map(s => ({ ...s, name: serverLabel({ id: s.id, name: (list.find(x => String(x.id) === s.id) || {}).name }) }))
            .sort((a, b) => serverNumber(a.id) - serverNumber(b.id) || a.id.localeCompare(b.id))
    }, 60 * 1000)
}

async function activeServers() {
    return (await listServers()).filter(s => s.available && !s.maintenance)
}

async function findServer(serverId) {
    const wanted = String(serverId || "").toLowerCase()
    const list = await listServers()
    return list.find(s => s.id.toLowerCase() === wanted) || null
}

async function serverApps(serverId) {
    return memo(`apps:${serverId}`, async () => {
        const list = normalizeList(unwrap(await requestApi("GET", getRoutes().apps, { params: { server: serverId } })))
        return list.filter(a => a && a.id != null).map(a => ({ id: String(a.id), name: String(a.name || a.id) }))
    }, 10 * 60 * 1000)
}

async function services(serverId = "") {
    let target = serverId ? await findServer(serverId) : null
    if (!target) target = (await activeServers())[0]
    if (!target) return []
    const apps = await serverApps(target.id)
    const pinned = ["whatsapp", "telegram"]
    return apps
        .map(a => ({ code: a.id, id: a.id, name: a.name, serverId: target.id, serverName: target.name, raw: { serverId: target.id } }))
        .sort((a, b) => {
            const pa = pinned.indexOf(normalizeCountryKey(a.name)), pb = pinned.indexOf(normalizeCountryKey(b.name))
            if (pa !== pb) return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb)
            return a.name.localeCompare(b.name)
        })
}

async function resolveAppId(serverId, service) {
    const code = String(service || "").trim().toLowerCase()
    if (!code) return null
    const apps = await serverApps(serverId)
    const wantedKey = normalizeCountryKey(code)
    let found = apps.find(a => a.id.toLowerCase() === code) || apps.find(a => normalizeCountryKey(a.name) === wantedKey)
    if (!found && (code === "wa" || code === "whatsapp")) found = apps.find(a => /whatsapp/i.test(a.name))
    if (!found && (code === "tg" || code === "telegram")) found = apps.find(a => /telegram/i.test(a.name))
    return found ? found.id : null
}

async function appName(serverId, service) {
    try {
        const apps = await serverApps(serverId)
        const id = await resolveAppId(serverId, service)
        return (apps.find(a => a.id === id) || {}).name || String(service)
    } catch { return String(service) }
}

async function getCatalog(service = "wa", serverId = "") {
    const svc = String(service || config().defaultService || "wa").trim()
    let server = serverId ? await findServer(serverId) : null
    if (!server) {
        for (const candidate of await activeServers()) {
            if (await resolveAppId(candidate.id, svc).catch(() => null)) { server = candidate; break }
        }
    }
    if (!server) return []
    if (server.maintenance || !server.available) throw new Error(`${server.name} sedang maintenance. Pilih server lain.`)
    return memo(`catalog:${server.id}:${svc.toLowerCase()}`, async () => {
        const appId = await resolveAppId(server.id, svc)
        if (!appId) return []
        const raw = normalizeList(unwrap(await requestApi("GET", getRoutes().countries, { params: { server: server.id, app: appId } })))
        const out = []
        for (const item of raw) {
            const id = numeric(item?.id)
            const name = String(item?.name || "").trim()
            const stock = Number(item?.stock || 0)
            if (!Number.isFinite(id) || !name || !(stock > 0)) continue
            const iso = String(item.iso || "").toUpperCase()
            const prefixValue = String(item.calling_code || "").trim()
            out.push({
                id, name, prefix: prefixValue, iso2: iso, stock, serverId: server.id, serverName: server.name,
                flag: item.flag || countryFlag(name, prefixValue, { iso2: iso }),
                providerName: true, providers: [], raw: { serverId: server.id, appId }
            })
        }
        return out.sort((a, b) => (b.stock - a.stock) || a.name.localeCompare(b.name))
    })
}

async function countries(service = "", serverId = "") {
    return getCatalog(String(service || config().defaultService || "wa"), serverId)
}

async function serverOffers(serverId, appId, countryId, { refresh = false } = {}) {
    const run = async () => normalizeList(unwrap(await requestApi("GET", getRoutes().prices, {
        params: { server: serverId, app: appId, country: countryId, ...(refresh ? { refresh: 1 } : {}) }
    })))
    return refresh ? run() : memo(`offers:${serverId}:${appId}:${countryId}`, run)
}

async function getPrices(service, country, operator = "any", serverId = "") {
    const svc = String(service || config().defaultService || "wa").trim()
    let servers = await activeServers()
    const chosen = serverId ? servers.filter(s => s.id.toLowerCase() === String(serverId).toLowerCase()) : []
    if (serverId && !chosen.length) {
        const known = await findServer(serverId)
        throw new Error(known ? `${known.name} sedang maintenance. Pilih server lain.` : `Server ${serverId} tidak ditemukan.`)
    }
    if (chosen.length) servers = chosen
    else {
        let first = null
        for (const candidate of servers) if (await resolveAppId(candidate.id, svc).catch(() => null)) { first = candidate; break }
        servers = first ? [first] : []
    }
    const out = []
    let queried = 0, failures = 0, lastError = null
    for (const server of servers) {
        let appId
        try { appId = await resolveAppId(server.id, svc) } catch (e) { failures++; lastError = e; continue }
        if (!appId) continue
        let offers
        try { offers = await serverOffers(server.id, appId, Number(country)) } catch (e) { failures++; lastError = e; continue }
        queried++
        const tiers = new Map()
        for (const offer of offers) {
            const price = numeric(offer?.price)
            if (!(price > 0)) continue
            const stock = numeric(offer?.stock)
            const tier = tiers.get(price) || { price, stock: 0, known: false, offer }
            if (stock != null) { tier.stock += Math.max(0, stock); tier.known = true }
            tiers.set(price, tier)
        }
        const eligible = [...tiers.values()].filter(t => !t.known || t.stock > 0).sort((a, b) => a.price - b.price)
        if (!eligible.length) continue
        for (const tier of eligible) {
            out.push({
                provider: server.name,
                providerId: `${server.id}:${tier.price}`,
                cost: tier.price,
                stock: tier.known ? tier.stock : null,
                serverId: server.id,
                serverName: server.name,
                raw: { ...tier.offer, server: server.id, appId, countryId: Number(country) },
                resolvedService: svc
            })
        }
    }
    if (!out.length && !queried && failures && lastError) throw lastError
    return out.sort((a, b) => a.cost - b.cost)
}

async function getPrice(service, country, providerId = null, operator = "any") {
    let wanted = String(providerId || "").trim()
    const bySelling = wanted.match(/^([A-Za-z0-9_-]+)@(\d+)$/)
    const m = bySelling || wanted.match(/^([A-Za-z0-9_-]+):/)
    const providers = await getPrices(service, country, operator, m ? m[1] : (/^server\d+$/i.test(wanted) ? wanted : ""))
    if (bySelling) {
        const hit = providers.find(p => sellPrice(p.cost) === Number(bySelling[2]))
        if (!hit) throw new Error(`Harga Rp${money(Number(bySelling[2]))} di ${bySelling[1]} sudah tidak tersedia (stok habis atau harga berubah). Pilih ulang harga.`)
        wanted = hit.providerId; providerId = hit.providerId
    }
    const selected = chooseProvider(providers, providerId)
    if (!selected) {
        if (providerId != null && providerId !== "" && providers.length) {
            throw new Error(`Server/harga yang dipilih (${providerId}) sudah tidak tersedia. Pilih ulang server dan harga.`)
        }
        throw new Error(`Harga tidak ditemukan untuk layanan ${service} di negara ${country}. Pastikan layanan tersebut tersedia untuk negara ini.`)
    }
    return { ...selected, providers, raw: providers.map(p => p.raw), resolvedService: String(service) }
}

function pickObject(body) {
    const root = unwrap(body)
    if (!root || typeof root !== "object") return {}
    for (const key of ["order", "transaction", "data", "result"]) {
        if (root[key] && typeof root[key] === "object" && !Array.isArray(root[key])) return root[key]
    }
    return root
}

async function prepareOffer({ service, country, providerId, expectedPrice }) {
    const expected = numeric(expectedPrice)
    if (!String(service || "").trim()) throw new Error("Kode layanan kosong.")
    if (!Number.isSafeInteger(Number(country)) || Number(country) <= 0) throw new Error("ID negara tidak valid.")
    const match = String(providerId ?? "").trim().match(/^([A-Za-z0-9_-]+):(\d+(?:\.\d+)?)$/)
    if (!match) throw new Error("Pilihan server tidak valid. Pilih ulang server dan harga.")
    if (!Number.isFinite(expected) || expected <= 0) throw new Error("Harga pesanan tidak valid.")
    const serverId = match[1]
    const tierPrice = Number(match[2])
    const appId = await resolveAppId(serverId, service)
    if (!appId) throw new Error(`Layanan ${service} tidak tersedia di server ${serverId}. Pilih ulang server.`)
    const countryId = Number(country)
    const offers = (await serverOffers(serverId, appId, countryId, { refresh: true }))
        .map(o => ({ ...o, price: numeric(o?.price), stock: numeric(o?.stock) }))
        .filter(o => o.offer_id && o.price > 0 && (o.stock == null || o.stock > 0) && o.price <= expected)
    if (!offers.length) throw new Error("Stok habis atau harga berubah lebih mahal dari yang dipilih. Pilih ulang server/harga.")
    const pick = offers.find(o => o.price === tierPrice) || offers.slice().sort((a, b) => a.price - b.price)[0]
    return { serverId, appId, countryId, offerId: pick.offer_id, price: pick.price }
}

function parseOrder(body, defaults) {
    const d = pickObject(body)
    const orderId = String(firstDefined(d, ["id", "order_id", "orderId", "transaction_id"], ""))
    const cost = numeric(firstDefined(d, ["price", "cost", "amount"], defaults.cost || 0)) || 0
    return {
        activationId: orderId,
        orderId,
        providerTransactionId: orderId,
        phone: String(firstDefined(d, ["number", "phone_number", "phone", "msisdn"], "")),
        service: String(defaults.service || ""),
        country: String(defaults.country || ""),
        cost,
        expiresAt: firstDefined(d, ["expires_at", "expiresAt"], null),
        cancelAvailableAt: firstDefined(d, ["cancel_available_at", "cancelAvailableAt"], null),
        provider: defaults.provider || null,
        providerId: defaults.providerId || null,
        status: firstDefined(d, ["status"], "waiting"),
        raw: body
    }
}

async function getNumber({ service, country, operator = "any", provider, providerId, expectedPrice, idempotencyKey, dedupeKey }) {
    let key = String(idempotencyKey || `nokos-${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9._:-]/g, "-").slice(0, 120)
    if (key.length < 8) key = `${key}-xeryuu-nokos`.slice(0, 120)
    const signature = String(dedupeKey || `${service}|${country}|${providerId || provider || "auto"}|${key}`)
    const recent = orderInFlight.get(signature)
    if (recent && Date.now() - recent.startedAt < 15000) return recent.promise

    const promise = (async () => {
        let target
        try {
            target = await prepareOffer({ service, country, providerId, expectedPrice })
        } catch (error) {
            error.definiteFailure = true
            throw error
        }
        let response = null
        let lastError = null
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                response = await requestApi("POST", getRoutes().orders, {
                    data: { offer_id: target.offerId },
                    headers: { "Content-Type": "application/json", "Idempotency-Key": key }
                })
                break
            } catch (error) {
                lastError = error
                const status = Number(error?.status)
                const definite = error?.definiteFailure || DEFINITE_PURCHASE_CODES.has(String(error?.code || "")) || [400, 401, 402, 429].includes(status) ||
                    (status === 409 && error?.code !== "PURCHASE_CONFIRMATION_PENDING")
                if (definite) { error.definiteFailure = true; throw error }
                if (attempt < 3) await sleep(attempt * 2500)
            }
        }
        if (!response) { lastError.uncertain = true; throw lastError }

        const parsed = parseOrder(response, { service, country, provider, providerId, cost: expectedPrice })
        if (!parsed.activationId) {
            const error = new Error("Provider menerima request tetapi tidak mengembalikan ID order; status order belum dapat dipastikan.")
            error.uncertain = true
            error.providerResponseReceived = true
            throw error
        }
        return parsed
    })()
    orderInFlight.set(signature, { promise, startedAt: Date.now() })
    const cleanup = () => {
        const current = orderInFlight.get(signature)
        if (current?.promise === promise) orderInFlight.delete(signature)
    }
    promise.then(cleanup, cleanup)
    return promise
}

function parseStatus(body) {
    const d = pickObject(body)
    const raw = String(firstDefined(d, ["status"], "unknown")).toLowerCase().replace(/[-\s]+/g, "_")
    const otps = Array.isArray(d.otps) ? d.otps : []
    const newest = otps.slice().sort((a, b) => Date.parse(b?.received_at || 0) - Date.parse(a?.received_at || 0))[0] || null
    let mapped
    if (newest?.code) mapped = "received"
    else if (["cancelled", "canceled", "cancel"].includes(raw)) mapped = "cancelled"
    else if (["expired", "expire"].includes(raw)) mapped = "expired"
    else if (["failed", "failure", "error"].includes(raw)) mapped = "failed"
    else mapped = "waiting"
    return {
        ...d, status: mapped, providerStatus: raw,
        code: newest?.code ? String(newest.code) : null,
        sms: newest?.message || null,
        phone: d.number || null,
        canCancel: d.can_cancel,
        cancelAvailableAt: d.cancel_available_at || null,
        expiresAt: d.expires_at || null,
        raw: body
    }
}

async function status(activationId) {
    const id = String(activationId || "").trim()
    if (!id) throw new Error("ID order kosong.")
    if (statusInFlight.has(id)) return statusInFlight.get(id)
    const promise = (async () => {
        const body = await requestApi("GET", `${getRoutes().orders}/${encodeURIComponent(id)}`)
        return parseStatus(body)
    })().finally(() => statusInFlight.delete(id))
    statusInFlight.set(id, promise)
    return promise
}

async function resend() {
    throw Object.assign(new Error("Kirim ulang OTP tidak tersedia. Tunggu SMS masuk, atau batalkan order bila belum ada OTP (setelah jeda batal dari provider)."), { definiteFailure: true, unsupported: true })
}

async function cancel(activationId) {
    const id = String(activationId || "").trim()
    if (!id) throw new Error("ID order kosong.")
    const body = await requestApi("POST", `${getRoutes().orders}/${encodeURIComponent(id)}/cancel`)
    return unwrap(body) || body || {}
}

async function finish(activationId) {
    const id = String(activationId || "").trim()
    if (!id) throw new Error("ID order kosong.")
    const body = await requestApi("POST", `${getRoutes().orders}/${encodeURIComponent(id)}/finish`)
    return unwrap(body) || body || {}
}

async function cancelOrderAndRefund(ref, reason = 'manual_cancel') {
    const key = String(ref || '').trim().toUpperCase()
    const order = getOrder(key)
    if (!order) throw new Error('Order NOKOS tidak ditemukan.')
    if (order.otp || order.receivedAt || String(order.status || '').toLowerCase() === 'received') {
        return { confirmed: false, delivered: true, order, message: 'OTP sudah diterima; refund/cancel ditolak untuk mencegah pengembalian dana atas layanan yang sudah diberikan.' }
    }
    const providerId = order.providerTransactionId || order.orderId || order.activationId
    if (!providerId) throw new Error('ID transaksi provider tidak tersedia; order memerlukan rekonsiliasi owner.')
    const currentStatus = String(order.status || '').toLowerCase()
    if (!['waiting', 'wait_code', 'pending', 'processing', 'cancel_requested'].includes(currentStatus)) {
        if (['cancelled', 'expired', 'failed'].includes(currentStatus)) {
            const refund = order.charged ? refundOnce(key, reason) : null
            return { confirmed: true, status: currentStatus, order: refund?.order || order, refund }
        }
        return { confirmed: false, order, message: `Order berstatus ${currentStatus || 'unknown'} dan tidak dapat dibatalkan.` }
    }

    let pre = null
    try { pre = await status(providerId) } catch {}
    if (pre?.status === 'received') {
        const delivered = updateOrder(key, { status: 'received', otp: pre.code, sms: pre.sms, receivedAt: Date.now(), providerStatus: pre.providerStatus })
        return { confirmed: false, delivered: true, order: delivered || order, message: 'OTP sudah masuk, jadi order tidak bisa dibatalkan/direfund.' }
    }
    if (pre?.expiresAt && !order.expiresAt) updateOrder(key, { expiresAt: pre.expiresAt })
    if (pre?.status === 'waiting') {
        const providerSaysNo = pre.canCancel === false
        let notBefore = Date.parse(pre.cancelAvailableAt || '')
        if (!Number.isFinite(notBefore) || notBefore <= 0) notBefore = providerSaysNo ? timing(order).cancelAtMs : 0
        if (providerSaysNo && notBefore > Date.now()) {
            const at = new Date(notBefore).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour12: false })
            return { confirmed: false, notYet: true, rejected: true, cancelAvailableAt: notBefore, order: getOrder(key) || order, message: `Provider baru mengizinkan pembatalan pukul ${at} WIB (sekitar ${fmtClock(notBefore - Date.now())} lagi). Selama menunggu, OTP masih bisa masuk.` }
        }
    }

    let cancelError = null
    if (!['cancelled', 'expired', 'failed'].includes(String(pre?.status || ''))) {
        try { await cancel(providerId) } catch (error) { cancelError = error }
    }
    let verified
    try {
        verified = await status(providerId)
    } catch (error) {
        const latest = updateOrder(key, {
            status: 'cancel_requested', cancelRequestedAt: order.cancelRequestedAt || Date.now(),
            cancelVerificationError: String(error?.message || error),
            cancelRequestError: cancelError ? String(cancelError?.message || cancelError) : ''
        }) || order
        return { confirmed: false, order: latest, message: 'Permintaan batal telah dicoba tetapi status provider tidak dapat diverifikasi. Dana belum direfund; owner perlu mengecek dashboard provider.' }
    }

    const verifiedStatus = String(verified?.status || 'unknown').toLowerCase()
    if (verifiedStatus === 'received') {
        const delivered = updateOrder(key, { status: 'received', otp: verified.code, sms: verified.sms, receivedAt: Date.now() })
        return { confirmed: false, delivered: true, order: delivered || order, message: 'OTP sudah masuk, jadi order tidak bisa dibatalkan/direfund.' }
    }
    if (!['cancelled', 'expired', 'failed'].includes(verifiedStatus) && cancelError && !cancelError.uncertain && cancelError.providerCode &&
        (['CANCEL_NOT_AVAILABLE', 'ORDER_NOT_FOUND'].includes(String(cancelError.providerCode)) || [400, 403, 404, 409, 422].includes(Number(cancelError.status)))) {
        return { confirmed: false, rejected: true, order: getOrder(key) || order, status: verifiedStatus, message: `${cancelError.message}. Order tetap berjalan dan OTP masih bisa masuk.` }
    }
    if (!['cancelled', 'expired', 'failed'].includes(verifiedStatus)) {
        const latest = updateOrder(key, {
            status: 'cancel_requested', cancelRequestedAt: order.cancelRequestedAt || Date.now(),
            cancelVerificationStatus: verifiedStatus,
            cancelRequestError: cancelError ? String(cancelError?.message || cancelError) : '',
            cancelVerificationCheckedAt: Date.now()
        }) || order
        return { confirmed: false, order: latest, status: verifiedStatus, message: `Provider belum mengonfirmasi pembatalan (status: ${verifiedStatus}). Dana belum direfund. Jangan membuat order baru; status perlu dicek lagi atau diperiksa owner.` }
    }

    updateOrder(key, { status: verifiedStatus, cancelConfirmedAt: Date.now(), cancelVerificationStatus: verifiedStatus })
    const refund = order.charged ? refundOnce(key, reason) : null
    const updated = getOrder(key)
    return { confirmed: true, status: verifiedStatus, order: updated || order, refund, cancelResponseError: cancelError ? String(cancelError?.message || cancelError) : '' }
}

const CANCEL_DELAY_MS_DEFAULT = 3 * 60 * 1000

function toMs(value) {
    if (value == null || value === "") return NaN
    if (typeof value === "number") return value
    const n = Date.parse(String(value))
    return Number.isFinite(n) ? n : Number(value)
}

function fmtClock(ms) {
    const total = Math.max(0, Math.ceil(Number(ms || 0) / 1000))
    const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), sec = total % 60
    const mm = String(m).padStart(2, "0"), ss = String(sec).padStart(2, "0")
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

function timing(order, now = Date.now()) {
    const created = Number(order?.createdAt || 0) || now
    let expiresAtMs = toMs(order?.expiresAt)
    let estimated = false
    if (!Number.isFinite(expiresAtMs) || expiresAtMs <= 0) { expiresAtMs = created + Number(config().otpTimeoutMs || 20 * 60 * 1000); estimated = true }
    let cancelAtMs = toMs(order?.cancelAvailableAt)
    if (!Number.isFinite(cancelAtMs) || cancelAtMs <= 0) cancelAtMs = created + Number(config().cancelDelayMs || CANCEL_DELAY_MS_DEFAULT)
    return {
        expiresAtMs, cancelAtMs, estimated,
        remainingMs: Math.max(0, expiresAtMs - now),
        cancelInMs: Math.max(0, cancelAtMs - now),
        canCancelNow: now >= cancelAtMs,
        expired: now >= expiresAtMs
    }
}

function saveOrder(order) {
    const db = loadDb()
    db[String(order.ref).toUpperCase()] = order
    saveDb(db)
    return order
}

function getOrder(ref) { return loadDb()[String(ref || "").toUpperCase()] || null }

function updateOrder(ref, patch) {
    const db = loadDb()
    const key = String(ref || "").toUpperCase()
    if (!db[key]) return null
    db[key] = { ...db[key], ...patch, updatedAt: Date.now() }
    saveDb(db)
    return db[key]
}

function listOrders(jid, limit = 10) {
    return Object.values(loadDb())
        .filter(x => !jid || x.jid === jid)
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, limit)
}

async function waitForOtp(activationId, timeoutMs = Number(config().otpTimeoutMs || 20 * 60 * 1000), intervalMs = Number(config().pollIntervalMs || 5000), onTick = null) {
    const start = Date.now()
    while (Date.now() - start < timeoutMs) {
        const s = await status(activationId)
        if (typeof onTick === "function") { try { await onTick(s) } catch {} }
        if (s.status === "received" && s.code) {
            if (config().finishAfterOtp) finish(activationId).catch(() => {})
            return s
        }
        if (["cancelled", "expired", "failed"].includes(s.status)) {
            const e = new Error(`Activation ${s.status}`)
            e.status = s.status
            throw e
        }
        await sleep(Math.max(2500, Number(intervalMs) || 5000))
    }
    const e = new Error("OTP timeout")
    e.status = "timeout"
    throw e
}

export default {
    ready,
    getApiKey,
    maskedApiKey,
    baseUrl,
    getRoutes,
    balance,
    services,
    countries,
    listServers,
    activeServers,
    appName,
    serverLabel,
    timing,
    fmtClock,
    diagnoseConnection,
    getPrices,
    getPrice,
    getCatalog,
    countryFlag,
    countryIso2,
    getNumber,
    status,
    resend,
    cancel,
    finish,
    cancelOrderAndRefund,
    money,
    sellPrice,
    refundOnce,
    makeRef,
    saveOrder,
    getOrder,
    updateOrder,
    listOrders,
    waitForOtp
}
