import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import * as nodeFetchModule from "node-fetch";
import * as richhtmlModule from "./richhtml.js";
import * as ytSearchModule from "yt-search";
import * as sharpModule from "sharp";
import { lookupGameNickname, GameLookupError } from './gameIdValidator.js';
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict'

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
let fetch = (nodeFetchModule.default ?? nodeFetchModule)
let sendRichHtmlDocument = richhtmlModule.default.sendRichHtmlDocument

let yts = null
try { yts = (ytSearchModule.default ?? ytSearchModule) } catch {}
let sharp = null
try { sharp = (sharpModule.default ?? sharpModule) } catch {}

const PAGE_FILE = path.join(__dirname, 'richhtmlPages', 'richstalkV18.html')
const PLACEHOLDER = '__XERYUU_STALK_BOOTSTRAP__'
const DESKTOP_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
const NA = 'Tidak tersedia'
const CACHE_TTL_MS = 10 * 60 * 1000
const CACHE_STALE_TTL_MS = 24 * 60 * 60 * 1000
const FAILURE_COOLDOWN_MS = 20 * 1000
const PROVIDER_COOLDOWN_MS = 30 * 1000
const CACHE_MAX = 200
const resultCache = new Map()
const inFlightStalks = new Map()
const failureCache = new Map()
const providerCooldowns = new Map()

class StalkError extends Error {
    constructor(code, message) {
        super(message)
        this.name = 'StalkError'
        this.code = code
    }
}

function normalizeInput(value) {
    return String(value ?? '')
        .normalize('NFKC')
        .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g, '')
        .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
        .trim()
}

function firstToken(value) {
    return normalizeInput(value).split(/\s+/)[0] || ''
}

function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function safeJson(value) {
    return JSON.stringify(value)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029')
}

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

function decodeHtml(value) {
    return String(value ?? '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
        if (entity[0] === '#') {
            const code = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10)
            if (Number.isFinite(code) && code > 0 && code <= 0x10FFFF) {
                try { return String.fromCodePoint(code) } catch {}
            }
            return match
        }
        const known = NAMED_ENTITIES[entity.toLowerCase()]
        return known === undefined ? match : known
    }).trim()
}

function htmlToText(fragment) {
    const stripped = String(fragment || '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, ' ')
    return decodeHtml(stripped)
        .replace(/[ \t\u00a0]+/g, ' ')
        .replace(/ *\n */g, '\n')
        .trim()
}

function meta(html, name) {
    const wanted = String(name).toLowerCase()
    const tags = String(html || '').match(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi) || []
    for (const tag of tags) {
        const key = /(?:property|name)\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag)
        if (!key || String(key[1] ?? key[2] ?? '').toLowerCase() !== wanted) continue
        const content = /content\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag)
        if (content) return decodeHtml(content[1] ?? content[2] ?? '')
    }
    return ''
}

function fmtInt(value) {
    if (value === undefined || value === null || value === '') return ''
    const n = Number(value)
    return Number.isFinite(n) ? new Intl.NumberFormat('id-ID').format(n) : ''
}

function numOr(value) {
    return fmtInt(value) || (value === undefined || value === null || value === '' ? NA : String(value))
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const isBlank = value => value === undefined || value === null || value === ''

// Ambil nilai pertama yang ada dari beberapa nama field (provider sering beda penamaan: snake_case/camelCase/nested).
function pick(source, ...keyPaths) {
    for (const keyPath of keyPaths) {
        let current = source
        for (const part of String(keyPath).split('.')) {
            if (current === undefined || current === null) break
            current = current[part]
        }
        if (!isBlank(current)) return current
    }
    return undefined
}

function pickText(source, ...keyPaths) {
    const value = pick(source, ...keyPaths)
    return value === undefined || value === null ? '' : String(value).trim()
}

function fmtDate(value) {
    const date = typeof value === 'number' ? new Date(value * 1000) : new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })
}

function hostOf(url) {
    try { return new URL(url).hostname } catch { return 'server sumber' }
}

async function requestOnce(url, { timeoutMs = 15000, headers = {}, method = 'GET', body, binary = false } = {}) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        const res = await fetch(url, {
            method,
            body,
            redirect: 'follow',
            signal: controller.signal,
            headers: {
                'user-agent': DESKTOP_UA,
                'accept-language': 'en-US,en;q=0.9,id;q=0.8',
                ...headers
            }
        })
        let payload
        if (binary) {
            payload = typeof res.buffer === 'function' ? await res.buffer() : Buffer.from(await res.arrayBuffer())
        } else {
            payload = await res.text()
        }
        return { status: res.status, ok: res.ok, url: String(res.url || url), headers: res.headers, [binary ? 'buffer' : 'text']: payload }
    } catch (error) {
        if (error instanceof StalkError) throw error
        if (error?.name === 'AbortError') {
            throw new StalkError('NETWORK', `${hostOf(url)} tidak merespons dalam ${Math.round(timeoutMs / 1000)} detik.`)
        }
        throw new StalkError('NETWORK', `Tidak bisa menghubungi ${hostOf(url)} (${error?.code || error?.message || 'network error'}).`)
    } finally {
        clearTimeout(timer)
    }
}

// Gangguan sesaat (koneksi putus, 502/503/504) diulang sekali supaya akun yang ada tidak dianggap gagal/tidak ada.
// Timeout lambat tidak diulang agar user tidak menunggu dua kali lipat.
async function request(url, options = {}) {
    const startedAt = Date.now()
    const method = String(options.method || 'GET').toUpperCase()
    const retries = options.retries ?? (method === 'GET' ? 1 : 0)
    let lastError
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const res = await requestOnce(url, options)
            if ([502, 503, 504].includes(res.status) && attempt < retries && Date.now() - startedAt < 6000) {
                await sleep(600)
                continue
            }
            return res
        } catch (error) {
            lastError = error
            if (error?.code !== 'NETWORK' || attempt >= retries || Date.now() - startedAt > 6000) throw error
            await sleep(600)
        }
    }
    throw lastError
}

async function requestJson(url, options = {}) {
    const res = await request(url, { ...options, headers: { accept: 'application/json,text/plain,*/*', ...(options.headers || {}) } })
    let json = null
    try { json = JSON.parse(res.text) } catch {}
    return { status: res.status, ok: res.ok, json, text: res.text }
}

async function requestKyzzStalker(pathname, params = {}) {
    if (typeof globalThis.API !== 'function') {
        throw new StalkError('CONFIG', 'Provider Kyzz belum dimuat oleh runtime Xeryuu.')
    }
    let endpoint = ''
    try {
        endpoint = globalThis.API('kyzz', pathname, params, 'apikey')
    } catch (error) {
        throw new StalkError('CONFIG', `Konfigurasi URL provider Kyzz gagal: ${error?.message || 'API helper error'}`)
    }
    if (!endpoint) throw new StalkError('CONFIG', 'URL provider Kyzz tidak tersedia.')
    let url
    try { url = new URL(endpoint) } catch {
        throw new StalkError('CONFIG', 'URL provider Kyzz tidak valid.')
    }
    if (!url.searchParams.has('apikey')) {
        const configuredKey = String(globalThis.apiKeys?.kyzz || '').trim()
        if (configuredKey) url.searchParams.set('apikey', configuredKey)
    }
    if (!url.searchParams.has('apikey')) {
        throw new StalkError('CONFIG', 'API key Kyzz belum tersedia pada konfigurasi Xeryuu. Provider ini tidak dipanggil tanpa key.')
    }
    const res = await requestJson(url.toString(), { timeoutMs: 15000 })
    const data = res.json
    if (res.status === 401 || res.status === 403) {
        throw new StalkError('CONFIG', 'Provider Kyzz menolak API key. Periksa konfigurasi provider di settings.js.')
    }
    if (res.status === 429) throw new StalkError('BLOCKED', 'Provider Kyzz membatasi permintaan (HTTP 429).')
    if (res.status >= 500 || !data) {
        throw new StalkError('BLOCKED', `Provider Kyzz tidak mengembalikan data yang dapat dibaca (HTTP ${res.status}).`)
    }
    if (data.status === false || !data.result) {
        const detail = String(data.message || data.error || data.msg || '').trim()
        const missingTarget = /(?:user|account|profile|channel|player|username|handle|repost|video).{0,60}(?:not[\s_-]?found|does not exist|tidak ditemukan)|(?:not[\s_-]?found|does not exist|tidak ditemukan).{0,60}(?:user|account|profile|channel|player|username|handle|repost|video)/i.test(detail)
        if (missingTarget) {
            throw new StalkError('NOT_FOUND', detail || 'Target publik tidak ditemukan oleh provider.')
        }
        throw new StalkError('BLOCKED', detail || `Provider Kyzz tidak memberikan hasil valid (HTTP ${res.status}).`)
    }
    if (data.status !== true) {
        throw new StalkError('BLOCKED', 'Format respons provider Kyzz tidak dikenali; hasil tidak dapat diverifikasi.')
    }
    return data
}

function stalkInputUsername(input, platform, hosts, min = 2, max = 30) {
    let value = stripToken(input)
    const link = parseLink(value)
    if (link) {
        if (!hosts.some(host => link.host === host || link.host.endsWith(`.${host}`))) {
            throw new StalkError('INVALID', `Link harus berasal dari ${hosts.join(' atau ')}.`)
        }
        value = link.parts[0] || ''
        if (platform === 'twitter' && ['i','intent'].includes(value.toLowerCase())) {
            throw new StalkError('INVALID', 'Kirim username profil X/Twitter, bukan link intent.')
        }
    }
    value = value.replace(/^@+/, '')
    if (!new RegExp(`^[A-Za-z0-9_.-]{${min},${max}}$`).test(value)) {
        throw new StalkError('INVALID', `Username ${platform} tidak valid.`)
    }
    return value
}

