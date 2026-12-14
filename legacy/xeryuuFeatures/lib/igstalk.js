/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const axios = require('axios')

const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36'
const DEFAULT_APIS = ['https://api.vreden.web.id/api/igstalk?username=', 'https://api.deline.web.id/stalker/igstalk']
const CACHE = new Map(), CACHE_MS = 10 * 60 * 1000, CACHE_STALE_MS = 24 * 60 * 60 * 1000
const IN_FLIGHT = new Map(), FAILURES = new Map(), PROVIDER_COOLDOWNS = new Map()
const FAILURE_COOLDOWN_MS = 20 * 1000, PROVIDER_COOLDOWN_MS = 30 * 1000
const MAX_CACHE = 60

const apis = () => [...(Array.isArray(global.igstalkApis) ? global.igstalkApis : []), ...DEFAULT_APIS]

function cleanUser(s) {
  let t = String(s || '').trim()
  const m = t.match(/instagram\.com\/(?:_u\/)?([a-z0-9._]+)/i)
  if (m) t = m[1]
  t = t.replace(/^@+/, '').replace(/[/?#].*$/, '').toLowerCase()
  return /^[a-z0-9._]{1,30}$/.test(t) ? t : ''
}

function find(o, keys, depth = 0) {
  if (!o || typeof o !== 'object' || depth > 3) return undefined
  for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k]
  for (const c of ['result', 'data', 'user', 'profile', 'graphql', 'info']) {
    if (o[c] && typeof o[c] === 'object') { const r = find(o[c], keys, depth + 1); if (r !== undefined) return r }
  }
  return undefined
}
function toNum(v) {
  if (v === null || v === undefined || v === '') return null
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v === 'object') return v.count !== undefined ? toNum(v.count) : null
  const m = String(v).trim().toLowerCase().replace(/\s/g, '').match(/^([\d.,]+)(k|rb|m|jt|b)?$/)
  if (!m) return null
  if (!m[2]) { const n = parseInt(m[1].replace(/[.,]/g, ''), 10); return Number.isFinite(n) ? n : null }
  const n = parseFloat(m[1].replace(',', '.')); if (!Number.isFinite(n)) return null
  return Math.round(n * ({ k: 1e3, rb: 1e3, m: 1e6, jt: 1e6, b: 1e9 })[m[2]])
}
const toBool = (v) => v === true || v === 1 || /^(true|1|yes|ya)$/i.test(String(v))
const str = (v) => (v === undefined || v === null) ? '' : String(v).trim()

function normalize(raw, username) {
  const f = (...k) => find(raw, k)
  const p = {
    username: str(f('username', 'user_name', 'userName')) || username,
    fullName: str(f('fullName', 'full_name', 'name', 'nickname')),
    bio: str(f('biography', 'bio', 'description', 'about')),
    avatar: str(f('profile_pic_url_hd', 'avatar', 'profilePic', 'profile_pic_url', 'profilePicUrl', 'profile_picture', 'pp', 'image')),
    followers: toNum(f('followers', 'follower_count', 'followersCount', 'edge_followed_by')),
    following: toNum(f('following', 'following_count', 'followingCount', 'edge_follow')),
    posts: toNum(f('posts', 'post_count', 'postsCount', 'media_count', 'edge_owner_to_timeline_media')),
    verified: toBool(f('isVerified', 'is_verified', 'verified')),
    private: toBool(f('isPrivate', 'is_private', 'private')),
    business: toBool(f('isBusiness', 'is_business', 'is_business_account', 'isBusinessAccount')),
    category: str(f('category', 'category_name', 'business_category_name')),
    link: str(f('external_url', 'externalUrl', 'website', 'url')),
    id: str(f('id', 'pk', 'user_id')),
  }
  p.url = 'https://www.instagram.com/' + p.username
  const hasData = p.fullName || p.bio || p.followers !== null || p.posts !== null || p.avatar
  return hasData ? p : null
}

