

import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CACHE_DIR = path.join(__dirname, 'database', 'games', 'audio-cache')
const CACHE_INDEX = path.join(CACHE_DIR, 'index.json')

const SEARCH_TIMEOUT_MS = 8000
const DOWNLOAD_TIMEOUT_MS = 15000
const MIN_BYTES = 4096
const MAX_BYTES = 6 * 1024 * 1024
const CACHE_MAX_FILES = 80
const CACHE_MAX_BYTES = 48 * 1024 * 1024
const COOLDOWN_RATE_LIMIT_MS = 60 * 1000
const COOLDOWN_FAILURES_MS = 2 * 60 * 1000
const FAILURES_BEFORE_COOLDOWN = 3

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  Accept: 'application/json,audio/*;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9,id;q=0.8'
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

function norm(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function hasNonLatin(value) {
  return /[^\u0000-\u024f\s\d\p{P}\p{S}]/u.test(String(value || ''))
}

function artistMatches(wantArtist, gotArtist) {
  if (!wantArtist) return true
  const name = norm(gotArtist)
  if (!name) return false
  if (name.includes(wantArtist) || wantArtist.includes(name)) return true
  const wantWords = wantArtist.split(' ').filter(word => word.length > 2)
  return wantWords.length > 0 && wantWords.some(word => name.split(' ').includes(word))
}

function pickBest(results, item) {
  const wantTrack = norm(item.track)
  const wantArtist = norm(item.artist)
  if (!wantTrack) return null
  const strictArtist = wantArtist && wantTrack.split(' ').length <= 2 && wantTrack.length <= 10
  let best = null
  let bestScore = 0
  for (const entry of results) {
    if (!entry?.url) continue
    const title = norm(entry.title)
    let score = 0
    if (title && title === wantTrack) score = 3
    else if (title && (title.includes(wantTrack) || (title.length >= 4 && wantTrack.includes(title)))) score = 2
    else if (hasNonLatin(entry.title) && artistMatches(wantArtist, entry.artist) && wantArtist) score = 1
    if (!score) continue
    const artistOk = artistMatches(wantArtist, entry.artist)
    if (strictArtist && !artistOk) continue
    if (artistOk && wantArtist) score += 1
    if (score > bestScore) { best = entry; bestScore = score }
  }
  return best
}

class HttpError extends Error {
  constructor(status, message) {
    super(message || `HTTP ${status}`)
    this.name = 'HttpError'
    this.status = status
  }
}

async function httpFetch(url, timeoutMs, extraHeaders = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { headers: { ...BROWSER_HEADERS, ...extraHeaders }, redirect: 'follow', signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

async function requestWithRetry(url, timeoutMs, reader, extraHeaders) {
  let lastError
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await httpFetch(url, timeoutMs, extraHeaders)
      if (!response.ok) throw new HttpError(response.status)
      return await reader(response)
    } catch (error) {
      lastError = error
      const status = Number(error?.status) || 0
      const transient = !status || status === 429 || status >= 500
      if (!transient || attempt === 1) break
      await sleep(600)
    }
  }
  throw lastError
}

const getJson = (url, headers) => requestWithRetry(url, SEARCH_TIMEOUT_MS, response => response.json(), headers)
const getBuffer = url => requestWithRetry(url, DOWNLOAD_TIMEOUT_MS, async response => Buffer.from(await response.arrayBuffer()), { Accept: 'audio/*,*/*;q=0.8' })

function sniffAudio(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < MIN_BYTES || buffer.length > MAX_BYTES) return null
  if (buffer.toString('latin1', 4, 8) === 'ftyp') return { ext: 'm4a', mimetype: 'audio/mp4' }
  if (buffer.toString('latin1', 0, 3) === 'ID3') return { ext: 'mp3', mimetype: 'audio/mpeg' }
  if (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) return { ext: 'mp3', mimetype: 'audio/mpeg' }
  if (buffer.toString('latin1', 0, 4) === 'OggS') return { ext: 'ogg', mimetype: 'audio/ogg' }
  return null
}

const providerState = new Map()

function providerAvailable(name) {
  const state = providerState.get(name)
  return !state || !state.until || state.until <= Date.now()
}

function providerSuccess(name) {
  providerState.set(name, { failures: 0, until: 0 })
}

function providerFailure(name, error) {
  const state = providerState.get(name) || { failures: 0, until: 0 }
  const status = Number(error?.status) || 0
  state.failures += 1
  if (status === 403 || status === 429) {
    state.until = Date.now() + COOLDOWN_RATE_LIMIT_MS
    state.failures = 0
  } else if (state.failures >= FAILURES_BEFORE_COOLDOWN && !status) {
    state.until = Date.now() + COOLDOWN_FAILURES_MS
    state.failures = 0
  }
  providerState.set(name, state)
}