function gameLookupToStalkError(error, gameLabel) {
    if (error instanceof GameLookupError) {
        const code = error.code === 'PROVIDER' ? 'BLOCKED' : error.code
        return new StalkError(code, error.message)
    }
    return new StalkError('BLOCKED', `Pemeriksaan ${gameLabel} gagal: ${error?.message || 'provider error'}`)
}

function sniffImage(buf) {
    if (!buf || buf.length < 12) return ''
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg'
    if (buf[0] === 0x89 && buf.toString('latin1', 1, 4) === 'PNG') return 'image/png'
    if (buf.toString('latin1', 0, 3) === 'GIF') return 'image/gif'
    if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return 'image/webp'
    return ''
}

async function toAvatarDataUri(buffer) {
    const mime = sniffImage(buffer)
    if (!mime) return ''
    if (sharp) {
        try {
            const info = await sharp(buffer, { failOn: 'none' }).metadata()
            const pipeline = sharp(buffer, { failOn: 'none' }).rotate().resize(360, 360, { fit: 'cover' })
            if (info.hasAlpha) {
                const out = await pipeline.png({ compressionLevel: 9 }).toBuffer()
                return `data:image/png;base64,${out.toString('base64')}`
            }
            const out = await pipeline.jpeg({ quality: 84 }).toBuffer()
            return `data:image/jpeg;base64,${out.toString('base64')}`
        } catch {}
    }
    if (buffer.length <= 700 * 1024) return `data:${mime};base64,${buffer.toString('base64')}`
    return ''
}

