import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as axiosModule from "axios";
import * as ytSearchModule from "yt-search";
import * as cheerioModule from "cheerio";
import * as fsModule from "fs";
import * as pathModule from "path";
import * as osModule from "os";
import * as childProcessModule from "child_process";
import * as youtubeScraperModule from "@vreden/youtube_scraper";
import * as authenModule from "../authen.js";
import * as ytdlCoreModule from "@distube/ytdl-core";
const getFFmpegPath = () => globalThis.sharedServices.getFFmpegPath();
import * as ruhendScraperModule from "ruhend-scraper";
import * as spotifyScraperModule from "./spotifyScraper.js";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict'

const axios = (axiosModule.default ?? axiosModule)
const yts = (ytSearchModule.default ?? ytSearchModule)
const cheerio = (cheerioModule.default ?? cheerioModule)
const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const os = (osModule.default ?? osModule)
const { spawn } = (childProcessModule.default ?? childProcessModule)

const USER_AGENT = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Xeryuu-MD/18.0'
const MAX_DOWNLOAD_BYTES = 30 * 1024 * 1024
const MAX_SEND_BYTES = 25 * 1024 * 1024
const MAX_VIDEO_DOWNLOAD_BYTES = 500 * 1024 * 1024
const REQUEST_TIMEOUT = 25000

