

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CACHE_DIR = path.join(__dirname, 'database', 'games', 'remote-cache')
const MEMORY_TTL_MS = 6 * 60 * 60 * 1000
const memory = new Map()

export class SourceUnavailableError extends Error {
  constructor(message = 'Sumber soal sedang tidak bisa diakses.') {
    super(message)
    this.name = 'SourceUnavailableError'
  }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const pick = list => list[Math.floor(Math.random() * list.length)]

async function fetchJson(url, timeoutMs = 12000) {
  let lastError
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'Xeryuu-MD/18.0 game-data', Accept: 'application/json' }
      })
      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}`)
        error.status = response.status
        throw error
      }
      return await response.json()
    } catch (error) {
      lastError = error
      const status = Number(error?.status) || 0
      if (status && status < 500 && status !== 429) break
      await sleep(500)
    } finally {
      clearTimeout(timer)
    }
  }
  throw lastError
}

function readDiskCache(name) {
  try {
    const parsed = JSON.parse(fs.readFileSync(path.join(CACHE_DIR, `${name}.json`), 'utf8'))
    return Array.isArray(parsed) && parsed.length ? parsed : null
  } catch {
    return null
  }
}

function writeDiskCache(name, data) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true })
    const file = path.join(CACHE_DIR, `${name}.json`)
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(data))
    fs.renameSync(`${file}.tmp`, file)
  } catch (error) {
    console.warn('[TEBAK SOURCES] cache gagal disimpan:', error?.message || error)
  }
}

async function cachedList(name, url, validate) {
  const hit = memory.get(name)
  if (hit && Date.now() - hit.at < MEMORY_TTL_MS) return hit.list
  try {
    const raw = await fetchJson(url)
    const list = (Array.isArray(raw) ? raw : []).filter(validate)
    if (list.length < 5) throw new Error('Data sumber tidak valid / terlalu sedikit')
    writeDiskCache(name, list)
    memory.set(name, { at: Date.now(), list })
    return list
  } catch (error) {
    const disk = readDiskCache(name)
    if (disk) {
      memory.set(name, { at: Date.now() - MEMORY_TTL_MS + 10 * 60 * 1000, list: disk })
      return disk
    }
    console.warn(`[TEBAK SOURCES] ${name} gagal: ${error?.message || error}`)
    throw new SourceUnavailableError()
  }
}

const jktValid = item => item && typeof item.gambar === 'string' && item.gambar.startsWith('http') && String(item.jawaban || '').trim()
export const loadJkt = () => cachedList('tebakjkt', 'https://raw.githubusercontent.com/siputzx/tebak-jkt/main/tebak.json', jktValid)

const ishiharaValid = item => item && String(item.correct ?? '').trim() && typeof item.image === 'string' && item.image.startsWith('http')
export const loadIshihara = () => cachedList('butawarna', 'https://raw.githubusercontent.com/siputzx/databasee/main/games/butawarna.json', ishiharaValid)

export async function loadCakLontong() {
  const { default: service } = await import('./caklontong.js')
  try {
    return await service.getQuestions()
  } catch (error) {
    console.warn('[TEBAK SOURCES] caklontong gagal:', error?.message || error)
    throw new SourceUnavailableError()
  }
}

const SURAH_NAMES = [
  'Al-Fatihah', 'Al-Baqarah', 'Ali Imran', 'An-Nisa', 'Al-Maidah', 'Al-Anam', 'Al-Araf', 'Al-Anfal', 'At-Taubah', 'Yunus',
  'Hud', 'Yusuf', 'Ar-Rad', 'Ibrahim', 'Al-Hijr', 'An-Nahl', 'Al-Isra', 'Al-Kahfi', 'Maryam', 'Taha',
  'Al-Anbiya', 'Al-Hajj', 'Al-Muminun', 'An-Nur', 'Al-Furqan', 'Asy-Syuara', 'An-Naml', 'Al-Qasas', 'Al-Ankabut', 'Ar-Rum',
  'Luqman', 'As-Sajdah', 'Al-Ahzab', 'Saba', 'Fatir', 'Yasin', 'As-Saffat', 'Sad', 'Az-Zumar', 'Gafir',
  'Fussilat', 'Asy-Syura', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jasiyah', 'Al-Ahqaf', 'Muhammad', 'Al-Fath', 'Al-Hujurat', 'Qaf',
  'Az-Zariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman', 'Al-Waqiah', 'Al-Hadid', 'Al-Mujadalah', 'Al-Hasyr', 'Al-Mumtahanah',
  'As-Saff', 'Al-Jumuah', 'Al-Munafiqun', 'At-Tagabun', 'At-Talaq', 'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', 'Al-Maarij',
  'Nuh', 'Al-Jinn', 'Al-Muzzammil', 'Al-Muddassir', 'Al-Qiyamah', 'Al-Insan', 'Al-Mursalat', 'An-Naba', 'An-Naziat', 'Abasa',
  'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Insyiqaq', 'Al-Buruj', 'At-Tariq', 'Al-Ala', 'Al-Gasyiyah', 'Al-Fajr', 'Al-Balad',
  'Asy-Syams', 'Al-Lail', 'Ad-Duha', 'Asy-Syarh', 'At-Tin', 'Al-Alaq', 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', 'Al-Adiyat',
  'Al-Qariah', 'At-Takasur', 'Al-Asr', 'Al-Humazah', 'Al-Fil', 'Quraisy', 'Al-Maun', 'Al-Kausar', 'Al-Kafirun', 'An-Nasr',
  'Al-Lahab', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas'
]

const SURAH_EXTRA_ALIASES = {
  1: ['Fatihah', 'Al Fatiha', 'Alfatihah'], 2: ['Baqarah', 'Baqoroh'], 3: ['Imran', 'Ali Imron'], 4: ['Nisa', 'Annisa'],
  5: ['Maidah', 'Almaidah'], 6: ['Anam'], 7: ['Araf'], 9: ['Taubah', 'Tawbah', 'Bara\'ah', 'Baraah'], 13: ['Rad', 'Ra\'d'],
  15: ['Hijr'], 16: ['Nahl'], 17: ['Isra', 'Bani Israil'], 18: ['Kahf', 'Kahfi', 'Al Kahf'], 20: ['Thaha', 'Tha ha'],
  21: ['Anbiya', 'Anbiyaa'], 22: ['Hajj', 'Haji'], 23: ['Mukminun', 'Mu\'minun', 'Muminun'], 24: ['Nur', 'Annur'],
  25: ['Furqan'], 26: ['Syuara', 'Syu\'ara', 'Asy Syuara'], 27: ['Naml'], 28: ['Qasas', 'Qashash'], 29: ['Ankabut'],
  30: ['Rum', 'Ar Rum', 'Arrum'], 32: ['Sajdah', 'Sajadah'], 33: ['Ahzab'], 36: ['Yaasin', 'Yaa Siin', 'Ya Sin'],
  37: ['Saffat', 'Shaffat'], 38: ['Shad'], 39: ['Zumar'], 40: ['Ghafir', 'Mukmin'], 41: ['Fushshilat', 'Hamim Sajdah'],
  42: ['Syura', 'Shura'], 43: ['Zukhruf'], 44: ['Dukhan'], 45: ['Jasiyah', 'Jatsiyah'], 46: ['Ahqaf'], 48: ['Fath', 'Fatah'],
  49: ['Hujurat'], 50: ['Qaaf'], 51: ['Zariyat', 'Dzariyat'], 52: ['Tur', 'Thur'], 53: ['Najm', 'Annajm'], 54: ['Qamar'],
  55: ['Rahman', 'Arrahman'], 56: ['Waqiah', 'Waqi\'ah', 'Waqiah'], 57: ['Hadid'], 58: ['Mujadalah', 'Mujadilah'],
  59: ['Hasyr', 'Hasyar'], 60: ['Mumtahanah', 'Mumtahinah'], 61: ['Saff', 'Shaff'], 62: ['Jumuah', 'Jumat', 'Jumu\'ah'],
  63: ['Munafiqun', 'Munafikun'], 64: ['Tagabun', 'Taghabun'], 65: ['Talaq', 'Thalaq'], 66: ['Tahrim'], 67: ['Mulk', 'Tabarak'],
  68: ['Qalam'], 69: ['Haqqah'], 70: ['Maarij', 'Ma\'arij'], 72: ['Jin', 'Jinn'], 73: ['Muzzammil', 'Muzammil'],
  74: ['Muddassir', 'Mudatsir', 'Muddatsir'], 75: ['Qiyamah', 'Kiamat'], 76: ['Insan', 'Dahr'], 77: ['Mursalat'],
  78: ['Naba', 'Annaba'], 79: ['Naziat', 'Nazi\'at'], 80: ['Abasa', '\'Abasa'], 81: ['Takwir'], 82: ['Infitar'],
  83: ['Mutaffifin', 'Muthaffifin'], 84: ['Insyiqaq'], 85: ['Buruj'], 86: ['Tariq', 'Thariq'], 87: ['Ala', 'A\'la'],
  88: ['Gasyiyah', 'Ghasyiyah'], 89: ['Fajr'], 90: ['Balad'], 91: ['Syams', 'Asy Syams'], 92: ['Lail', 'Layl'],
  93: ['Duha', 'Dhuha', 'Dluha'], 94: ['Syarh', 'Insyirah', 'Alam Nasyrah'], 95: ['Tin'], 96: ['Alaq', '\'Alaq'],
  97: ['Qadr', 'Qadar'], 98: ['Bayyinah'], 99: ['Zalzalah', 'Zilzal'], 100: ['Adiyat', '\'Adiyat'], 101: ['Qariah', 'Qari\'ah'],
  102: ['Takasur', 'Takatsur'], 103: ['Asr', '\'Asr'], 104: ['Humazah'], 105: ['Fil'], 106: ['Quraisy', 'Quraish', 'Quraysy'],
  107: ['Maun', 'Ma\'un'], 108: ['Kausar', 'Kautsar', 'Kautsar'], 109: ['Kafirun', 'Kafirun'], 110: ['Nasr', 'Nashr'],
  111: ['Lahab', 'Masad'], 112: ['Ikhlas', 'Ikhlash'], 113: ['Falaq'], 114: ['Nas', 'Annas']
}

export const SURAH_COUNT = SURAH_NAMES.length

export function surahInfo(number) {
  const n = Math.max(1, Math.min(SURAH_COUNT, Number(number) || 1))
  const name = SURAH_NAMES[n - 1]
  const plain = name.replace(/^(A[lns]|Ar|As|At|Az|Ad|Asy)-/i, '')
  const aliases = [...new Set([name, `Surah ${name}`, plain, ...(SURAH_EXTRA_ALIASES[n] || [])])]
  return { number: n, name, aliases }
}

async function fetchAyah() {
  const number = Math.floor(Math.random() * 6236) + 1
  const json = await fetchJson(`https://api.alquran.cloud/v1/ayah/${number}/ar.alafasy`, 10000)
  const ayah = json?.data
  if (!ayah?.text || !ayah?.surah?.number) throw new Error('Respons ayat tidak valid')
  return { surahNumber: Number(ayah.surah.number), text: String(ayah.text), audio: ayah.audio ? String(ayah.audio) : '' }
}