async function downloadAvatar(url) {
    if (!/^https?:\/\//i.test(String(url || ''))) return ''
    try {
        const res = await request(url, {
            binary: true,
            timeoutMs: 12000,
            headers: { accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5' }
        })
        if (!res.ok || !res.buffer?.length || res.buffer.length > 8 * 1024 * 1024) return ''
        return await toAvatarDataUri(res.buffer)
    } catch {
        return ''
    }
}

async function attachAvatar(data) {
    const candidates = [...new Set((data.avatarCandidates || []).filter(Boolean))].slice(0, 4)
    delete data.avatarCandidates
    data.avatar = ''
    for (const url of candidates) {
        const uri = await downloadAvatar(url)
        if (uri) { data.avatar = uri; break }
    }
    return data
}

function parseLink(raw) {
    let candidate = String(raw || '')
    if (!/^https?:\/\//i.test(candidate) && /^(?:[\w-]+\.)+[a-z]{2,}\//i.test(candidate)) candidate = `https://${candidate}`
    if (!/^https?:\/\//i.test(candidate)) return null
    try {
        const url = new URL(candidate)
        const host = url.hostname.toLowerCase().replace(/^(?:www|m|mobile)\./, '')
        const parts = url.pathname.split('/').filter(Boolean).map(part => {
            try { return decodeURIComponent(part) } catch { return part }
        })
        return { host, parts }
    } catch {
        throw new StalkError('INVALID', 'Link yang dikirim tidak valid.')
    }
}

function stripToken(value) {
    return firstToken(value).replace(/^[<"'“‘(\[]+|[>"'”’)\],;]+$/g, '')
}

function cleanUsername(value, platform = '') {
    const raw = stripToken(value)
    const link = parseLink(raw)
    if (link) {
        const first = link.parts[0] || ''
        if (platform === 'instagram') {
            if (link.host !== 'instagram.com') throw new StalkError('INVALID', 'Link harus berasal dari instagram.com.')
            if (['p', 'reel', 'reels', 'tv', 'stories', 'explore'].includes(first.toLowerCase())) {
                throw new StalkError('INVALID', 'Itu link postingan/story. Kirim username atau link profil Instagram.')
            }
            return first.replace(/^@+/, '')
        }
        if (platform === 'tiktok') {
            if (!/(?:^|\.)tiktok\.com$/.test(link.host) || !first.startsWith('@')) {
                throw new StalkError('INVALID', 'Kirim username TikTok atau link profil berformat tiktok.com/@username (link pendek tidak didukung).')
            }
            return first.replace(/^@+/, '')
        }
        if (platform === 'telegram') {
            if (!['t.me', 'telegram.me', 'telegram.dog'].includes(link.host)) throw new StalkError('INVALID', 'Link harus berasal dari t.me.')
            const name = first === 's' ? (link.parts[1] || '') : first
            if (!name || name.startsWith('+') || name.toLowerCase() === 'joinchat') {
                throw new StalkError('INVALID', 'Link undangan privat tidak bisa diperiksa. Kirim username publik.')
            }
            return name.replace(/^@+/, '')
        }
        return first.replace(/^@+/, '')
    }
    return raw.replace(/^@+/, '').split(/[/?#]/)[0]
}

function extractJsonScript(html, id) {
    const re = new RegExp(`<script[^>]+id=["']${escapeRegExp(id)}["'][^>]*>([\\s\\S]*?)</script>`, 'i')
    const raw = re.exec(html)?.[1]
    if (!raw) return null
    try { return JSON.parse(raw) } catch { return null }
}

function normalizeTikTok(u = {}, s = {}) {
    const pick = (...keys) => { for (const key of keys) if (u[key] !== undefined && u[key] !== null && u[key] !== '') return u[key]; return '' }
    const stat = (...keys) => { for (const key of keys) if (s[key] !== undefined && s[key] !== null && s[key] !== '') return s[key]; return undefined }
    return {
        uniqueId: String(pick('uniqueId', 'unique_id')),
        nickname: String(pick('nickname')),
        signature: String(pick('signature')),
        verified: Boolean(pick('verified')),
        privateAccount: Boolean(pick('privateAccount', 'private_account')),
        createTime: Number(pick('createTime', 'create_time')) || 0,
        region: String(pick('region')),
        avatars: [pick('avatarLarger', 'avatar_larger'), pick('avatarMedium', 'avatar_medium'), pick('avatarThumb', 'avatar_thumb'), pick('avatar')].filter(Boolean).map(String),
        followers: stat('followerCount', 'follower_count'),
        following: stat('followingCount', 'following_count'),
        likes: stat('heartCount', 'heart_count', 'heart', 'diggCount'),
        videos: stat('videoCount', 'video_count', 'aweme_count')
    }
}

async function tiktokFromPage(user) {
    const res = await request(`https://www.tiktok.com/@${encodeURIComponent(user)}`, {
        headers: { accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' }
    })
    if (res.status === 404) throw new StalkError('NOT_FOUND', `Akun TikTok @${user} tidak ditemukan.`)
    if (!res.ok) throw new StalkError('BLOCKED', `TikTok membalas HTTP ${res.status}.`)
    const data = extractJsonScript(res.text, '__UNIVERSAL_DATA_FOR_REHYDRATION__')
    const detail = data?.__DEFAULT_SCOPE__?.['webapp.user-detail']
    if (!detail) throw new StalkError('BLOCKED', 'TikTok menampilkan halaman verifikasi ke server bot.')
    const info = detail.userInfo
    if (!info?.user) {
        if ([10221, 10202, 10201].includes(Number(detail.statusCode))) throw new StalkError('NOT_FOUND', `Akun TikTok @${user} tidak ditemukan.`)
        throw new StalkError('BLOCKED', `TikTok tidak mengembalikan data profil (status ${detail.statusCode ?? 'tidak diketahui'}).`)
    }
    // statsV2 (angka dalam string) melengkapi stats bila ada hitungan yang kosong/disembunyikan di salah satunya.
    const statsV2 = {}
    for (const [key, value] of Object.entries(info.statsV2 || {})) {
        const n = Number(value)
        if (Number.isFinite(n)) statsV2[key] = n
    }
    return normalizeTikTok(info.user, { ...statsV2, ...(info.stats || {}) })
}

async function tiktokFromTikwm(user) {
    const res = await requestJson(`https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(user)}`)
    if (!res.json) throw new StalkError('BLOCKED', 'Provider cadangan TikTok tidak memberi respons yang valid.')
    if (Number(res.json.code) !== 0 || !res.json.data?.user) {
        const message = String(res.json.msg || '')
        if (/not\s+exist|does\s+not\s+exist|not\s+found|unique\s*id/i.test(message)) {
            throw new StalkError('NOT_FOUND', `Akun TikTok @${user} tidak ditemukan.`)
        }
        throw new StalkError('BLOCKED', `Provider cadangan TikTok menolak permintaan${message ? ` (${message})` : ''}.`)
    }
    return normalizeTikTok(res.json.data.user, res.json.data.stats || {})
}

async function tiktokFromDeline(user) {
    const base = String(globalThis.APIs?.deline || 'https://api.deline.web.id').replace(/\/+$/, '')
    const endpoint = `${base}/stalker/ttstalk?username=${encodeURIComponent(user)}`
    const res = await requestJson(endpoint, { timeoutMs: 12000 })
    if (!res.ok || !res.json || typeof res.json !== 'object') {
        throw new StalkError('BLOCKED', `Provider TikTok cadangan (Deline) tidak memberi respons valid${res.status ? ` (HTTP ${res.status})` : ''}.`)
    }

    const body = res.json
    if (!body.status || !body.result || typeof body.result !== 'object') {
        const message = String(body.message || body.msg || body.result?.message || '').trim()
        if (/\b(user|account|profile)\b.{0,30}\b(not found|does not exist|not exist)\b|\b(not found|does not exist)\b.{0,30}\b(user|account|profile)\b/i.test(message)) {
            throw new StalkError('NOT_FOUND', `Akun TikTok @${user} tidak ditemukan.`)
        }
        throw new StalkError('BLOCKED', `Provider TikTok cadangan (Deline) gagal memvalidasi profil${message ? ` (${message})` : ''}.`)
    }

    const userInfo = body.result.user
    if (!userInfo || typeof userInfo !== 'object') {
        throw new StalkError('BLOCKED', 'Provider TikTok cadangan tidak menyertakan data user yang dapat diverifikasi.')
    }
    const profile = normalizeTikTok(userInfo, body.result.stats || {})
    if (!profile.uniqueId) {
        throw new StalkError('BLOCKED', 'Provider TikTok cadangan tidak menyertakan username hasil.')
    }
    if (profile.uniqueId.toLowerCase() !== user.toLowerCase()) {
        throw new StalkError('BLOCKED', 'Username dari provider TikTok cadangan tidak cocok dengan permintaan.')
    }
    return profile
}

function tiktokComplete(profile) {
    return [profile.followers, profile.following, profile.likes, profile.videos].every(value => !isBlank(value))
}

// Satu provider kadang mengirim profil tanpa sebagian hitungan; lengkapi dari provider lain, jangan timpa yang sudah ada.
function mergeTikTok(base, extra) {
    const merged = { ...base }
    for (const key of ['nickname', 'signature', 'region']) if (!merged[key] && extra[key]) merged[key] = extra[key]
    if (!merged.createTime && extra.createTime) merged.createTime = extra.createTime
    for (const key of ['followers', 'following', 'likes', 'videos']) {
        if (isBlank(merged[key]) && !isBlank(extra[key])) merged[key] = extra[key]
    }
    merged.verified = Boolean(merged.verified || extra.verified)
    merged.privateAccount = Boolean(merged.privateAccount || extra.privateAccount)
    merged.avatars = [...new Set([...(merged.avatars || []), ...(extra.avatars || [])])]
    return merged
}

async function stalkTikTok(input) {
    const user = cleanUsername(input, 'tiktok')
    if (!/^[A-Za-z0-9._]{2,24}$/.test(user)) throw new StalkError('INVALID', 'Username TikTok tidak valid (2–24 karakter: huruf, angka, titik, underscore).')

    let profile = null
    const problems = []
    const explicitNotFound = []
    for (const source of [tiktokFromPage, tiktokFromTikwm, tiktokFromDeline]) {
        try {
            const result = await source(user)
            if (!result?.uniqueId || result.uniqueId.toLowerCase() !== user.toLowerCase()) {
                problems.push('provider tidak mengembalikan username yang cocok')
                continue
            }
            profile = profile ? mergeTikTok(profile, result) : result
            if (tiktokComplete(profile)) break
        } catch (error) {
            if (error?.code === 'NOT_FOUND') explicitNotFound.push(error.message)
            else problems.push(error?.message || 'gagal')
        }
    }
    if (!profile) {
        if (explicitNotFound.length === 3 && problems.length === 0) {
            throw new StalkError('NOT_FOUND', `Akun TikTok @${user} tidak ditemukan menurut seluruh provider yang diperiksa.`)
        }
        throw new StalkError('BLOCKED', `TikTok tidak bisa dibaca dari server bot saat ini (${[...problems, ...explicitNotFound].join('; ')}).`)
    }

    const stats = [
        ['Followers', numOr(profile.followers)],
        ['Following', numOr(profile.following)],
        ['Likes', numOr(profile.likes)],
        ['Videos', numOr(profile.videos)]
    ]
    if (profile.createTime) stats.push(['Akun dibuat', fmtDate(profile.createTime) || NA])
    if (profile.region) stats.push(['Wilayah', profile.region])

    const handle = profile.uniqueId || user
    return {
        incomplete: !tiktokComplete(profile),
        platform: 'tiktok', platformName: 'TikTok', username: handle,
        displayName: profile.nickname || handle,
        verified: profile.verified,
        badges: profile.privateAccount ? ['Akun privat'] : [],
        avatarCandidates: profile.avatars,
        bio: profile.signature || 'Tidak ada bio.',
        stats,
        url: `https://www.tiktok.com/@${handle}`,
        note: 'Data diambil dari halaman profil publik TikTok dan sudah dicocokkan dengan username yang dicari.'
    }
}

function instagramCookie() {
    const raw = String(global.stalkConfig?.instagramCookie || '').trim()
    if (!raw) return ''
    return raw.includes('=') ? raw : `sessionid=${raw}`
}

async function instagramFromApi(user) {
    const cookie = instagramCookie()
    const res = await requestJson(`https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(user)}`, {
        headers: {
            'x-ig-app-id': '936619743392459',
            'x-requested-with': 'XMLHttpRequest',
            accept: '*/*',
            referer: `https://www.instagram.com/${user}/`,
            ...(cookie ? { cookie } : {})
        }
    })
    if (res.status === 404) throw new StalkError('NOT_FOUND', `Akun Instagram @${user} tidak ditemukan.`)
    if (!res.json) throw new StalkError('BLOCKED', `Instagram meminta login (HTTP ${res.status}).`)
    if (res.ok && res.json?.data && res.json.data.user === null) throw new StalkError('NOT_FOUND', `Akun Instagram @${user} tidak ditemukan.`)
    const u = res.json?.data?.user
    if (!u) throw new StalkError('BLOCKED', `Instagram menolak permintaan dari server bot (HTTP ${res.status}).`)
    if (String(u.username || '').toLowerCase() !== user.toLowerCase()) throw new StalkError('BLOCKED', 'Username hasil Instagram tidak cocok dengan yang dicari.')
    return {
        username: String(u.username),
        fullName: String(u.full_name || ''),
        bio: String(u.biography || ''),
        verified: Boolean(u.is_verified),
        isPrivate: Boolean(u.is_private),
        isBusiness: Boolean(u.is_business_account || u.is_professional_account),
        category: String(u.category_name || ''),
        externalUrl: String(u.external_url || ''),
        avatars: [u.profile_pic_url_hd, u.profile_pic_url].filter(Boolean).map(String),
        followers: u.edge_followed_by?.count,
        following: u.edge_follow?.count,
        posts: u.edge_owner_to_timeline_media?.count,
        exact: true
    }
}

async function instagramFromBackupApi(user) {
    const apiKey = String(global.stalkConfig?.instagramFallbackApiKey || global.xeryuuApiKeys?.instagramFallbackApiKey || '').trim()
    if (!apiKey) return null

    const url = new URL('https://api.inscrape.dev/v1/instagram/profile')
    url.searchParams.set('handle', user)
    const res = await requestJson(url.toString(), { headers: { 'x-api-key': apiKey } })
    if (res.status === 401) throw new StalkError('CONFIG', 'API key cadangan Instagram ditolak. Periksa INSTASCRAPE_API_KEY di settings.js.')
    if (res.status === 402) throw new StalkError('CONFIG', 'Kuota/credit API cadangan Instagram habis. Periksa saldo provider InScrape.')
    if (!res.ok) throw new StalkError('BLOCKED', `Provider cadangan Instagram membalas HTTP ${res.status}.`)

    const p = res.json?.data?.profile || res.json?.profile || null
    if (!p) throw new StalkError('BLOCKED', 'Provider cadangan Instagram tidak mengembalikan profil yang dapat diverifikasi.')
    const handle = String(p.username || p.handle || '').trim()
    if (!handle || handle.toLowerCase() !== user.toLowerCase()) {
        throw new StalkError('BLOCKED', 'Username dari provider cadangan Instagram tidak cocok dengan yang dicari.')
    }
    const links = Array.isArray(p.bio_links) ? p.bio_links : []
    return {
        username: handle,
        fullName: String(p.full_name || p.fullName || ''),
        bio: String(p.biography || p.bio || ''),
        verified: Boolean(p.is_verified ?? p.verified),
        isPrivate: Boolean(p.is_private ?? p.private),
        isBusiness: Boolean(p.is_business_account ?? p.isBusiness),
        category: String(p.category || p.category_name || ''),
        externalUrl: String(p.external_url || p.externalUrl || links.find(item => item?.url)?.url || ''),
        avatars: [p.profile_pic_url_hd, p.profile_pic_url, p.avatar_url].filter(Boolean).map(String),
        followers: p.follower_count ?? p.followers,
        following: p.following_count ?? p.following,
        posts: p.media_count ?? p.posts_count ?? p.posts,
        exact: true
    }
}

function parseInstagramOgDescription(description) {
    const count = '([\\d.,]+\\s?[KkMmBb]?(?:rb|jt|m)?)'
    const re = new RegExp(`${count}\\s+(?:Followers?|Pengikut),\\s*${count}\\s+(?:Following|Mengikuti),\\s*${count}\\s+(?:Posts?|Postingan|Kiriman)`, 'i')
    const m = re.exec(description)
    const bio = /on Instagram:\s*["“]([\s\S]*)["”]\s*$/i.exec(description)?.[1] || ''
    return { followers: m?.[1], following: m?.[2], posts: m?.[3], bio: decodeHtml(bio) }
}

async function instagramFromHtml(user) {
    const cookie = instagramCookie()
    const res = await request(`https://www.instagram.com/${encodeURIComponent(user)}/`, {
        headers: { accept: 'text/html,application/xhtml+xml', ...(cookie ? { cookie } : {}) }
    })
    if (res.status === 404) throw new StalkError('NOT_FOUND', `Akun Instagram @${user} tidak ditemukan.`)
    if (!res.ok) throw new StalkError('BLOCKED', `Instagram membalas HTTP ${res.status}.`)
    const title = meta(res.text, 'og:title')
    const description = meta(res.text, 'og:description')
    const handle = /\(@([A-Za-z0-9._]+)\)/.exec(title)?.[1]
    if (!handle) throw new StalkError('BLOCKED', 'Instagram menampilkan halaman login, data profil tidak terbaca.')
    if (handle.toLowerCase() !== user.toLowerCase()) throw new StalkError('BLOCKED', 'Username hasil Instagram tidak cocok dengan yang dicari.')
    const counts = parseInstagramOgDescription(description)
    return {
        username: handle,
        fullName: title.replace(/\s*\(@[^)]*\).*$/s, '').trim(),
        bio: counts.bio,
        verified: false,
        isPrivate: false,
        isBusiness: false,
        category: '',
        externalUrl: '',
        avatars: [meta(res.text, 'og:image')].filter(Boolean),
        followers: counts.followers,
        following: counts.following,
        posts: counts.posts,
        exact: false
    }
}

const IG_COUNTS = ['followers', 'following', 'posts']
const igHas = value => !isBlank(value)

function withExactCounts(result) {
    const exactCounts = {}
    for (const key of IG_COUNTS) exactCounts[key] = result.exact === true && igHas(result[key])
    return { ...result, exactCounts }
}

// Gabungkan hasil beberapa sumber: angka eksak mengalahkan angka bulat/singkat, nilai kosong diisi dari sumber lain.
function mergeInstagram(base, extra) {
    const merged = { ...base, exactCounts: { ...(base.exactCounts || {}) } }
    for (const key of IG_COUNTS) {
        if (!igHas(extra[key])) continue
        const extraExact = extra.exact === true
        if (!igHas(merged[key]) || (extraExact && merged.exactCounts[key] !== true)) {
            merged[key] = extra[key]
            merged.exactCounts[key] = extraExact
        }
    }
    for (const key of ['fullName', 'bio', 'category', 'externalUrl']) if (!merged[key] && extra[key]) merged[key] = extra[key]
    merged.avatars = [...new Set([...(merged.avatars || []), ...(extra.avatars || [])])]
    if (extra.exact === true && merged.exact !== true) merged.isPrivate = extra.isPrivate
    merged.verified = Boolean(merged.verified || extra.verified)
    merged.isBusiness = Boolean(merged.isBusiness || extra.isBusiness)
    merged.exact = Boolean(merged.exact || extra.exact)
    return merged
}

async function stalkInstagram(input) {
    const user = cleanUsername(input, 'instagram')
    if (!/^(?!.*\.\.)[A-Za-z0-9._]{1,30}$/.test(user)) throw new StalkError('INVALID', 'Username Instagram tidak valid (maks 30 karakter: huruf, angka, titik, underscore).')

    let profile = null
    const problems = []
    const sources = [instagramFromApi, instagramFromHtml]
    let backupConfigError = null
    if (String(global.stalkConfig?.instagramFallbackApiKey || global.xeryuuApiKeys?.instagramFallbackApiKey || '').trim()) {
        sources.push(instagramFromBackupApi)
    }
    const notFound = []
    for (const source of sources) {
        try {
            const result = await source(user)
            if (!result) continue
            profile = profile ? mergeInstagram(profile, result) : withExactCounts(result)
            if (IG_COUNTS.every(key => igHas(profile[key]) && profile.exactCounts[key])) break
        } catch (error) {
            // "Tidak ditemukan" dari satu sumber belum cukup bukti: sumber lain mungkin hanya terblokir.
            if (error?.code === 'NOT_FOUND') { notFound.push(error.message); continue }
            if (error?.code === 'CONFIG') backupConfigError = error
            problems.push(error?.message || 'gagal')
        }
    }
    if (!profile) {
        if (notFound.length && !problems.length) throw new StalkError('NOT_FOUND', notFound[0])
        if (notFound.length) problems.push(`${notFound[0]} (belum terkonfirmasi sumber lain)`)
        if (backupConfigError) throw backupConfigError
        const backupHint = String(global.stalkConfig?.instagramFallbackApiKey || global.xeryuuApiKeys?.instagramFallbackApiKey || '').trim()
            ? ''
            : ' Tambahkan INSTASCRAPE_API_KEY (opsional, provider berkuota) pada settings.js untuk mengaktifkan sumber cadangan berbeda.'
        throw new StalkError('BLOCKED', `Instagram membatasi akses dari server bot (${problems.join('; ')}).${backupHint}`)
    }

    const igCount = key => igHas(profile[key]) ? (profile.exactCounts?.[key] ? numOr(profile[key]) : String(profile[key])) : NA
    const stats = [
        ['Followers', igCount('followers')],
        ['Following', igCount('following')],
        ['Posts', igCount('posts')]
    ]
    if (profile.exact) stats.push(['Tipe akun', profile.isPrivate ? 'Privat' : 'Publik'])
    if (profile.category) stats.push(['Kategori', profile.category])
    if (profile.externalUrl) stats.push(['Link bio', profile.externalUrl.replace(/^https?:\/\//i, '').slice(0, 40)])

    const badges = []
    if (profile.isPrivate) badges.push('Akun privat')
    if (profile.isBusiness) badges.push('Akun bisnis')
    return {
        incomplete: IG_COUNTS.some(key => !igHas(profile[key])),
        platform: 'instagram', platformName: 'Instagram', username: profile.username,
        displayName: profile.fullName || profile.username,
        verified: profile.verified,
        badges,
        avatarCandidates: profile.avatars,
        bio: profile.bio || (profile.exact ? 'Tidak ada bio.' : 'Bio tidak tersedia dari sumber ini.'),
        stats,
        url: `https://www.instagram.com/${profile.username}/`,
        note: profile.exact
            ? 'Data diambil dari profil publik Instagram dan sudah dicocokkan dengan username yang dicari.'
            : 'Instagram membatasi detail profil; jumlah di atas berasal dari metadata publik dan dibulatkan (mis. 1,2M).'
    }
}

function firstNumber(text) {
    const m = /([\d][\d\s\u00a0\u202f.,]*)/.exec(String(text || ''))
    if (!m) return ''
    return m[1].replace(/[^\d]/g, '')
}

async function stalkTelegram(input) {
    const user = cleanUsername(input, 'telegram')
    if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(user)) throw new StalkError('INVALID', 'Username Telegram tidak valid (5–32 karakter, diawali huruf, hxeryuu-ai huruf/angka/underscore).')

    const res = await request(`https://t.me/${encodeURIComponent(user)}`, { headers: { accept: 'text/html,application/xhtml+xml' } })
    if (res.status === 404) throw new StalkError('NOT_FOUND', `Username Telegram @${user} tidak ditemukan.`)
    if (!res.ok) throw new StalkError('BLOCKED', `Telegram membalas HTTP ${res.status}.`)
    const html = res.text
    if (!/tgme_/.test(html)) throw new StalkError('BLOCKED', 'Format halaman Telegram tidak dikenali / diblokir.')

    const title = htmlToText(/<div class="tgme_page_title[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(html)?.[1] || '')
    const extra = htmlToText(/<div class="tgme_page_extra[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(html)?.[1] || '')
    const description = htmlToText(/<div class="tgme_page_description[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(html)?.[1] || '')
    const photo = decodeHtml(/<img[^>]+class="tgme_page_photo_image"[^>]+src="([^"]+)"/i.exec(html)?.[1] || /<img[^>]+src="([^"]+)"[^>]+class="tgme_page_photo_image"/i.exec(html)?.[1] || '')
    const button = htmlToText(/<a[^>]+class="tgme_action_button_new[^"]*"[^>]*>([\s\S]*?)<\/a>/i.exec(html)?.[1] || '')

    const genericTitle = /^Telegram:\s*(Contact|Join|Launch|View)\b/i.test(title)
    const genericDescription = /you can contact\s+@\S+\s+right away/i.test(description)
    if (!title || genericTitle || (!extra && !photo && (!description || genericDescription))) {
        throw new StalkError('NOT_FOUND', `Username Telegram @${user} tidak ditemukan atau bukan profil publik.`)
    }

    let type = 'User / Bot'
    const stats = [['Username', `@${user}`]]
    if (/subscriber/i.test(extra)) {
        type = 'Channel'
        stats.push(['Subscribers', numOr(firstNumber(extra.split(/subscriber/i)[0]))])
    } else if (/member/i.test(extra)) {
        type = 'Grup'
        stats.push(['Members', numOr(firstNumber(extra.split(/member/i)[0]))])
        const online = /([\d][\d\s\u00a0\u202f.,]*)\s*online/i.exec(extra)?.[1]
        if (online) stats.push(['Online', numOr(firstNumber(online))])
    } else if (/start bot|open bot|launch/i.test(button)) {
        type = 'Bot'
    }
    stats.unshift(['Tipe', type])

    return {
        platform: 'telegram', platformName: 'Telegram', username: `@${user}`,
        displayName: title, verified: false,
        badges: [],
        avatarCandidates: [photo],
        bio: genericDescription ? 'Tidak ada deskripsi publik.' : (description || 'Tidak ada deskripsi publik.'),
        stats,
        url: `https://t.me/${user}`,
        note: 'Hanya profil publik Telegram yang bisa diperiksa (nama, bio, foto, jumlah anggota); chat privat tidak diakses.'
    }
}

function walkJson(root, visitor, limit = 300000) {
    const stack = [root]
    let seen = 0
    while (stack.length && seen < limit) {
        const node = stack.pop()
        seen += 1
        if (node === null || typeof node !== 'object') continue
        if (visitor(node) === true) return node
        if (Array.isArray(node)) { for (let i = node.length - 1; i >= 0; i--) stack.push(node[i]) }
        else { for (const value of Object.values(node)) stack.push(value) }
    }
    return null
}

function parseYtInitialData(html) {
    const m = /ytInitialData\s*=\s*(\{[\s\S]*?\})\s*;\s*<\/script>/.exec(html)
    if (!m) return null
    try { return JSON.parse(m[1]) } catch { return null }
}

function parseYouTubeInput(raw) {
    const text = stripToken(raw) === '' ? '' : normalizeInput(raw)
    if (!text) throw new StalkError('INVALID', 'Masukkan @handle, nama channel, atau link channel YouTube.')
    const link = parseLink(stripToken(text))
    if (link) {
        const isYoutube = link.host === 'youtube.com' || link.host === 'music.youtube.com'
        if (link.host === 'youtu.be' || (isYoutube && ['watch', 'shorts', 'live', 'playlist', 'embed'].includes((link.parts[0] || '').toLowerCase()))) {
            throw new StalkError('INVALID', 'Itu link video/playlist. Kirim @handle atau link channel (youtube.com/@nama).')
        }
        if (!isYoutube) throw new StalkError('INVALID', 'Link harus berasal dari youtube.com.')
        const first = link.parts[0] || ''
        if (first.startsWith('@')) return { kind: 'handle', value: first.slice(1) }
        if (first.toLowerCase() === 'channel' && link.parts[1]) return { kind: 'channel', value: link.parts[1] }
        if (['user', 'c'].includes(first.toLowerCase()) && link.parts[1]) return { kind: first.toLowerCase(), value: link.parts[1] }
        throw new StalkError('INVALID', 'Link channel YouTube tidak dikenali. Gunakan format youtube.com/@nama.')
    }
    const single = stripToken(text)
    if (/^UC[A-Za-z0-9_-]{22}$/.test(single)) return { kind: 'channel', value: single }
    if (text.startsWith('@')) return { kind: 'handle', value: single.replace(/^@+/, '') }
    return { kind: 'name', value: text.replace(/^@+/, '') }
}

function youtubeUrlFor(kind, value) {
    if (kind === 'handle') return `https://www.youtube.com/@${encodeURIComponent(value)}`
    if (kind === 'channel') return `https://www.youtube.com/channel/${encodeURIComponent(value)}`
    return `https://www.youtube.com/${kind}/${encodeURIComponent(value)}`
}

async function fetchYouTubeChannel(url) {
    const res = await request(`${url}${url.includes('?') ? '&' : '?'}hl=en`, {
        headers: { cookie: 'CONSENT=PENDING+987; SOCS=CAI', accept: 'text/html,application/xhtml+xml' }
    })
    if (res.status === 404) throw new StalkError('NOT_FOUND', 'Channel YouTube tidak ditemukan.')
    if (!res.ok) throw new StalkError('BLOCKED', `YouTube membalas HTTP ${res.status}.`)
    if (/consent\.youtube\.com/i.test(res.url)) throw new StalkError('BLOCKED', 'YouTube menampilkan halaman persetujuan cookie ke server bot.')

    const html = res.text
    const data = parseYtInitialData(html)
    const ogTitle = meta(html, 'og:title')
    if (!data && !ogTitle) throw new StalkError('BLOCKED', 'Halaman channel YouTube tidak terbaca.')

    const channelMeta = data ? (walkJson(data, node => node.channelMetadataRenderer && typeof node.channelMetadataRenderer === 'object') || {}).channelMetadataRenderer : null
    const texts = []
    if (data) {
        walkJson(data, node => {
            if (Array.isArray(node.metadataParts)) {
                for (const part of node.metadataParts) {
                    const content = part?.text?.content
                    if (typeof content === 'string' && content.trim()) texts.push(content.trim())
                }
            }
            return false
        })
    }

    const name = String(channelMeta?.title || ogTitle || '').trim()
    if (!name || /^(404|not found)/i.test(name)) throw new StalkError('NOT_FOUND', 'Channel YouTube tidak ditemukan.')

    const subscribersText = texts.find(t => /\b(subscribers?|pelanggan)\b/i.test(t)) || ''
    const videosText = texts.find(t => /\bvideos?\b/i.test(t)) || ''
    const legacySubs = /"subscriberCountText"\s*:\s*\{[^}]*?"simpleText"\s*:\s*"([^"]+)"/.exec(html)?.[1] || ''
    const handle = texts.find(t => /^@[\w.-]+$/.test(t)) || (/"canonicalBaseUrl"\s*:\s*"\/(@[^"]+)"/.exec(html)?.[1] || '')
    const channelId = String(channelMeta?.externalId || /<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/.exec(html)?.[1] || /"channelId"\s*:\s*"(UC[\w-]{22})"/.exec(html)?.[1] || '')
    const thumbs = Array.isArray(channelMeta?.avatar?.thumbnails) ? channelMeta.avatar.thumbnails.map(t => t?.url).filter(Boolean) : []
    const header = data ? (walkJson(data, node => node.pageHeaderViewModel || node.c4TabbedHeaderRenderer) || {}) : {}
    const headerNode = header.pageHeaderViewModel || header.c4TabbedHeaderRenderer
    const verified = headerNode ? /BADGE_STYLE_TYPE_VERIFIED(?!_ARTIST)|CHECK_CIRCLE_THICK|"VERIFIED"/.test(JSON.stringify(headerNode)) : false

    let subscribers = (subscribersText || legacySubs).replace(/\s*(subscribers?|pelanggan)\s*$/i, '').trim()
    let videos = videosText.replace(/\s*videos?\s*$/i, '').trim()
    if (!subscribers || !videos) {
        const about = await youtubeCountsFromAbout(channelId)
        subscribers = subscribers || about.subscribers
        videos = videos || about.videos
    }

    return {
        name,
        handle,
        channelId,
        description: String(channelMeta?.description || meta(html, 'og:description') || '').trim(),
        subscribers,
        videos,
        avatars: [meta(html, 'og:image'), ...thumbs.reverse()].filter(Boolean),
        verified,
        url: channelId ? `https://www.youtube.com/channel/${channelId}` : url.replace(/\?.*$/, '')
    }
}

const ytText = value => typeof value === 'string' ? value : String(value?.content || value?.simpleText || value?.runs?.map?.(run => run?.text || '').join('') || '')

// Halaman /about memuat aboutChannelViewModel milik channel itu sendiri (aman dari salah-atribusi ke channel lain).
async function youtubeCountsFromAbout(channelId) {
    if (!/^UC[\w-]{22}$/.test(channelId || '')) return { subscribers: '', videos: '' }
    try {
        const res = await request(`https://www.youtube.com/channel/${channelId}/about?hl=en`, {
            headers: { cookie: 'CONSENT=PENDING+987; SOCS=CAI', accept: 'text/html,application/xhtml+xml' }
        })
        if (!res.ok || /consent\.youtube\.com/i.test(res.url)) return { subscribers: '', videos: '' }
        const data = parseYtInitialData(res.text)
        const about = data ? walkJson(data, node => node.aboutChannelViewModel && typeof node.aboutChannelViewModel === 'object')?.aboutChannelViewModel : null
        if (!about) return { subscribers: '', videos: '' }
        return {
            subscribers: ytText(about.subscriberCountText).replace(/\s*(subscribers?|pelanggan)\s*$/i, '').trim(),
            videos: ytText(about.videoCountText).replace(/\s*videos?\s*$/i, '').trim()
        }
    } catch {
        return { subscribers: '', videos: '' }
    }
}

const normalizeName = value => String(value || '').toLowerCase().replace(/[^a-z0-9\u00c0-\uffff]/g, '')

async function stalkYouTube(input) {
    const target = parseYouTubeInput(input)
    let channel = null
    let blocked = null
    const tried = []

    const attempt = async url => {
        tried.push(url)
        try { channel = await fetchYouTubeChannel(url) } catch (error) {
            if (error?.code !== 'NOT_FOUND') blocked = error
        }
    }

    if (target.kind !== 'name') {
        await attempt(youtubeUrlFor(target.kind, target.value))
    } else if (/^[A-Za-z0-9._-]{3,30}$/.test(target.value)) {
        await attempt(youtubeUrlFor('handle', target.value))
    }

    let suggestions = []
    if (!channel && target.kind === 'name' && yts) {
        try {
            const search = await yts({ query: target.value, hl: 'id', gl: 'ID' })
            const list = Array.isArray(search?.channels) ? search.channels : []
            suggestions = list.slice(0, 3).map(item => String(item?.name || '').trim()).filter(Boolean)
            const wanted = normalizeName(target.value)
            const hit = list.find(item => normalizeName(item?.name) === wanted)
            if (hit) await attempt(String(hit.url || hit.link || '').replace('://youtube.com', '://www.youtube.com'))
        } catch {}
    }

    if (!channel) {
        if (blocked) throw new StalkError(blocked.code === 'NETWORK' ? 'NETWORK' : 'BLOCKED', blocked.message)
        const hint = suggestions.length ? ` Mungkin maksud Anda: ${suggestions.join(', ')} (kirim sebagai @handle).` : ''
        throw new StalkError('NOT_FOUND', `Channel YouTube "${target.value}" tidak ditemukan.${hint}`)
    }

    const stats = [
        ['Subscribers', channel.subscribers || NA],
        ['Video', channel.videos || NA]
    ]
    const ytIncomplete = !channel.subscribers || !channel.videos
    if (channel.handle) stats.push(['Handle', channel.handle])
    if (channel.channelId) stats.push(['Channel ID', channel.channelId])

    return {
        incomplete: ytIncomplete,
        platform: 'youtube', platformName: 'YouTube', username: channel.handle || channel.name,
        displayName: channel.name, verified: channel.verified,
        badges: [],
        avatarCandidates: channel.avatars,
        bio: channel.description || 'Channel ini tidak mencantumkan deskripsi.',
        stats,
        url: channel.url,
        note: 'Data diambil dari halaman channel publik YouTube. Jumlah subscriber ditampilkan YouTube dalam bentuk singkat/dibulatkan.'
    }
}

function robloxHttpError(res) {
    if (res.status === 429) return new StalkError('BLOCKED', 'Roblox membatasi jumlah permintaan (rate limit). Coba lagi sebentar.')
    return new StalkError('BLOCKED', `Roblox membalas HTTP ${res.status}.`)
}

async function robloxCount(userId, kind) {
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const res = await requestJson(`https://friends.roblox.com/v1/users/${userId}/${kind}/count`, { timeoutMs: 10000, retries: 0 })
            if (res.ok && Number.isFinite(Number(res.json?.count))) return res.json.count
            if (res.status !== 429 && res.status < 500) return undefined
        } catch {}
        await sleep(700 * (attempt + 1))
    }
    return undefined
}

async function robloxAvatar(userId) {
    const url = `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${encodeURIComponent(userId)}&size=420x420&format=Png&isCircular=false`
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const res = await requestJson(url, { timeoutMs: 10000 })
            const item = res.json?.data?.[0]
            if (item?.state === 'Completed' && item.imageUrl) return String(item.imageUrl)
            if (item?.state !== 'Pending') return ''
        } catch {
            return ''
        }
        await new Promise(resolve => setTimeout(resolve, 1200))
    }
    return ''
}

async function stalkRoblox(input) {
    let token = stripToken(input)
    const link = parseLink(token)
    if (link) {
        if (!/(?:^|\.)roblox\.com$/.test(link.host)) throw new StalkError('INVALID', 'Link harus berasal dari roblox.com.')
        token = link.parts[0]?.toLowerCase() === 'users' ? (link.parts[1] || '') : ''
    }
    token = token.replace(/^@+/, '')
    if (!token) throw new StalkError('INVALID', 'Masukkan username, User ID, atau link profil Roblox.')

    let profile = null
    if (/^\d{1,19}$/.test(token)) {
        const res = await requestJson(`https://users.roblox.com/v1/users/${token}`)
        if (res.status === 200 && res.json?.id) profile = res.json
        else if (![400, 404].includes(res.status)) throw robloxHttpError(res)
    }
    if (!profile) {
        if (!/^[A-Za-z0-9_]{3,20}$/.test(token)) throw new StalkError('INVALID', 'Username Roblox tidak valid (3–20 karakter: huruf, angka, underscore).')
        const lookup = await requestJson('https://users.roblox.com/v1/usernames/users', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ usernames: [token], excludeBannedUsers: false })
        })
        if (!lookup.json) throw robloxHttpError(lookup)
        const hit = lookup.json?.data?.[0]
        if (!hit?.id) throw new StalkError('NOT_FOUND', `User Roblox "${token}" tidak ditemukan.`)
        const detail = await requestJson(`https://users.roblox.com/v1/users/${hit.id}`)
        if (!(detail.status === 200 && detail.json?.id)) throw robloxHttpError(detail)
        profile = detail.json
    }

    const userId = String(profile.id)
    const [friends, followers, followings, avatar] = await Promise.all([
        robloxCount(userId, 'friends'),
        robloxCount(userId, 'followers'),
        robloxCount(userId, 'followings'),
        robloxAvatar(userId)
    ])

    return {
        incomplete: [friends, followers, followings].some(isBlank),
        platform: 'roblox', platformName: 'Roblox', username: String(profile.name || token),
        displayName: String(profile.displayName || profile.name || token),
        verified: Boolean(profile.hasVerifiedBadge),
        badges: profile.isBanned ? ['Banned'] : [],
        avatarCandidates: [avatar],
        bio: String(profile.description || '').trim() || 'Tidak ada deskripsi.',
        stats: [
            ['User ID', userId],
            ['Dibuat', fmtDate(profile.created) || NA],
            ['Teman', numOr(friends)],
            ['Followers', numOr(followers)],
            ['Following', numOr(followings)],
            ['Status', profile.isBanned ? 'Banned' : 'Aktif']
        ],
        url: `https://www.roblox.com/users/${userId}/profile`,
        note: 'Data diambil dari API publik Roblox.'
    }
}

function githubToken() {
    return String(global.stalkConfig?.githubToken || process.env.GITHUB_TOKEN || '').trim()
}

async function stalkGitHub(input) {
    let user = stripToken(input)
    const link = parseLink(user)
    if (link) {
        if (link.host !== 'github.com') throw new StalkError('INVALID', 'Link harus berasal dari github.com.')
        user = link.parts[0] || ''
    }
    user = user.replace(/^@+/, '')
    if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37})$/.test(user) || user.endsWith('-')) {
        throw new StalkError('INVALID', 'Username GitHub tidak valid.')
    }
    const res = await requestJson(`https://api.github.com/users/${encodeURIComponent(user)}`, {
        timeoutMs: 12000,
        headers: {
            accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28',
            ...(githubToken() ? { authorization: `Bearer ${githubToken()}` } : {})
        }
    })
    if (res.status === 404) throw new StalkError('NOT_FOUND', `Akun GitHub "${user}" tidak ditemukan.`)
    if (res.status === 403 || res.status === 429) throw new StalkError('BLOCKED', `GitHub membatasi permintaan API (rate limit).${githubToken() ? '' : ' Isi stalkConfig.githubToken atau env GITHUB_TOKEN di settings.js untuk kuota jauh lebih besar.'} Coba lagi nanti.`)
    if (!res.ok || !res.json?.login) throw new StalkError('BLOCKED', `GitHub membalas HTTP ${res.status}; profil belum dapat diverifikasi.`)
    if (String(res.json.login).toLowerCase() !== user.toLowerCase()) throw new StalkError('BLOCKED', 'Username GitHub dari respons tidak cocok dengan pencarian.')
    const p = res.json
    return {
        platform: 'github', platformName: 'GitHub', username: p.login,
        displayName: String(p.name || p.login), verified: false, badges: [],
        avatarCandidates: [p.avatar_url],
        bio: String(p.bio || '').trim() || 'Tidak ada bio publik.',
        stats: [
            ['Username', `@${p.login}`], ['User ID', String(p.id)],
            ['Repositori publik', numOr(p.public_repos)], ['Gists publik', numOr(p.public_gists)],
            ['Followers', numOr(p.followers)], ['Following', numOr(p.following)],
            ['Lokasi', p.location || NA], ['Perusahaan', p.company || NA],
            ['Bergabung', fmtDate(p.created_at) || NA]
        ],
        url: p.html_url || `https://github.com/${p.login}`,
        note: 'Data profil publik dari GitHub REST API. Email, data privat, dan repositori privat tidak diminta.'
    }
}