function analyze(p) {
  const a = { tier: '-', ratio: null, ratioNote: '', score: 0, notes: [], tags: [], mentions: [], emails: [], links: [] }
  const fl = p.followers
  if (fl !== null) a.tier = fl >= 1e6 ? 'Mega (1 jt+)' : fl >= 5e5 ? 'Makro (500 rb+)' : fl >= 1e5 ? 'Tengah (100 rb+)' : fl >= 1e4 ? 'Mikro (10 rb+)' : fl >= 1e3 ? 'Nano (1 rb+)' : 'Akun kecil (<1 rb)'
  if (fl !== null && p.following !== null) {
    a.ratio = p.following ? +(fl / p.following).toFixed(2) : null
    a.ratioNote = p.following === 0 ? 'Tidak mengikuti siapa pun' : a.ratio >= 10 ? 'Jauh lebih banyak diikuti daripada mengikuti, ciri akun publik/tokoh' : a.ratio >= 1.5 ? 'Pengikut lebih banyak dari yang diikuti' : a.ratio >= 0.8 ? 'Seimbang, ciri akun pribadi biasa' : 'Mengikuti lebih banyak dari pengikut, ciri akun yang masih tumbuh'
  }
  const parts = [[p.avatar ? 1 : 0, 'Foto profil', 20], [p.fullName ? 1 : 0, 'Nama lengkap', 15], [p.bio ? 1 : 0, 'Bio', 25], [p.link ? 1 : 0, 'Tautan luar', 15], [(p.posts || 0) > 0 ? 1 : 0, 'Sudah ada postingan', 15], [(p.verified || p.business) ? 1 : 0, 'Terverifikasi / bisnis', 10]]
  a.score = parts.reduce((s, x) => s + (x[0] ? x[2] : 0), 0)
  for (const x of parts) if (!x[0]) a.notes.push('Belum ada: ' + x[1].toLowerCase())
  if (p.private) a.notes.push('Akun privat: postingan hanya terlihat oleh pengikut')
  if (p.posts !== null && fl !== null && p.posts > 0) a.notes.push(`Rata-rata ${Math.round(fl / p.posts).toLocaleString('id-ID')} pengikut per postingan`)
  const bio = p.bio || ''
  a.tags = [...new Set((bio.match(/#[\p{L}\p{N}_]+/gu) || []))].slice(0, 12)
  a.mentions = [...new Set((bio.match(/(?<![\w.])@[a-z0-9._]{2,30}/gi) || []))].slice(0, 8)
  a.emails = [...new Set((bio.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) || []))].slice(0, 4)
  a.links = [...new Set([...(bio.match(/https?:\/\/[^\s]+/g) || []), p.link].filter(Boolean))].slice(0, 5)
  return a
}

async function avatarBuffer(url) {
  if (!url || !/^https?:\/\//i.test(url)) return null
  try {
    const r = await axios.get(url, { responseType: 'arraybuffer', timeout: 9000, maxContentLength: 8 * 1024 * 1024, headers: { 'User-Agent': UA, Referer: 'https://www.instagram.com/' }, validateStatus: s => s === 200 })
    return Buffer.from(r.data)
  } catch { return null }
}
async function avatarDataUri(buf) {
  if (!buf) return ''
  try {
    const out = await require('sharp')(buf).resize(160, 160, { fit: 'cover' }).jpeg({ quality: 68 }).toBuffer()
    return 'data:image/jpeg;base64,' + out.toString('base64')
  } catch { return buf.length < 60000 ? 'data:image/jpeg;base64,' + buf.toString('base64') : '' }
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))
const hasCounts = (p) => p.followers !== null && p.following !== null && p.posts !== null

// Hasil satu provider sering tanpa sebagian hitungan; lengkapi dari provider lain tanpa menimpa nilai yang sudah ada.
function mergeProfile(base, extra) {
  const out = { ...base }
  for (const k of ['followers', 'following', 'posts']) if (out[k] === null && extra[k] !== null) out[k] = extra[k]
  for (const k of ['fullName', 'bio', 'avatar', 'category', 'link', 'id']) if (!out[k] && extra[k]) out[k] = extra[k]
  out.verified = Boolean(out.verified || extra.verified)
  out.business = Boolean(out.business || extra.business)
  return out
}

// Gangguan sesaat (koneksi putus / 5xx) diulang sekali supaya akun yang ada tidak dianggap gagal.
async function getWithRetry(url, config) {
  for (let attempt = 0; ; attempt++) {
    try {
      const r = await axios.get(url, config)
      if (r.status >= 502 && r.status <= 504 && attempt === 0) { await sleep(600); continue }
      return r
    } catch (e) {
      const transient = /ECONNRESET|ETIMEDOUT|ECONNABORTED|EAI_AGAIN|socket hang up/i.test(String(e?.code || e?.message)) || (e?.response?.status >= 500)
      if (attempt > 0 || !transient) throw e
      await sleep(600)
    }
  }
}

const candidates = (base, u) => {
  if (base.includes('{u}')) return [base.replace('{u}', encodeURIComponent(u))]
  if (/=$/.test(base)) return [base + encodeURIComponent(u)]
  const sep = base.includes('?') ? '&' : '?'
  return [`${sep}username=${encodeURIComponent(u)}`, `${sep}user=${encodeURIComponent(u)}`, `${sep}q=${encodeURIComponent(u)}`, `${sep}url=${encodeURIComponent('https://www.instagram.com/' + u)}`].map(x => base + x)
}
async function fetchInScrape(username) {
  const apiKey = String(global.stalkConfig?.instagramFallbackApiKey || global.xeryuuApiKeys?.instagramFallbackApiKey || '').trim()
  if (!apiKey) return null

  const url = 'https://api.inscrape.dev/v1/instagram/profile'
  const response = await axios.get(url, {
    params: { handle: username, include_highlights: false, include_posts: false },
    timeout: 15000,
    headers: { 'User-Agent': UA, Accept: 'application/json', 'x-api-key': apiKey },
    validateStatus: status => status < 600
  })
  const data = response.data || {}
  if (response.status === 401) throw new Error('API key cadangan Instagram ditolak. Periksa INSTASCRAPE_API_KEY di settings.js.')
  if (response.status === 402) throw new Error('Credit API cadangan Instagram habis/limit tercapai. Periksa saldo provider InScrape.')
  if (response.status === 404) throw new Error('Endpoint InScrape tidak ditemukan. Periksa provider cadangan Instagram.')
  if (response.status === 429) throw new Error('Provider cadangan Instagram sedang rate limit (HTTP 429).')
  if (response.status >= 500) throw new Error(`Provider cadangan Instagram gagal (HTTP ${response.status}).`)
  if (!response.status || response.status < 200 || response.status >= 300 || data.success === false) {
    throw new Error(data.message || data.error || `Provider cadangan Instagram menolak permintaan (HTTP ${response.status || 'unknown'}).`)
  }
  const profile = data.data?.profile || data.profile || null
  if (!profile) {
    const error = new Error('Akun Instagram tidak ditemukan pada provider cadangan.')
    error.noStaleFallback = true
    throw error
  }
  if (String(profile.username || '').toLowerCase() !== username.toLowerCase()) {
    throw new Error('Username dari provider cadangan Instagram tidak cocok dengan yang dicari.')
  }
  const normalized = normalize({ data: { profile: {
    ...profile,
    external_url: profile.external_url || profile.bio_links?.[0]?.url || ''
  } } }, username)
  if (!normalized) throw new Error('Provider cadangan Instagram tidak mengembalikan data profil yang valid.')
  normalized.provider = 'InScrape (cadangan)'
  return normalized
}

async function fetchRaw(username) {
  let lastErr = null
  let best = null
  for (const base of apis()) {
    for (const url of candidates(base, username)) {
      const host = (() => { try { return new URL(url).host } catch { return '' } })()
      const cooldownUntil = host ? (PROVIDER_COOLDOWNS.get(host) || 0) : 0
      if (cooldownUntil > Date.now()) {
        lastErr = new Error(`Provider ${host} dijeda setelah rate limit.`)
        continue
      }
      try {
        const r = await getWithRetry(url, { timeout: 12000, headers: { 'User-Agent': UA, Accept: 'application/json' }, validateStatus: s => s < 500 })
        const data = r.data
        if (r.status === 429) {
          if (host) PROVIDER_COOLDOWNS.set(host, Date.now() + PROVIDER_COOLDOWN_MS)
          lastErr = new Error(`Provider ${host || 'Instagram'} membalas HTTP 429.`)
          continue
        }
        if (r.status >= 400) { lastErr = new Error((data && (data.message || data.msg || data.error)) || `Permintaan ditolak (HTTP ${r.status})`); continue }
        if (data && (data.status === false || data.success === false)) { lastErr = new Error(data.message || data.msg || 'Akun tidak ditemukan'); break }
        const p = normalize(data, username)
        if (p) {
          // Jangan terima profil milik akun lain.
          const returned = str(find(data, ['username', 'user_name', 'userName'])).replace(/^@/, '').toLowerCase()
          if (returned && returned !== username.toLowerCase()) { lastErr = new Error('Username dari provider tidak cocok dengan yang dicari.'); continue }
          best = best ? mergeProfile(best, p) : p
          if (hasCounts(best)) return best
          break // belum lengkap: coba provider berikutnya untuk melengkapi
        }
        lastErr = new Error('Provider tidak mengembalikan data akun ini (belum tentu akunnya tidak ada)'); break
      } catch (e) { lastErr = e; break }
    }
  }

  try {
    const backup = await fetchInScrape(username)
    if (backup) best = best ? mergeProfile(best, backup) : backup
  } catch (error) {
    if (!best) {
      lastErr = new Error(`${lastErr?.message || 'Provider utama gagal'}; cadangan: ${error?.message || error}`)
      if (error?.noStaleFallback === true) lastErr.noStaleFallback = true
      if (error?.code) lastErr.code = error.code
    }
  }
  if (best) return best

  const finalError = new Error(lastErr && /timeout|ENOTFOUND|ECONN|socket/i.test(lastErr.message || '') ? 'Server data Instagram sedang tidak bisa dihubungi, coba lagi sebentar lagi' : (lastErr && lastErr.message) || 'Gagal mengambil data')
  if (lastErr?.noStaleFallback === true) finalError.noStaleFallback = true
  if (lastErr?.code) finalError.code = lastErr.code
  throw finalError
}

async function lookup(username, { withAvatar = true } = {}) {
  const key = username + (withAvatar ? ':a' : '')
  const now = Date.now()
  const hit = CACHE.get(key)
  if (hit && now - hit.t < CACHE_MS) return hit.v
  if (IN_FLIGHT.has(key)) return IN_FLIGHT.get(key)

  const failed = FAILURES.get(key)
  if (failed && now < failed.until) {
    if (!failed.noStaleFallback && hit && now - hit.t < CACHE_STALE_MS) {
      return { ...hit.v, cacheStale: true, cacheUpdatedAt: hit.t }
    }
    const error = new Error(failed.message)
    if (failed.noStaleFallback) error.noStaleFallback = true
    throw error
  }

  const task = (async () => {
    try {
      const p = await fetchRaw(username)
      p.partial = !hasCounts(p)
      p.a = analyze(p)
      p.avatarBuf = withAvatar ? await avatarBuffer(p.avatar) : null
      p.avatarUri = withAvatar ? await avatarDataUri(p.avatarBuf) : ''
      p.takenAt = Date.now()
      p.cacheStale = false
      // Hasil yang hitungannya belum lengkap tidak disimpan, supaya permintaan berikutnya mengambil ulang.
      if (!p.partial) CACHE.set(key, { t: p.takenAt, v: p })
      FAILURES.delete(key)
      while (CACHE.size > MAX_CACHE) CACHE.delete(CACHE.keys().next().value)
      return p
    } catch (error) {
      FAILURES.set(key, { until: Date.now() + FAILURE_COOLDOWN_MS, message: error?.message || 'Gagal mengambil data Instagram.', noStaleFallback: error?.noStaleFallback === true || error?.code === 'NOT_FOUND' })
      while (FAILURES.size > MAX_CACHE) FAILURES.delete(FAILURES.keys().next().value)
      if (error?.noStaleFallback !== true && error?.code !== 'NOT_FOUND' && hit && Date.now() - hit.t < CACHE_STALE_MS) {
        return { ...hit.v, cacheStale: true, cacheUpdatedAt: hit.t }
      }
      throw error
    }
  })()
  IN_FLIGHT.set(key, task)
  try { return await task }
  finally { if (IN_FLIGHT.get(key) === task) IN_FLIGHT.delete(key) }
}

const forCard = (p) => { const { avatarBuf, avatar, ...rest } = p; return rest }

module.exports = { cleanUser, lookup, forCard, normalize, analyze, toNum, _internal: { clearCache: () => { CACHE.clear(); IN_FLIGHT.clear(); FAILURES.clear(); PROVIDER_COOLDOWNS.clear() }, cacheStats: () => ({ cache: CACHE.size, inFlight: IN_FLIGHT.size, failures: FAILURES.size, cooldowns: PROVIDER_COOLDOWNS.size }) } }