function withTimeout(promise, ms, label = 'Request') {
  let timer
  return Promise.race([
    Promise.resolve(promise),
    new Promise((unused, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timeout (${Math.ceil(ms / 1000)} detik)`)), ms)
    })
  ]).finally(() => clearTimeout(timer))
}

function isHttpUrl(value) {
  try {
    const url = new URL(String(value || '').trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function isYouTubeUrl(value) {
  try {
    const u = new URL(String(value || '').trim())
    return /(^|\.)((youtube\.com)|(youtu\.be))$/i.test(u.hostname.replace(/^www\./i, '')) ||
      /(^|\.)(youtube\.com|youtu\.be)$/i.test(u.hostname)
  } catch {
    return false
  }
}

function normalizeYouTubeUrl(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (/^[\w-]{11}$/.test(raw)) return `https://www.youtube.com/watch?v=${raw}`
  if (!isYouTubeUrl(raw)) return ''
  try {
    const u = new URL(raw)
    const host = u.hostname.toLowerCase().replace(/^www\./, '')
    let id = ''
    if (host === 'youtu.be') id = u.pathname.split('/').filter(Boolean)[0] || ''
    else {
      id = u.searchParams.get('v') || ''
      if (!id) {
        const parts = u.pathname.split('/').filter(Boolean)
        const marker = parts.findIndex(part => ['shorts', 'embed', 'live', 'v'].includes(part.toLowerCase()))
        if (marker >= 0) id = parts[marker + 1] || ''
      }
    }
    if (!/^[\w-]{11}$/.test(id)) return ''
    return `https://www.youtube.com/watch?v=${id}`
  } catch {
    return ''
  }
}

function normalizeYouTubeResult(item = {}) {
  const url = normalizeYouTubeUrl(item.url || item.link || '')
  if (!url) return null
  const id = new URL(url).searchParams.get('v')
  return {
    title: String(item.title || 'Audio YouTube').replace(/[\r\n\t]+/g, ' ').trim(),
    url,
    videoId: id,
    thumbnail: String(item.thumbnail || item.image || item.thumbnails?.[0]?.url || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`),
    timestamp: String(item.timestamp || item.duration?.timestamp || item.duration || ''),
    seconds: Number(item.seconds || item.duration?.seconds || 0) || 0,
    author: item.author || item.channel || { name: 'YouTube' },
    views: Number(item.views || 0) || 0,
    description: String(item.description || '')
  }
}

async function searchYouTubeMusic(query, limit = 10) {
  const q = String(query || '').trim()
  if (!q) throw new Error('Judul lagu belum diisi.')
  const direct = normalizeYouTubeUrl(q)
  if (direct) {
    const result = await yts(direct).catch(() => null)
    const picked = (result?.videos || result?.all || []).map(normalizeYouTubeResult).find(Boolean)
    if (picked) return [picked]
    const id = new URL(direct).searchParams.get('v')
    return [{ title: `YouTube Audio ${id}`, url: direct, videoId: id, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, timestamp: '', seconds: 0, author: { name: 'YouTube' }, views: 0 }]
  }
  const result = await withTimeout(yts(q), 18000, 'Pencarian YouTube')
  const items = Array.isArray(result?.videos) ? result.videos : (Array.isArray(result?.all) ? result.all : [])
  return items
    .map(normalizeYouTubeResult)
    .filter(Boolean)
    .slice(0, Math.max(1, Math.min(Number(limit) || 10, 10)))
}

function findMediaUrl(value, depth = 0, seen = new Set()) {
  if (depth > 7 || value == null) return ''
  if (typeof value === 'string') {
    const candidate = value.trim()
    if (!isHttpUrl(candidate)) return ''
    try {
      const parsed = new URL(candidate)
      const hostname = parsed.hostname.toLowerCase()
      if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$|(^|\.)open\.spotify\.com$/.test(hostname)) return ''
      if (/\.(?:jpg|jpeg|png|webp|gif|svg)(?:$|\?)/i.test(candidate)) return ''
    } catch { return '' }
    return candidate
  }
  if (typeof value !== 'object' || seen.has(value)) return ''
  seen.add(value)
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findMediaUrl(item, depth + 1, seen)
      if (found) return found
    }
    return ''
  }
  const priority = [
    'downloadUrl', 'download_url', 'download', 'audioUrl', 'audio_url', 'audio',
    'dlink', 'fileUrl', 'file_url', 'file', 'mediaUrl', 'media_url', 'link', 'url',
    'result', 'data', 'response', 'formats', 'items'
  ]
  for (const key of priority) {
    if (!(key in value)) continue
    const found = findMediaUrl(value[key], depth + 1, seen)
    if (found) return found
  }
  for (const [key, item] of Object.entries(value)) {
    if (priority.includes(key)) continue
    const found = findMediaUrl(item, depth + 1, seen)
    if (found) return found
  }
  return ''
}

async function fetchJson(url, options = {}) {
  const response = await axios.get(url, {
    timeout: REQUEST_TIMEOUT,
    maxContentLength: 5 * 1024 * 1024,
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json, text/plain, */*', ...options.headers },
    ...options
  })
  return response.data
}

function sniffAudio(buffer, contentType = '') {
  if (!Buffer.isBuffer(buffer) || buffer.length < 16) return null
  const type = String(contentType || '').split(';')[0].toLowerCase()
  if (buffer.subarray(0, 3).toString() === 'ID3' || (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)) return { mimetype: 'audio/mpeg', ext: 'mp3', isMp3: true }
  if (buffer.subarray(0, 4).toString() === 'OggS') return { mimetype: 'audio/ogg', ext: 'ogg', isMp3: false }
  if (buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WAVE') return { mimetype: 'audio/wav', ext: 'wav', isMp3: false }
  if (buffer.subarray(4, 8).toString() === 'ftyp') return { mimetype: 'audio/mp4', ext: 'm4a', isMp3: false }
  if (buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return { mimetype: 'audio/webm', ext: 'webm', isMp3: false }
  if (buffer.subarray(0, 4).toString() === 'fLaC') return { mimetype: 'audio/flac', ext: 'flac', isMp3: false }
  if (type.startsWith('audio/')) return { mimetype: type, ext: type.split('/')[1].split('+')[0] || 'audio', isMp3: false }
  return null
}

async function transcodeToMp3(input) {
  const ffmpegPath = getFFmpegPath();
  if (!ffmpegPath) return null
  return new Promise(resolve => {
    let process
    try {
      process = spawn(ffmpegPath, ['-hide_banner', '-loglevel', 'error', '-i', 'pipe:0', '-vn', '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', '-f', 'mp3', 'pipe:1'], { stdio: ['pipe', 'pipe', 'pipe'] })
    } catch { return resolve(null) }
    const chunks = []
    let length = 0
    let stderr = ''
    let done = false
    const finish = value => { if (done) return; done = true; clearTimeout(timer); resolve(value) }
    const timer = setTimeout(() => { try { process.kill('SIGKILL') } catch {}; finish(null) }, 30000)
    process.stdout.on('data', chunk => {
      length += chunk.length
      if (length > MAX_SEND_BYTES) { try { process.kill('SIGKILL') } catch {}; finish(null); return }
      chunks.push(chunk)
    })
    process.stderr.on('data', chunk => { if (stderr.length < 2000) stderr += chunk.toString() })
    process.on('error', () => finish(null))
    process.on('close', code => {
      if (code === 0 && length > 1000) finish(Buffer.concat(chunks))
      else finish(null)
    })
    process.stdin.on('error', () => {})
    process.stdin.end(input)
  })
}

async function normalizeAudioBuffer(inputBuffer, contentType = '') {
  let buffer = Buffer.isBuffer(inputBuffer) ? inputBuffer : Buffer.from(inputBuffer || [])
  if (!buffer.length) throw new Error('File audio kosong')
  if (buffer.length > MAX_DOWNLOAD_BYTES) throw new Error('Ukuran audio melewati batas 30 MB')
  const leading = buffer.subarray(0, 300).toString('utf8').trimStart()
  if (/^(?:<!doctype\s+html|<html|<head|\{\s*"(?:error|message|status)")/i.test(leading)) {
    throw new Error('Provider mengembalikan halaman error, bukan file audio')
  }
  let detected = sniffAudio(buffer, contentType)
  if (!detected) {
    const converted = await transcodeToMp3(buffer)
    if (converted) return { buffer: converted, mimetype: 'audio/mpeg', ext: 'mp3' }
    throw new Error(`Respons bukan file audio yang dikenali (${contentType || 'MIME tidak diketahui'})`)
  }
  if (!detected.isMp3 || buffer.length > MAX_SEND_BYTES) {
    const converted = await transcodeToMp3(buffer)
    if (converted) return { buffer: converted, mimetype: 'audio/mpeg', ext: 'mp3' }
  }
  if (buffer.length > MAX_SEND_BYTES) throw new Error('Ukuran audio setelah diproses melebihi batas kirim 25 MB')
  return { buffer, mimetype: detected.mimetype, ext: detected.ext }
}

async function downloadMediaBuffer(url) {
  if (!isHttpUrl(url)) throw new Error('URL audio yang dikembalikan provider tidak valid')
  const response = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: REQUEST_TIMEOUT,
    maxContentLength: MAX_DOWNLOAD_BYTES,
    maxBodyLength: MAX_DOWNLOAD_BYTES,
    headers: { 'User-Agent': USER_AGENT, Accept: 'audio/*,application/octet-stream,*/*', Referer: new URL(url).origin },
    validateStatus: status => status >= 200 && status < 300
  })
  return normalizeAudioBuffer(Buffer.from(response.data || []), response.headers?.['content-type'] || '')
}

let ytDlpBootstrapBlockedUntil = 0
async function ensureLocalYtDlpBinary(force = false) {
  if (process.platform !== 'linux') return null
  const asset = process.arch === 'x64' ? 'yt-dlp_linux'
    : process.arch === 'arm64' ? 'yt-dlp_linux_aarch64'
    : ''
  if (!asset) return null

  const binDir = path.join(__dirname, 'bin')
  const binaryPath = path.join(binDir, asset)
  try {
    if (!force && fs.existsSync(binaryPath) && fs.statSync(binaryPath).size > 5 * 1024 * 1024) {
      try { fs.chmodSync(binaryPath, 0o755) } catch {}
      return binaryPath
    }
  } catch {}
  if (Date.now() < ytDlpBootstrapBlockedUntil) return null

  try {
    fs.mkdirSync(binDir, { recursive: true })
    const downloadUrl = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${asset}`
    const response = await axios.get(downloadUrl, {
      responseType: 'arraybuffer',
      timeout: 20000,
      maxContentLength: 45 * 1024 * 1024,
      maxBodyLength: 45 * 1024 * 1024,
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/octet-stream' }
    })
    const buffer = Buffer.from(response.data || [])
    if (buffer.length < 5 * 1024 * 1024 || !buffer.subarray(0, 4).equals(Buffer.from([0x7f, 0x45, 0x4c, 0x46]))) {
      throw new Error('Respons unduhan yt-dlp bukan binary Linux ELF yang valid')
    }
    const tempPath = `${binaryPath}.${process.pid}.tmp`
    fs.writeFileSync(tempPath, buffer, { mode: 0o755 })
    fs.chmodSync(tempPath, 0o755)
    fs.renameSync(tempPath, binaryPath)
    console.log('[YTDLP BOOTSTRAP] Binary yt-dlp resmi berhasil disiapkan.')
    return binaryPath
  } catch (error) {
    ytDlpBootstrapBlockedUntil = Date.now() + 60 * 60 * 1000
    console.warn('[YTDLP BOOTSTRAP] Tidak dapat menyiapkan binary lokal; fallback API akan digunakan:', error?.message || error)
    return null
  }
}

// yt-dlp >= 2025.11.12 butuh JavaScript runtime untuk YouTube, dan hanya Deno yang aktif otomatis. Bot ini
// jalan di Node, jadi runtime Node yang sedang dipakai bot dipakai juga oleh yt-dlp. Tanpa ini yt-dlp gagal
// (signature/n-challenge) dan semua unduhan YouTube jatuh ke API publik yang sering mati.
// Opsional: file cookies.txt di folder bot (atau env YTDLP_COOKIES) untuk IP server yang kena "Sign in to confirm".
function ytDlpYouTubeArgs() {
  const args = []
  if (!process.env.YTDLP_NO_NODE_RUNTIME && process.execPath) args.push('--js-runtimes', `node:${process.execPath}`)
  // Lokasi cookies yang dicari berurutan: env YTDLP_COOKIES, cookies.txt di folder kerja bot, lalu bin/cookies.txt
  // (tempat perintah .ytcookies menyimpan file) di folder bot dan di legacy/xeryuu.
  const root = path.resolve(__dirname, '..')
  const candidates = [
    String(process.env.YTDLP_COOKIES || '').trim(),
    path.join(process.cwd(), 'cookies.txt'),
    path.join(root, 'cookies.txt'),
    path.join(root, 'bin', 'cookies.txt'),
    path.join(root, 'legacy', 'xeryuu', 'bin', 'cookies.txt'),
  ].filter(Boolean)
  for (const cookies of candidates) {
    try {
      if (fs.existsSync(cookies) && fs.statSync(cookies).isFile() && fs.statSync(cookies).size > 0) { args.push('--cookies', cookies); break }
    } catch {}
  }
  return args
}

const ytDlpAssetName = () => process.arch === 'x64' ? 'yt-dlp_linux' : process.arch === 'arm64' ? 'yt-dlp_linux_aarch64' : ''
const isUnknownOption = (error) => /no such option|unrecognized arguments/i.test(String(error?.message || ''))

// Binary yt-dlp hasil bootstrap tidak pernah diperbarui, padahal YouTube berubah terus. Perbarui bila sudah tua.
let ytDlpRefreshing = false
function cachedYtDlpAgeMs() {
  try {
    const asset = ytDlpAssetName()
    if (!asset || process.platform !== 'linux' || process.env.YTDLP_PATH) return null
    const binaryPath = path.join(__dirname, 'bin', asset)
    return fs.existsSync(binaryPath) ? Date.now() - fs.statSync(binaryPath).mtimeMs : null
  } catch { return null }
}
function refreshYtDlpIfStale(maxAgeMs = 3 * 24 * 3600 * 1000) {
  try {
    const age = cachedYtDlpAgeMs()
    if (age === null || age < maxAgeMs || ytDlpRefreshing || Date.now() < ytDlpBootstrapBlockedUntil) return
    ytDlpRefreshing = true
    ensureLocalYtDlpBinary(true).catch(() => {}).finally(() => { ytDlpRefreshing = false })
  } catch {}
}

// Alur unduh audio YouTube: cache/API play -> mesin paralel (scriptmind, ytultra, savetube, loader.to)
// -> cobalt komunitas -> yt-dlp (+ cookies). Seluruh mesinnya ada di library/ytmp4Mornye.js.
async function downloadYouTubeAudio(inputUrl) {
  const sourceUrl = normalizeYouTubeUrl(inputUrl)
  if (!sourceUrl) throw new Error('URL YouTube tidak valid')
  const { fetchYoutubeAudio } = await import('./ytmp4Mornye.js')
  const media = await fetchYoutubeAudio(sourceUrl)
  return {
    buffer: media.buffer,
    mimetype: media.mime,
    ext: media.ext,
    title: media.title,
    provider: media.provider,
    sourceUrl
  }
}

function isMp4Buffer(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length > 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp'
}

async function downloadDirectVideoBuffer(url) {
  if (!isHttpUrl(url)) throw new Error('URL video dari provider tidak valid')
  const response = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: 60000,
    maxContentLength: MAX_VIDEO_DOWNLOAD_BYTES,
    maxBodyLength: MAX_VIDEO_DOWNLOAD_BYTES,
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'video/mp4,video/*,application/octet-stream,*/*',
      Referer: new URL(url).origin
    },
    validateStatus: status => status >= 200 && status < 300
  })
  const buffer = Buffer.from(response.data || [])
  if (!buffer.length || buffer.length < 1024) throw new Error('File video kosong atau terlalu kecil')
  if (buffer.length > MAX_VIDEO_DOWNLOAD_BYTES) throw new Error('Ukuran video melebihi batas kirim 500 MB')
  const leading = buffer.subarray(0, 300).toString('utf8').trimStart()
  if (/^(?:<!doctype\s+html|<html|<head|\{\s*"(?:error|message|status)")/i.test(leading)) {
    throw new Error('Provider mengembalikan halaman error, bukan file video')
  }
  if (!isMp4Buffer(buffer)) throw new Error(`Respons provider bukan file MP4 yang valid (${response.headers?.['content-type'] || 'MIME tidak diketahui'})`)
  return { buffer, mimetype: 'video/mp4', ext: 'mp4', quality: '' }
}

async function resolveViaLocalYtDlpVideo(sourceUrl, allowBootstrap = true, binaryOverride = '', useJsRuntime = true) {
  const asset = process.arch === 'x64' ? 'yt-dlp_linux' : process.arch === 'arm64' ? 'yt-dlp_linux_aarch64' : ''
  const cachedBinary = asset ? path.join(__dirname, 'bin', asset) : ''
  const binary = String(process.env.YTDLP_PATH || binaryOverride || (cachedBinary && fs.existsSync(cachedBinary) ? cachedBinary : 'yt-dlp')).trim() || 'yt-dlp'
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xeryuu-video-'))
  const outputTemplate = path.join(tempDir, '%(id)s.%(ext)s')
  let stdout = ''
  let stderr = ''
  const ffmpegPath = getFFmpegPath();

  try {
    await new Promise((resolve, reject) => {
      let child
      let settled = false
      let timer
      const finish = (fn, value) => {
        if (settled) return
        settled = true
        if (timer) clearTimeout(timer)
        fn(value)
      }
      const args = [
        '--no-playlist', '--no-warnings', '--no-progress',
        ...(useJsRuntime ? ytDlpYouTubeArgs() : []),
        '--socket-timeout', '15', '--retries', '2', '--fragment-retries', '2',
        '--format', 'bestvideo[ext=mp4][height<=1080]+bestaudio[ext=m4a]/best[ext=mp4][height<=1080]/best[ext=mp4][height<=720]',
        '--merge-output-format', 'mp4',
        '--max-filesize', '60M',
        '--output', outputTemplate,
        '--print', '%(title)s',
        '--print', '%(height)sp',
        '--print', 'after_move:filepath'
      ]
      if (ffmpegPath && fs.existsSync(ffmpegPath)) args.push('--ffmpeg-location', ffmpegPath)
      args.push(sourceUrl)

      try {
        child = spawn(binary, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
      } catch (error) {
        finish(reject, error)
        return
      }
      child.stdout?.on('data', chunk => { if (stdout.length < 10000) stdout += chunk.toString() })
      child.stderr?.on('data', chunk => { if (stderr.length < 5000) stderr += chunk.toString() })
      child.once('error', error => finish(reject, error))
      child.once('close', code => {
        if (code === 0) finish(resolve)
        else finish(reject, new Error(`yt-dlp MP4 exit code ${code}: ${stderr.trim().slice(-1200) || 'tidak ada detail error'}`))
      })
      timer = setTimeout(() => {
        try { child.kill('SIGKILL') } catch {}
        finish(reject, new Error('Download video timeout (120 detik)'))
      }, 120000)
    })

    const outputLines = stdout.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    let filePath = outputLines.slice().reverse().find(line => {
      try { return path.isAbsolute(line) && fs.existsSync(line) && fs.statSync(line).isFile() } catch { return false }
    })
    if (!filePath) {
      const files = fs.readdirSync(tempDir)
        .filter(name => /\.mp4$/i.test(name) && !/\.(?:part|ytdl|json)$/i.test(name))
        .map(name => path.join(tempDir, name))
        .filter(file => { try { return fs.statSync(file).isFile() } catch { return false } })
      filePath = files[0] || ''
    }
    if (!filePath) throw new Error('yt-dlp selesai tetapi file MP4 tidak ditemukan')
    const stat = fs.statSync(filePath)
    if (stat.size < 1024) throw new Error('File MP4 hasil download kosong')
    if (stat.size > MAX_VIDEO_DOWNLOAD_BYTES) throw new Error('Ukuran video melebihi batas kirim 500 MB')
    const buffer = fs.readFileSync(filePath)
    if (!isMp4Buffer(buffer)) throw new Error('File hasil yt-dlp bukan MP4 valid atau audio/video belum tergabung')

    const title = outputLines.find(line => line && line !== filePath && !path.isAbsolute(line) && !/^\d+p$/i.test(line)) || path.basename(filePath, path.extname(filePath))
    const quality = outputLines.find(line => /^\d+p$/i.test(line)) || ''
    return { buffer, title, mimetype: 'video/mp4', ext: 'mp4', quality, provider: 'yt-dlp lokal', sourceUrl }
  } catch (error) {
    if (useJsRuntime && isUnknownOption(error)) return await resolveViaLocalYtDlpVideo(sourceUrl, allowBootstrap, binaryOverride, false)
    if (error?.code === 'ENOENT' && allowBootstrap && !process.env.YTDLP_PATH) {
      const downloadedBinary = await ensureLocalYtDlpBinary()
      if (downloadedBinary) return await resolveViaLocalYtDlpVideo(sourceUrl, false, downloadedBinary, useJsRuntime)
      return null
    }
    throw error
  } finally {
    try { fs.rmSync(tempDir, { recursive: true, force: true }) } catch {}
  }
}

async function resolveViaVredenVideo(sourceUrl) {
  const scraper = (youtubeScraperModule.default ?? youtubeScraperModule)
  if (typeof scraper?.ytmp4 !== 'function') throw new Error('ytmp4() dari @vreden/youtube_scraper tidak tersedia')
  const result = await withTimeout(scraper.ytmp4(sourceUrl, '720'), 18000, 'Resolver video Vreden')
  const direct = findMediaUrl(result)
  if (!direct) throw new Error(result?.message || result?.error || 'Respons Vreden tidak berisi URL video')
  return { url: direct, title: result?.title || result?.result?.title || result?.data?.title || '', quality: result?.quality || result?.resolution || '' }
}

async function resolveViaRuhendVideo(sourceUrl) {
  const scraper = (ruhendScraperModule.default ?? ruhendScraperModule)
  if (typeof scraper?.ytmp4 !== 'function') throw new Error('ytmp4() dari ruhend-scraper tidak tersedia')
  const result = await withTimeout(scraper.ytmp4(sourceUrl), 18000, 'Resolver video Ruhend')
  const direct = findMediaUrl(result)
  if (!direct) throw new Error(result?.message || result?.error || 'Respons Ruhend tidak berisi URL video')
  return { url: direct, title: result?.title || result?.result?.title || result?.data?.title || '', quality: result?.quality || result?.resolution || '' }
}

async function resolveViaDistubeVideo(sourceUrl) {
  const ytdlCore = (ytdlCoreModule.default ?? ytdlCoreModule)
  const info = await withTimeout(ytdlCore.getInfo(sourceUrl), 18000, 'Resolver ytdl-core video')
  const formats = (info?.formats || []).filter(format => {
    if (!format?.url || !format.hasAudio || !format.hasVideo || String(format.container || '').toLowerCase() !== 'mp4') return false
    const height = Number(format.height || 0)
    const length = Number(format.contentLength || 0)
    return height > 0 && height <= 1080 && (!length || length <= MAX_VIDEO_DOWNLOAD_BYTES)
  }).sort((a, b) => Number(b.height || 0) - Number(a.height || 0))
  const picked = formats[0]
  if (!picked) throw new Error('Format MP4 dengan audio gabungan tidak ditemukan dari ytdl-core')
  return { url: picked.url, title: info?.videoDetails?.title || '', quality: picked.qualityLabel || (picked.height ? `${picked.height}p` : '') }
}

async function transcodeToWhatsAppMp4(inputBuffer) {
  if (!Buffer.isBuffer(inputBuffer) || inputBuffer.length < 1024) {
    throw new Error('Buffer video tidak valid untuk konversi MP4')
  }
  if (inputBuffer.length > MAX_VIDEO_DOWNLOAD_BYTES) {
    throw new Error('Ukuran video sumber melebihi batas 500 MB')
  }

  const ffmpegBinary = getFFmpegPath();
  // Video besar butuh waktu konversi lebih lama: 150 detik minimum, tambah ~4 detik per MB, maksimal 30 menit.
  const conversionTimeoutMs = Math.min(30 * 60 * 1000, Math.max(150000, Math.ceil(inputBuffer.length / 1048576) * 4000))

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xeryuu-play-mp4-'))
  const inputPath = path.join(tempDir, 'source.mp4')
  const outputPath = path.join(tempDir, 'whatsapp-ready.mp4')
  fs.writeFileSync(inputPath, inputBuffer)

  const encode = (crf, maxRateKbps) => new Promise((resolve, reject) => {
    const args = [
      '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
      '-i', inputPath,
      '-map', '0:v:0', '-map', '0:a:0',
      '-sn', '-dn',
      '-vf', "scale=w='min(1280,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
      '-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-profile:v', 'main', '-level', '3.1',
      '-pix_fmt', 'yuv420p', '-crf', String(crf),
      '-maxrate', `${maxRateKbps}k`, '-bufsize', `${maxRateKbps * 2}k`,
      '-c:a', 'aac', '-b:a', '96k', '-ac', '2', '-ar', '44100',
      '-movflags', '+faststart', '-max_muxing_queue_size', '1024',
      outputPath
    ]
    let child
    let stderr = ''
    let settled = false
    let timer
    const finish = (fn, value) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      fn(value)
    }
    try {
      child = spawn(ffmpegBinary, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true })
    } catch (error) {
      finish(reject, error)
      return
    }
    child.stderr?.on('data', chunk => {
      if (stderr.length < 6000) stderr += chunk.toString()
    })
    child.once('error', error => finish(reject, error))
    child.once('close', code => {
      if (code === 0) finish(resolve)
      else finish(reject, new Error(`FFmpeg gagal menyiapkan video (exit ${code}): ${stderr.trim().slice(-1000) || 'codec tidak didukung atau FFmpeg tidak tersedia'}`))
    })
    timer = setTimeout(() => {
      try { child.kill('SIGKILL') } catch {}
      finish(reject, new Error(`Konversi MP4 melewati batas waktu ${Math.round(conversionTimeoutMs / 1000)} detik`))
    }, conversionTimeoutMs)
  })

  try {
    for (const profile of [{ crf: 27, rate: 1600 }, { crf: 31, rate: 900 }]) {
      try { fs.rmSync(outputPath, { force: true }) } catch {}
      await encode(profile.crf, profile.rate)
      const stat = fs.statSync(outputPath)
      if (stat.size < 1024) throw new Error('FFmpeg menghasilkan file kosong')
      if (stat.size > MAX_VIDEO_DOWNLOAD_BYTES) continue
      const buffer = fs.readFileSync(outputPath)
      if (!isMp4Buffer(buffer)) throw new Error('Hasil konversi bukan kontainer MP4 yang valid')
      return { buffer, mimetype: 'video/mp4', ext: 'mp4', codec: 'H.264/AAC', quality: 'MP4 kompatibel • maks. 720p' }
    }
    throw new Error('Ukuran hasil MP4 tetap melebihi batas kirim WhatsApp setelah kompresi')
  } catch (error) {
    if (error?.code === 'ENOENT') {
      throw new Error('FFmpeg tidak ditemukan. Pastikan @ffmpeg-installer/ffmpeg tersedia atau FFMPEG_PATH diatur ke binary FFmpeg yang valid.')
    }
    throw error
  } finally {
    try { fs.rmSync(tempDir, { recursive: true, force: true }) } catch {}
  }
}

async function downloadYouTubeVideo(inputUrl) {
  const sourceUrl = normalizeYouTubeUrl(inputUrl)
  if (!sourceUrl) throw new Error('URL YouTube tidak valid')
  refreshYtDlpIfStale()
  const failures = []
  const attempts = [
    ['yt-dlp lokal', async () => {
      const media = await resolveViaLocalYtDlpVideo(sourceUrl)
      if (!media?.buffer || !Buffer.isBuffer(media.buffer)) throw new Error('yt-dlp tidak tersedia atau tidak menghasilkan file video')
      return media
    }],
    ['Vreden', async () => {
      const resolved = await resolveViaVredenVideo(sourceUrl)
      const media = await downloadDirectVideoBuffer(resolved.url)
      return { ...media, title: resolved.title || '', quality: resolved.quality || media.quality, provider: 'Vreden', sourceUrl }
    }],
    ['Ruhend', async () => {
      const resolved = await resolveViaRuhendVideo(sourceUrl)
      const media = await downloadDirectVideoBuffer(resolved.url)
      return { ...media, title: resolved.title || '', quality: resolved.quality || media.quality, provider: 'Ruhend', sourceUrl }
    }],
    ['Distube', async () => {
      const resolved = await resolveViaDistubeVideo(sourceUrl)
      const media = await downloadDirectVideoBuffer(resolved.url)
      return { ...media, title: resolved.title || '', quality: resolved.quality || media.quality, provider: 'Distube', sourceUrl }
    }]
  ]
  for (const [name, resolver] of attempts) {
    try {
      const media = await resolver()
      if (!Buffer.isBuffer(media?.buffer) || media.buffer.length < 1024 || !isMp4Buffer(media.buffer)) {
        throw new Error('Buffer MP4 hasil provider tidak valid')
      }
      if (media.buffer.length > MAX_VIDEO_DOWNLOAD_BYTES) throw new Error('Ukuran video melebihi batas kirim 500 MB')
      const compatible = await transcodeToWhatsAppMp4(media.buffer)
      if (!Buffer.isBuffer(compatible?.buffer) || compatible.buffer.length < 1024 || !isMp4Buffer(compatible.buffer)) {
        throw new Error('Hasil konversi MP4 tidak valid')
      }
      if (compatible.buffer.length > MAX_VIDEO_DOWNLOAD_BYTES) throw new Error('Ukuran hasil MP4 melebihi batas kirim 500 MB')
      return {
        ...media,
        ...compatible,
        title: String(media.title || '').trim(),
        mimetype: 'video/mp4',
        ext: 'mp4',
        sourceUrl
      }
    } catch (error) {
      failures.push(`${name}: ${error?.response?.status || error?.code || error?.message || 'gagal'}`)
      console.warn(`[PLAY MP4 DOWNLOAD] ${name}: ${error?.message || error}`)
    }
  }
  console.error('[PLAY MP4 PROVIDERS FAILED]', failures.join(' | '))
  throw new Error('Semua penyedia video gagal atau tidak mengembalikan MP4 valid. Video juga harus berukuran maksimal 500 MB agar dapat dikirim lewat WhatsApp.')
}

let spotifyTokenCache = { token: '', expiresAt: 0 }
async function getSpotifyToken() {
  const cfg = global.spotifyConfig || {}
  const clientId = String(process.env.SPOTIFY_CLIENT_ID || cfg.clientId || '').trim()
  const clientSecret = String(process.env.SPOTIFY_CLIENT_SECRET || cfg.clientSecret || '').trim()
  if (!clientId || !clientSecret) throw new Error('Kredensial Spotify belum diatur')
  if (spotifyTokenCache.token && spotifyTokenCache.expiresAt > Date.now() + 30000) return spotifyTokenCache.token
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
  const { data } = await axios.post('https://accounts.spotify.com/api/token', 'grant_type=client_credentials', {
    headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 15000
  })
  if (!data?.access_token) throw new Error('Spotify tidak memberikan access token')
  spotifyTokenCache = { token: data.access_token, expiresAt: Date.now() + Math.max(60, Number(data.expires_in || 3600) - 60) * 1000 }
  return spotifyTokenCache.token
}

async function searchSpotifyTracks(query, limit = 8) {
  const q = String(query || '').trim()
  if (!q) throw new Error('Masukkan judul atau artis lagu Spotify')
  const max = Math.max(1, Math.min(Number(limit) || 8, 10))
  try {
    const token = await getSpotifyToken()
    const { data } = await axios.get('https://api.spotify.com/v1/search', {
      params: { q, type: 'track', limit: max, market: global.spotifyConfig?.market || 'ID' },
      headers: { Authorization: `Bearer ${token}` }, timeout: 18000
    })
    const items = data?.tracks?.items || []
    if (items.length) return items.map(item => ({
      title: item.name || 'Spotify Track',
      artist: (item.artists || []).map(a => a.name).filter(Boolean).join(', ') || 'Unknown Artist',
      album: item.album?.name || '',
      duration: Math.floor(Number(item.duration_ms || 0) / 60000) + ':' + String(Math.floor((Number(item.duration_ms || 0) % 60000) / 1000)).padStart(2, '0'),
      thumbnail: item.album?.images?.[0]?.url || '',
      url: item.external_urls?.spotify || ''
    })).filter(x => x.url)
  } catch (error) {
    console.warn('[SPOTIFY SEARCH OFFICIAL FALLBACK]', error?.response?.status || error?.message || error)
  }
  try {
    const data = await fetchJson(`https://api.nexray.web.id/search/spotify?q=${encodeURIComponent(q)}`, { timeout: 15000 })
    const items = Array.isArray(data?.result) ? data.result : (Array.isArray(data?.data) ? data.data : [])
    const normalized = items.map(item => ({
      title: String(item.title || item.name || 'Spotify Track'),
      artist: String(item.artist || item.artists || 'Unknown Artist'),
      album: String(item.album || item.album_name || ''),
      duration: String(item.duration || '-'),
      thumbnail: String(item.thumbnail || item.image || ''),
      url: String(item.url || item.link || item.external_urls?.spotify || '')
    })).filter(item => /^https?:\/\/(open\.)?spotify\.com\//i.test(item.url)).slice(0, max)
    if (normalized.length) return normalized
  } catch (error) {
    console.warn('[SPOTIFY SEARCH FALLBACK FAILED]', error?.message || error)
  }
  throw new Error('Pencarian Spotify sedang tidak tersedia. Periksa kredensial Spotify atau coba lagi nanti.')
}

function validSpotifyTrackUrl(input) {
  try {
    const url = new URL(String(input || '').trim())
    const host = url.hostname.toLowerCase().replace(/^www\./, '')
    if (!['open.spotify.com', 'spotify.link'].includes(host)) return ''
    const match = url.pathname.match(/(?:intl-[a-z]{2}\/)?track\/([A-Za-z0-9]{22})/i)
    if (match) return `https://open.spotify.com/track/${match[1]}`
    return ''
  } catch { return '' }
}

async function resolveSpotmate(trackUrl) {
  const home = await axios.get('https://spotmate.online/', {
    timeout: 15000,
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml' }
  })
  const cookieParts = (home.headers?.['set-cookie'] || []).map(value => String(value).split(';')[0]).filter(Boolean)
  const $ = cheerio.load(home.data || '')
  let csrf = $('meta[name="csrf-token"]').attr('content') || $('meta[name="_token"]').attr('content') || ''
  if (!csrf) csrf = String(home.data || '').match(/csrf-token["']?\s*content=["']([^"']+)/i)?.[1] || ''
  const cookieFromHeader = cookieParts.join('; ')
  if (!csrf) {
    const xsrf = cookieFromHeader.match(/XSRF-TOKEN=([^;]+)/)?.[1]
    if (xsrf) csrf = decodeURIComponent(xsrf)
  }
  const headers = {
    'User-Agent': USER_AGENT,
    Origin: 'https://spotmate.online',
    Referer: 'https://spotmate.online/',
    Accept: 'application/json, text/plain, */*',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(csrf ? { 'X-CSRF-TOKEN': csrf, 'X-XSRF-TOKEN': csrf } : {}),
    ...(cookieFromHeader ? { Cookie: cookieFromHeader } : {})
  }
  const [trackResponse, convertResponse] = await Promise.all([
    axios.post('https://spotmate.online/getTrackData', { spotify_url: trackUrl }, { headers, timeout: 20000 }),
    axios.post('https://spotmate.online/convert', { urls: trackUrl }, { headers, timeout: 25000 })
  ])
  const metadata = trackResponse.data || {}
  const direct = findMediaUrl(convertResponse.data?.file || convertResponse.data?.url || convertResponse.data?.link || convertResponse.data)
  if (!direct) throw new Error(convertResponse.data?.message || 'Spotmate tidak mengembalikan tautan audio')
  return {
    url: direct,
    title: metadata.name || metadata.title || 'Spotify Audio',
    artist: (metadata.artists || []).map(a => typeof a === 'string' ? a : a.name).filter(Boolean).join(', ') || metadata.artist || 'Unknown Artist',
    thumbnail: metadata.album?.images?.[0]?.url || metadata.thumbnail || ''
  }
}

async function resolveNexraySpotify(trackUrl) {
  const candidates = [
    `https://api.nexray.eu.cc/downloader/spotify?url=${encodeURIComponent(trackUrl)}`,
    `https://api.nexray.web.id/download/spotify?url=${encodeURIComponent(trackUrl)}`
  ]
  let lastError
  for (const endpoint of candidates) {
    try {
      const data = await fetchJson(endpoint, { timeout: 18000 })
      const direct = findMediaUrl(data)
      if (!direct) throw new Error(data?.message || data?.msg || 'Respons NexRay tidak berisi URL audio')
      const result = data?.result || data?.data || data
      return {
        url: direct,
        title: result?.title || result?.name || 'Spotify Audio',
        artist: result?.artist || result?.artists || 'Unknown Artist',
        thumbnail: result?.thumbnail || result?.cover || ''
      }
    } catch (error) { lastError = error }
  }
  throw lastError || new Error('NexRay Spotify tidak tersedia')
}

async function downloadSpotifyAudio(input) {
  const trackUrl = validSpotifyTrackUrl(input)
  if (!trackUrl) throw new Error('Link Spotify harus berupa tautan track Spotify yang valid')
  const attempts = [
    ['Xeryuu multi-scraper', async () => {
      const scraper = spotifyScraperModule.default
      const result = await withTimeout(scraper.spotifyScrape(trackUrl), 110000, 'Scraper Spotify Xeryuu')
      const media = await normalizeAudioBuffer(result.audioBuffer, result?.song?.mimetype || '')
      return {
        ...media,
        title: result?.song?.title || 'Spotify Audio',
        artist: result?.song?.artist || 'Unknown Artist',
        thumbnail: result?.song?.thumbnail || '',
        sourceUrl: trackUrl
      }
    }],
    ['Spotmate', async () => {
      const result = await resolveSpotmate(trackUrl)
      const media = await downloadMediaBuffer(result.url)
      return { ...media, title: result.title, artist: result.artist, thumbnail: result.thumbnail, sourceUrl: trackUrl }
    }],
    ['NexRay', async () => {
      const result = await resolveNexraySpotify(trackUrl)
      const media = await downloadMediaBuffer(result.url)
      return { ...media, title: result.title, artist: result.artist, thumbnail: result.thumbnail, sourceUrl: trackUrl }
    }]
  ]
  const failures = []
  for (const [name, resolver] of attempts) {
    try {
      const result = await resolver()
      if (!Buffer.isBuffer(result?.buffer) || !result.buffer.length) throw new Error('Buffer audio tidak valid')
      return {
        ...result,
        title: result.title || 'Spotify Audio',
        artist: result.artist || 'Unknown Artist',
        thumbnail: result.thumbnail || '',
        sourceUrl: trackUrl,
        provider: name
      }
    } catch (error) {
      failures.push(`${name}: ${error?.response?.status || error?.code || error?.message || 'gagal'}`)
      console.warn(`[SPOTIFY DOWNLOAD] ${name}: ${error?.message || error}`)
    }
  }
  console.error('[SPOTIFY DOWNLOAD PROVIDERS FAILED]', failures.join(' | '))
  throw new Error('Semua penyedia download Spotify gagal. Coba lagi beberapa saat nanti.')
}

export default {
  searchYouTubeMusic,
  normalizeYouTubeUrl,
  normalizeYouTubeResult,
  downloadYouTubeAudio,
  downloadYouTubeVideo,
  searchSpotifyTracks,
  validSpotifyTrackUrl,
  normalizeAudioBuffer,
  downloadSpotifyAudio
}