async function stalkJkt48(input) {
    const query = normalizeInput(input).trim()
    if (!/^[A-Za-z0-9 ._'’-]{2,40}$/.test(query)) throw new StalkError('INVALID', 'Nama member JKT48 tidak valid.')
    const data = await requestKyzzStalker('/api/stalker/jkt', { username: query })
    const r = data.result
    if (!r || typeof r !== 'object' || !pickText(r, 'name', 'fullname', 'full_name')) {
        throw new StalkError('BLOCKED', 'Provider JKT48 tidak mengembalikan profil yang dapat dibaca.')
    }
    const name = pickText(r, 'name', 'fullname', 'full_name')
    const nickname = pickText(r, 'nickname', 'nick', 'panggilan')
    const queryKey = normalizeName(query)
    const candidateKeys = [name, pickText(r, 'fullname', 'full_name'), nickname].map(normalizeName).filter(Boolean)
    if (queryKey && !candidateKeys.some(value => value.includes(queryKey) || queryKey.includes(value))) {
        throw new StalkError('BLOCKED', 'Nama member yang dikembalikan provider tidak cocok dengan pencarian. Hasil dibatalkan.')
    }
    const team = pickText(r, 'team', 'tim')
    const generation = pickText(r, 'generation', 'gen', 'generasi')
    const birthRaw = pickText(r, 'birthdate', 'birthday', 'birth_date', 'tanggal_lahir')
    const horoscope = pickText(r, 'horoscope', 'zodiac', 'horoskop')
    return {
        incomplete: [nickname, team, generation, birthRaw, horoscope].some(value => !value),
        platform: 'jkt48', platformName: 'JKT48', username: query,
        displayName: name, verified: false, badges: [],
        avatarCandidates: [pick(r, 'picture', 'avatar', 'image', 'photo')],
        bio: `Nama panggilan: ${nickname || NA}\nTeam: ${team || NA}\nGenerasi: ${generation || NA}`,
        stats: [
            ['Nama', name], ['Panggilan', nickname || NA], ['Team', team || NA],
            ['Generasi', generation || NA], ['Tanggal lahir', birthRaw ? birthRaw.split('T')[0] : NA],
            ['Horoskop', horoscope || NA]
        ],
        url: 'https://jkt48.com/',
        note: 'Data profil publik dari provider Kyzz. Hasil mengikuti nama yang dikembalikan provider dan dapat berubah.'
    }
}

async function stalkNpm(input) {
    const user = stripToken(input).replace(/^@/, '')
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,38}$/.test(user)) throw new StalkError('INVALID', 'Username npm tidak valid.')
    const url = new URL('https://registry.npmjs.org/-/v1/search')
    url.searchParams.set('text', `maintainer:${user}`)
    url.searchParams.set('size', '20')
    const res = await requestJson(url.toString(), { timeoutMs: 12000 })
    if (res.status === 429) throw new StalkError('BLOCKED', 'npm registry membatasi permintaan. Coba lagi nanti.')
    if (!res.ok || !Array.isArray(res.json?.objects)) throw new StalkError('BLOCKED', `npm registry membalas HTTP ${res.status}; daftar paket belum dapat diverifikasi.`)
    const packages = res.json.objects
        .map(item => item?.package)
        .filter(pkg => pkg?.name && Array.isArray(pkg.maintainers) && pkg.maintainers.some(m => String(m?.username || '').toLowerCase() === user.toLowerCase()))
        .slice(0, 10)
    if (!packages.length) throw new StalkError('NOT_FOUND', `Tidak ada paket publik npm yang dikembalikan untuk maintainer "${user}". Ini tidak membuktikan akun npm tidak ada; akun mungkin belum memiliki paket publik.`)
    const totalPackages = Math.max(packages.length, Number.isFinite(Number(res.json.total)) ? Number(res.json.total) : 0)
    const list = packages.map((pkg, i) => `${i + 1}. ${pkg.name}${pkg.version ? ` (v${pkg.version})` : ''}${pkg.description ? ` — ${String(pkg.description).replace(/\s+/g, ' ').slice(0, 100)}` : ''}`)
    return {
        platform: 'npm', platformName: 'npm', username: user,
        displayName: `npm maintainer: ${user}`, verified: false, badges: [],
        avatarCandidates: [],
        bio: [...list, ...(totalPackages > packages.length ? [`… dan ${fmtInt(totalPackages - packages.length)} paket lainnya`] : [])].join('\n'),
        stats: [['Username', user], ['Paket publik yang ditemukan', fmtInt(totalPackages) || String(packages.length)]],
        url: `https://www.npmjs.com/~${encodeURIComponent(user)}`,
        note: 'Daftar paket publik yang mengidentifikasi username ini sebagai maintainer di npm registry. Email atau data akun privat tidak ditampilkan.'
    }
}