export async function loadSurah() {
  try {
    const ayah = await fetchAyah()
    return [{ kind: 'ayat', ...ayah }]
  } catch (error) {
    console.warn('[TEBAK SOURCES] ayat tidak bisa diambil, pakai soal nomor surah:', error?.message || error)
    return [{ kind: 'nomor', surahNumber: Math.floor(Math.random() * SURAH_COUNT) + 1 }]
  }
}

export const WARNA = [
  ['#e53935', ['merah']], ['#1e66f5', ['biru']], ['#2e9e4f', ['hijau']], ['#ffd600', ['kuning']],
  ['#fb8c00', ['oranye', 'jingga']], ['#8e24aa', ['ungu']], ['#ff5fa2', ['pink', 'merah muda']],
  ['#6d4c41', ['coklat', 'cokelat']], ['#9e9e9e', ['abu abu', 'abu', 'abuabu']], ['#111111', ['hitam']],
  ['#1abc9c', ['tosca']], ['#d4af37', ['emas']], ['#f5e6c8', ['krem']], ['#7b1f2b', ['marun']],
  ['#3f3d9c', ['nila']], ['#c8a2e8', ['lila', 'lavender']], ['#7fc8f8', ['biru langit']],
  ['#14377d', ['biru laut', 'navy', 'biru tua']], ['#a5e887', ['hijau muda']], ['#1b5e20', ['hijau tua']],
  ['#fa8072', ['salmon']], ['#a8ecc8', ['mint']], ['#b6f500', ['hijau limau', 'limau', 'lime']],
  ['#808000', ['zaitun']], ['#00bcd4', ['aqua', 'cyan']], ['#ffcba4', ['peach']], ['#d81b84', ['magenta']]
].map(([hex, names]) => ({ hex, names }))

const CRC_TABLE = Array.from({ length: 256 }, (unused, n) => {
  let c = n
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
function crc32(buffer) {
  let c = 0xffffffff
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function pngChunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

export async function makeSwatch(hex) {
  const { deflateSync } = await import('node:zlib')
  const width = 480
  const height = 300
  const border = 14
  const value = String(hex).replace('#', '')
  const rgb = [0, 2, 4].map(i => parseInt(value.slice(i, i + 2), 16) || 0)
  const rowSize = 1 + width * 3
  const raw = Buffer.alloc(rowSize * height, 0xff)
  for (let y = 0; y < height; y += 1) {
    raw[y * rowSize] = 0
    if (y < border || y >= height - border) continue
    for (let x = border; x < width - border; x += 1) {
      const o = y * rowSize + 1 + x * 3
      raw[o] = rgb[0]; raw[o + 1] = rgb[1]; raw[o + 2] = rgb[2]
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8; header[9] = 2
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ])
}

export { pick }
export default { loadJkt, loadIshihara, loadCakLontong, loadSurah, surahInfo, WARNA, makeSwatch, SourceUnavailableError }