async function searchItunes(item) {
  const term = `${item.track} ${item.artist || ''}`.trim()
  const collected = []
  for (const country of ['US', 'ID']) {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=10&country=${country}`
    const json = await getJson(url)
    const results = (Array.isArray(json?.results) ? json.results : [])
      .filter(entry => entry?.previewUrl)
      .map(entry => ({ title: entry.trackName, artist: entry.artistName, url: entry.previewUrl }))
    collected.push(...results)
    const hit = pickBest(collected, item)
    if (hit) return hit
  }
  return null
}

async function searchDeezer(item) {
  const queries = [`${item.track} ${item.artist || ''}`.trim(), String(item.track || '').trim()]
  const collected = []
  for (const query of [...new Set(queries)].filter(Boolean)) {
    const json = await getJson(`https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=10`)

    if (json?.error) throw new HttpError(Number(json.error.code) === 4 ? 429 : 502, `Deezer: ${json.error.message || json.error.type || 'error'}`)
    const results = (Array.isArray(json?.data) ? json.data : [])
      .filter(entry => entry?.preview)
      .map(entry => ({ title: entry.title_short || entry.title, artist: entry.artist?.name, url: entry.preview }))
    collected.push(...results)
    const hit = pickBest(collected, item)
    if (hit) return hit
  }
  return null
}

const PROVIDERS = [
  { name: 'itunes', search: searchItunes },
  { name: 'deezer', search: searchDeezer }
]

function cacheKey(item) {
  return crypto.createHash('sha1').update(`${norm(item.track)}|${norm(item.artist)}`).digest('hex').slice(0, 20)
}

function readCacheIndex() {
  try {
    const parsed = JSON.parse(fs.readFileSync(CACHE_INDEX, 'utf8'))
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeCacheIndex(index) {
  fs.mkdirSync(CACHE_DIR, { recursive: true })
  const tmp = `${CACHE_INDEX}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(index))
  fs.renameSync(tmp, CACHE_INDEX)
}

function readFromCache(item) {
  try {
    const key = cacheKey(item)
    const entry = readCacheIndex()[key]
    if (!entry?.file) return null
    const buffer = fs.readFileSync(path.join(CACHE_DIR, entry.file))
    const type = sniffAudio(buffer)
    if (!type) return null
    return { buffer, mimetype: type.mimetype, title: entry.title || item.track, artist: entry.artist || item.artist || '', source: 'cache' }
  } catch {
    return null
  }
}

function saveToCache(item, result, type) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true })
    const key = cacheKey(item)
    const file = `${key}.${type.ext}`
    fs.writeFileSync(path.join(CACHE_DIR, file), result.buffer)
    const index = readCacheIndex()
    index[key] = { file, title: result.title, artist: result.artist, source: result.source, at: Date.now() }

    const entries = Object.entries(index)
      .map(([k, v]) => {
        let size = 0
        try { size = fs.statSync(path.join(CACHE_DIR, v.file)).size } catch { size = 0 }
        return { key: k, file: v.file, at: Number(v.at) || 0, size }
      })
      .sort((a, b) => b.at - a.at)
    let total = 0
    let count = 0
    for (const entry of entries) {
      total += entry.size
      count += 1
      if (entry.key === key) continue
      if ((count > CACHE_MAX_FILES || total > CACHE_MAX_BYTES) || entry.size === 0) {
        try { fs.unlinkSync(path.join(CACHE_DIR, entry.file)) } catch {}
        delete index[entry.key]
      }
    }
    writeCacheIndex(index)
  } catch (error) {
    console.warn('[GAMES AUDIO CACHE]', error?.message || error)
  }
}

export async function getGuessAudio(item, { log = console.warn } = {}) {
  if (!item?.track) return null

  const cached = readFromCache(item)
  if (cached) return cached

  for (const provider of PROVIDERS) {
    if (!providerAvailable(provider.name)) continue
    try {
      const hit = await provider.search(item)
      if (!hit) { providerSuccess(provider.name); continue }
      const buffer = await getBuffer(hit.url)
      const type = sniffAudio(buffer)
      if (!type) throw new Error('File bukan audio yang valid')
      providerSuccess(provider.name)
      const result = { buffer, mimetype: type.mimetype, title: String(hit.title || item.track), artist: String(hit.artist || item.artist || ''), source: provider.name }
      saveToCache(item, result, type)
      return result
    } catch (error) {
      providerFailure(provider.name, error)
      log?.(`[GAMES AUDIO] ${provider.name} gagal untuk "${item.track}": ${error?.message || error}`)
    }
  }
  return null
}

export async function getFirstAvailableAudio(candidates, { maxAttempts = 6, deadlineMs = 45000 } = {}) {
  const deadline = Date.now() + deadlineMs
  for (const item of candidates.slice(0, maxAttempts)) {
    if (Date.now() > deadline) break
    const found = await getGuessAudio(item)
    if (found) return { item, found, buffer: found.buffer, mimetype: found.mimetype }
  }
  return null
}

export async function diagnoseProviders(item) {
  const report = []
  for (const provider of PROVIDERS) {
    const started = Date.now()
    try {
      const hit = await provider.search(item)
      if (!hit) { report.push({ provider: provider.name, ok: false, detail: 'lagu tidak ditemukan / tidak cocok', ms: Date.now() - started }); continue }
      const buffer = await getBuffer(hit.url)
      const type = sniffAudio(buffer)
      report.push({ provider: provider.name, ok: Boolean(type), detail: type ? `${hit.title} — ${hit.artist} (${type.ext}, ${buffer.length} byte)` : 'unduhan bukan file audio', ms: Date.now() - started })
    } catch (error) {
      report.push({ provider: provider.name, ok: false, detail: `${error?.status ? `HTTP ${error.status}` : (error?.cause?.code || error?.name || 'Error')}: ${String(error?.message || error).slice(0, 120)}`, ms: Date.now() - started })
    }
  }
  return report
}

export default { getGuessAudio, getFirstAvailableAudio, diagnoseProviders }