// Waktu pembuatan akun Discord bisa dihitung pasti dari snowflake ID (selalu akurat, tidak bergantung provider).
function discordCreatedFromId(id) {
    try {
        const ms = Number((BigInt(id) >> 22n) + 1420070400000n)
        return fmtDate(new Date(ms).toISOString())
    } catch {
        return ''
    }
}

async function stalkDiscord(input) {
    const id = stripToken(input)
    if (!/^\d{17,20}$/.test(id)) throw new StalkError('INVALID', 'Masukkan Discord User ID (17–20 digit).')
    const data = await requestKyzzStalker('/api/stalker/discord', { id })
    const r = data.result
    const username = pickText(r || {}, 'username', 'user_name', 'name')
    const globalName = pickText(r || {}, 'global_name', 'globalName', 'display_name', 'displayName')
    if (!r || typeof r !== 'object' || !(username || globalName)) {
        throw new StalkError('BLOCKED', 'Provider Discord tidak mengembalikan username yang dapat diverifikasi.')
    }
    if (r.id && String(r.id) !== id) throw new StalkError('BLOCKED', 'Discord ID dari respons provider tidak cocok. Hasil dibatalkan.')
    const badgesRaw = pick(r, 'badges', 'public_flags_array', 'flags')
    const badgeList = Array.isArray(badgesRaw)
        ? badgesRaw.map(item => String(item?.name ?? item)).filter(Boolean)
        : String(badgesRaw || '').split(',').map(item => item.trim()).filter(Boolean)
    const created = pickText(r, 'created', 'created_at', 'createdAt', 'creation_date') || discordCreatedFromId(id)
    return {
        platform: 'discord', platformName: 'Discord', username: username || id,
        displayName: globalName || username || id, verified: false, badges: badgeList.slice(0, 8),
        avatarCandidates: [pick(r, 'avatar', 'avatar_url', 'avatarURL', 'avatarUrl')],
        bio: pickText(r, 'bio', 'about') || 'Tidak ada bio publik yang diberikan provider.',
        stats: [['User ID', id], ['Username', username || NA], ['Dibuat', created || NA], ['Badges', badgeList.length ? badgeList.join(', ') : NA]],
        url: `https://discord.com/users/${id}`,
        note: 'Hanya metadata profil Discord yang dikembalikan provider untuk ID publik; tidak mengakses DM, server privat, atau data akun privat.'
    }
}

async function stalkPinterest(input) {
    const user = stalkInputUsername(input, 'Pinterest', ['pinterest.com'], 2, 30)
    const data = await requestKyzzStalker('/api/stalker/pinterest', { username: user })
    const r = data.result
    const returnedUser = String(data.username || r.username || user).replace(/^@/, '')
    if (returnedUser.toLowerCase() !== user.toLowerCase()) throw new StalkError('BLOCKED', 'Username Pinterest dari respons provider tidak cocok dengan pencarian.')
    const followers = pick(r, 'followers', 'follower_count', 'followers_count', 'followerCount', 'stats.followers')
    const following = pick(r, 'following', 'following_count', 'followingCount', 'stats.following')
    const pins = pick(r, 'pins', 'pinCount', 'pin_count', 'pins_count', 'stats.pins')
    return {
        incomplete: [followers, following, pins].some(isBlank),
        platform: 'pinterest', platformName: 'Pinterest', username: returnedUser,
        displayName: pickText(r, 'name', 'fullName', 'full_name', 'display_name') || returnedUser,
        verified: Boolean(pick(r, 'verified', 'isVerified', 'is_verified')), badges: [],
        avatarCandidates: [pick(r, 'avatar', 'image', 'profile_image', 'image_large_url')],
        bio: pickText(r, 'about', 'bio', 'description') || 'Tidak ada bio publik.',
        stats: [['Username', `@${returnedUser}`], ['Followers', numOr(followers)], ['Following', numOr(following)], ['Pins', numOr(pins)]],
        url: `https://www.pinterest.com/${encodeURIComponent(returnedUser)}/`,
        note: 'Data profil publik yang disediakan provider pihak ketiga. Nilai yang tidak disediakan tidak dibuat-buat.'
    }
}

async function stalkTwitter(input) {
    const user = stalkInputUsername(input, 'X/Twitter', ['x.com', 'twitter.com'], 1, 30)
    const data = await requestKyzzStalker('/api/stalker/twitter', { username: user })
    const p = data.result.profile || data.result
    const returnedUser = String(p.handle || p.username || p.screen_name || data.username || user).replace(/^@/, '')
    if (returnedUser.toLowerCase() !== user.toLowerCase()) throw new StalkError('BLOCKED', 'Handle X/Twitter dari respons provider tidak cocok dengan pencarian.')
    const followers = pick(p, 'followers', 'followers_count', 'followersCount', 'follower_count', 'stats.followers', 'public_metrics.followers_count')
    const following = pick(p, 'following', 'friends_count', 'following_count', 'followingCount', 'stats.following', 'public_metrics.following_count')
    const verified = Boolean(pick(p, 'isVerified', 'verified', 'is_verified', 'is_blue_verified', 'isBlueVerified'))
    return {
        incomplete: [followers, following].some(isBlank),
        platform: 'twitter', platformName: 'X / Twitter', username: returnedUser,
        displayName: pickText(p, 'name', 'displayName', 'display_name') || returnedUser, verified, badges: verified ? ['Verified'] : [],
        avatarCandidates: [pick(p, 'avatar', 'profileImage', 'profile_image_url_https', 'profile_image_url', 'profile_pic')],
        bio: pickText(p, 'bio', 'description') || 'Tidak ada bio publik.',
        stats: [['Handle', `@${returnedUser}`], ['Followers', numOr(followers)], ['Following', numOr(following)], ['Lokasi', pickText(p, 'location', 'loc') || NA], ['Verified', verified ? 'Ya' : 'Tidak']],
        url: `https://x.com/${encodeURIComponent(returnedUser)}`,
        note: 'Data profil publik X/Twitter dari provider pihak ketiga; bukan akses ke pesan atau aktivitas privat.'
    }
}

async function stalkTikTokRepost(input) {
    const user = stalkInputUsername(input, 'TikTok', ['tiktok.com'], 2, 24)
    const data = await requestKyzzStalker('/api/stalker/tiktok-repost', { username: user })
    const results = Array.isArray(data.result) ? data.result : (Array.isArray(data.result?.items) ? data.result.items : null)
    if (!results) throw new StalkError('BLOCKED', 'Format daftar repost TikTok dari provider tidak dikenali.')
    const lines = results.slice(0, 5).map((item, i) => {
        const title = String(item?.title || item?.desc || 'Video repost').replace(/\s+/g, ' ').slice(0, 110)
        const url = String(item?.url || item?.videoUrl || '').trim()
        return `${i + 1}. ${title}${url ? ` — ${url}` : ''}`
    })
    return {
        platform: 'tiktok', platformName: 'TikTok Repost', username: user,
        displayName: `Repost @${user}`, verified: false, badges: [],
        avatarCandidates: [],
        bio: lines.length ? lines.join('\n') : 'Provider tidak menemukan data repost publik.',
        stats: [['Username', `@${user}`], ['Repost yang dikembalikan', String(results.length)]],
        url: `https://www.tiktok.com/@${encodeURIComponent(user)}`,
        note: 'Hanya item repost publik yang dikembalikan provider. Daftar dapat berubah dan mungkin dibatasi oleh platform.'
    }
}

async function stalkFreeFire(input) {
    const id = stripToken(input)
    try {
        const result = await lookupGameNickname('ff', id)
        return {
            platform: 'freefire', platformName: 'Free Fire', username: result.nickname,
            displayName: result.nickname, verified: true, badges: [],
            avatarCandidates: [],
            bio: 'Nickname akun berhasil divalidasi melalui layanan pengecekan akun game.',
            stats: [['Player ID', result.id], ['Nickname', result.nickname], ['Status', 'ID ditemukan'], ['Game', result.game]],
            url: 'https://ff.garena.com/',
            note: 'Validasi nickname oleh Isan Nickname API yang mendokumentasikan lookup berbasis Codashop; bukan endpoint resmi Garena. Cakupan yang didokumentasikan: Indonesia/SEA.'
        }
    } catch (error) {
        throw gameLookupToStalkError(error, 'Free Fire')
    }
}

async function stalkGenshin(input) {
    const id = stripToken(input)
    try {
        const result = await lookupGameNickname('gi', id)
        return {
            platform: 'genshin', platformName: 'Genshin Impact', username: result.nickname,
            displayName: result.nickname, verified: true, badges: [],
            avatarCandidates: [],
            bio: 'Nickname pemain berhasil ditemukan melalui layanan validasi game.',
            stats: [['UID', result.id], ['Nickname', result.nickname], ['Status', 'UID ditemukan'], ['Game', result.game]],
            url: 'https://genshin.hoyoverse.com/',
            note: 'Pemeriksaan nickname oleh layanan pihak ketiga. Ini hanya memastikan UID mengembalikan nama, bukan membuka data akun privat.'
        }
    } catch (error) {
        throw gameLookupToStalkError(error, 'Genshin Impact')
    }
}

async function stalkRobloxSearch(input) {
    const keyword = normalizeInput(input).trim()
    if (!/^[A-Za-z0-9_ .-]{3,40}$/.test(keyword)) throw new StalkError('INVALID', 'Masukkan nama/username Roblox (3–40 karakter).')
    const url = new URL('https://users.roblox.com/v1/users/search')
    url.searchParams.set('keyword', keyword)
    url.searchParams.set('limit', '10')
    const res = await requestJson(url.toString(), { timeoutMs: 12000 })
    if (res.status === 429 || res.status === 403) throw new StalkError('BLOCKED', 'Roblox membatasi pencarian. Coba lagi nanti.')
    if (!res.ok || !Array.isArray(res.json?.data)) throw new StalkError('BLOCKED', `Roblox search API membalas HTTP ${res.status}.`)
    const matches = res.json.data.slice(0, 8).filter(item => item?.id && item?.name)
    if (!matches.length) throw new StalkError('NOT_FOUND', `Tidak ada akun Roblox publik yang cocok dengan "${keyword}".`)
    return {
        platform: 'roblox', platformName: 'Roblox Search', username: keyword,
        displayName: `Hasil pencarian: ${keyword}`, verified: false, badges: [],
        avatarCandidates: [],
        bio: matches.map((item, index) => `${index + 1}. ${item.name}${item.displayName && item.displayName !== item.name ? ` (${item.displayName})` : ''} — User ID: ${item.id}`).join('\n'),
        stats: [['Kata kunci', keyword], ['Hasil yang ditampilkan', String(matches.length)]],
        url: 'https://www.roblox.com/search/users',
        note: 'Hasil pencarian dari API publik Roblox. Periksa username dan User ID secara manual sebelum transaksi.'
    }
}

async function stalkMlbb(input) {
    const parts = normalizeInput(input).split(/[|\s:]+/).filter(Boolean)
    const gameId = String(parts[0] || '')
    const zoneId = String(parts[1] || '')
    if (!gameId || !zoneId) {
        throw new StalkError('INVALID', 'Format MLBB: .stalkml <User ID> <Zone ID> (contoh: .stalkml 1264042367 15139).')
    }
    try {
        const result = await lookupGameNickname('ml', gameId, zoneId)
        return {
            platform: 'mlbb', platformName: 'Mobile Legends', username: result.nickname,
            displayName: result.nickname, verified: true, badges: [],
            avatarCandidates: [],
            bio: 'Nickname akun berhasil ditemukan melalui layanan validasi ID game.',
            stats: [['User ID', result.id], ['Zone ID', result.server], ['Nickname', result.nickname], ['Status', 'ID dan Zone ditemukan'], ['Game', result.game]],
            url: 'https://www.mobilelegends.com/',
            note: 'Validasi nickname oleh Isan Nickname API yang mendokumentasikan lookup berbasis Codashop; bukan endpoint resmi Moonton. Cakupan yang didokumentasikan: Indonesia/SEA.'
        }
    } catch (error) {
        throw gameLookupToStalkError(error, 'Mobile Legends')
    }
}

const HANDLERS = Object.freeze({ youtube: stalkYouTube, instagram: stalkInstagram, tiktok: stalkTikTok, mlbb: stalkMlbb, freefire: stalkFreeFire, ff: stalkFreeFire, genshin: stalkGenshin, github: stalkGitHub, discord: stalkDiscord, pinterest: stalkPinterest, twitter: stalkTwitter, tiktokrepost: stalkTikTokRepost, jkt48: stalkJkt48, npm: stalkNpm, 'roblox-search': stalkRobloxSearch, roblox: stalkRoblox, telegram: stalkTelegram })

function cacheGet(key) {
    const hit = resultCache.get(key)
    if (!hit) return null
    return Date.now() - hit.at <= CACHE_TTL_MS ? hit.data : null
}

function cacheGetStale(key) {
    const hit = resultCache.get(key)
    if (!hit || Date.now() - hit.at > CACHE_STALE_TTL_MS) return null
    const checkedAt = new Date(hit.at).toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short'
    })
    return {
        ...hit.data,
        note: `${hit.data.note || ''}\n⚠️ Cadangan cache: provider sedang bermasalah, jadi data terakhir yang berhasil diambil (${checkedAt} WIB) ditampilkan. Data ini mungkin sudah berubah.`
    }
}

// Hasil yang datanya belum lengkap (provider sedang tersendat) tidak disimpan ke cache supaya percobaan
// berikutnya mengambil ulang. Nilai yang kosong dilengkapi dari hasil lengkap terakhir bila masih ada.
function fillMissingFromCache(data, hit) {
    if (!hit || Date.now() - hit.at > CACHE_STALE_TTL_MS || !Array.isArray(data.stats) || !Array.isArray(hit.data?.stats)) return
    const previous = new Map(hit.data.stats.filter(row => Array.isArray(row)).map(row => [String(row[0]), row[1]]))
    let filled = 0
    data.stats = data.stats.map(row => {
        if (!Array.isArray(row) || row[1] !== NA) return row
        const old = previous.get(String(row[0]))
        if (old === undefined || old === NA) return row
        filled += 1
        return [row[0], old]
    })
    if (filled) {
        const checkedAt = new Date(hit.at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })
        data.note = `${data.note || ''}\n⚠️ ${filled} nilai belum bisa diambil sekarang dan diisi dari data lengkap terakhir (${checkedAt} WIB).`.trim()
    }
}

function cacheSet(key, data) {
    if (!resultCache.has(key) && resultCache.size >= CACHE_MAX) {
        resultCache.delete(resultCache.keys().next().value)
    }
    resultCache.set(key, { at: Date.now(), data })
}

function isRateLimitError(error) {
    return /(?:\b429\b|rate.?limit|terlalu banyak permintaan|membatasi jumlah permintaan)/i.test(String(error?.message || ''))
}

async function stalk(platform, query) {
    const key = String(platform || '').toLowerCase().trim()
    const handler = HANDLERS[key]
    if (!handler) throw new StalkError('INVALID', `Platform stalk tidak dikenal: ${platform}`)

    const normalizedQuery = normalizeInput(query)
    const cacheKey = `${key}:${normalizedQuery.toLowerCase()}`
    const cached = cacheGet(cacheKey)
    if (cached) return cached

    const existing = inFlightStalks.get(cacheKey)
    if (existing) return existing

    const now = Date.now()
    const providerUntil = providerCooldowns.get(key) || 0
    const failed = failureCache.get(cacheKey)
    const stale = cacheGetStale(cacheKey)
    if (providerUntil > now || (failed && now - failed.at < FAILURE_COOLDOWN_MS)) {
        if (stale) return stale
        const remaining = Math.max(1, Math.ceil(((providerUntil > now ? providerUntil : failed.at + FAILURE_COOLDOWN_MS) - now) / 1000))
        throw new StalkError('BLOCKED', `Provider ${key} sedang dijeda ${remaining} detik untuk mencegah permintaan berulang saat rate limit/gangguan. Coba lagi setelah jeda.`)
    }

    const task = (async () => {
        try {
            const data = await handler(query)
            await attachAvatar(data)
            const incomplete = data.incomplete === true
            delete data.incomplete
            if (incomplete) fillMissingFromCache(data, resultCache.get(cacheKey))
            else cacheSet(cacheKey, data)
            failureCache.delete(cacheKey)
            providerCooldowns.delete(key)
            return data
        } catch (error) {
            const code = String(error?.code || 'BLOCKED')
            if (code === 'BLOCKED' || code === 'NETWORK') {
                const failedAt = Date.now()
                if (!failureCache.has(cacheKey) && failureCache.size >= CACHE_MAX * 2) {
                    failureCache.delete(failureCache.keys().next().value)
                }
                failureCache.set(cacheKey, { at: failedAt, code, message: String(error?.message || 'Provider gagal merespons.') })
                if (isRateLimitError(error)) providerCooldowns.set(key, failedAt + PROVIDER_COOLDOWN_MS)
                const fallback = cacheGetStale(cacheKey)
                if (fallback) return fallback
            }
            throw error
        }
    })()

    inFlightStalks.set(cacheKey, task)
    try {
        return await task
    } finally {
        if (inFlightStalks.get(cacheKey) === task) inFlightStalks.delete(cacheKey)
    }
}

function formatStalkError(error, label = 'profil') {
    const message = String(error?.message || '').trim()
    switch (error?.code) {
        case 'NOT_FOUND': return `❌ ${message}`
        case 'INVALID': return `⚠️ ${message}`
        case 'CONFIG': return `⚙️ ${message}`
        case 'BLOCKED':
        case 'NETWORK':
            return `⚠️ Data ${label} belum bisa diambil.\n${message}\n\nIni bukan berarti akunnya tidak ada — server sumber sedang membatasi/gagal merespons. Coba lagi beberapa saat lagi.`
        default:
            return `Gagal mengambil data ${label}.\n${message || 'Terjadi kesalahan yang tidak terduga.'}`
    }
}

function renderPage(data) {
    const template = fs.readFileSync(PAGE_FILE, 'utf8')
    if (!template.includes(PLACEHOLDER)) throw new Error('Template richstalk tidak memiliki placeholder bootstrap.')
    return template.replace(PLACEHOLDER, () => safeJson(data))
}

async function sendRichStalk(conn, chat, platform, query) {
    const data = await stalk(platform, query)
    return sendRichHtmlDocument(conn, chat, {
        html: renderPage(data),
        title: `Xeryuu Stalk • ${data.displayName || data.username}`,
        cooldownKey: `stalk:${platform}`,
        withVerification: false
    })
}

export default {
    stalk, sendRichStalk, formatStalkError, renderPage, StalkError,
    stalkYouTube, stalkInstagram, stalkTikTok, stalkMlbb, stalkFreeFire, stalkGenshin, stalkGitHub, stalkDiscord, stalkPinterest, stalkTwitter, stalkTikTokRepost, stalkJkt48, stalkNpm, stalkRobloxSearch, stalkRoblox, stalkTelegram,
    _internal: {
        meta, decodeHtml, cleanUsername, normalizeInput, parseInstagramOgDescription,
        parseYouTubeInput, toAvatarDataUri,
        clearCache: () => { resultCache.clear(); failureCache.clear(); providerCooldowns.clear(); inFlightStalks.clear() },
        cacheSize: () => resultCache.size,
        setTestDependencies: (deps = {}) => {
            if (typeof deps.fetch === 'function') fetch = deps.fetch
            if (typeof deps.ytSearch === 'function') yts = deps.ytSearch
            if (typeof deps.sharp === 'function') sharp = deps.sharp
            if (typeof deps.sendRichHtmlDocument === 'function') sendRichHtmlDocument = deps.sendRichHtmlDocument
        }
    }
}
