/**
 ╔══════════════════════════════
      ⧉  [NASA Name Generator] — [Fun]
 ╚══════════════════════════════

  ✧ Name         : NASA Name Generator
  ✧ Category     : fun
  ✧ Type         : Plugin CJS
  ✧ Command      : .nasa / .namaspace / .landsat
  ✧ Desc         : Ubah nama kamu jadi tile foto satelit Landsat NASA

  ── Kredit Asli ─────────────────
  ✺ Creator      : Razeerh
  ✺ Source       : https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w
  ✺ Base Web     : https://nasanamegenerator.com/

  ── Penyesuaian ─────────────────
  ✦ Disesuaikan  : 𝐍𝐚𝐤𝐚𝐧𝐨™
  ✦ Bot          : Itsuki Bot (nakano)
  ✦ Perubahan    : - ESM ke CJS (pluginConfig + handler(m, { sock }))
                   - Tampilan pesan tema Itsuki
                   - Hasil dikirim sebagai gambar WebP (frame gabungan)
                   - Fallback: kirim tile satu per satu jika frame gagal
                   - Info lokasi tiap tile ikut dikirim
                   - WebAssembly di-load dari @jsquash/webp via createRequire

  「いつき～なかの✨」 Mohon jangan hapus watermark ini
**/

const config = require('../../config')
const { createRequire } = require('module')
const { readFileSync } = require('fs')
const path = require('path')

const pluginConfig = {
    name: 'nasa',
    alias: ['namaspace', 'landsat'],
    category: 'fun',
    description: 'Ubah nama jadi tile foto satelit Landsat NASA',
    usage: '.nasa <nama>',
    example: '.nasa Itsuki',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 2,
    isEnabled: true
}

// ── Constants ─────────────────────────────────────────────────────────────────

const BASE_URL = 'https://nasanamegenerator.com'
const HOME_URL = `${BASE_URL}/`
const MAX_NAME_LENGTH = 18
const REQUEST_TIMEOUT = 20000
const ENGINE_TTL = 60 * 60 * 1000
const FRAME_GAP = 25
const FRAME_SPACE = 60
const FRAME_QUALITY = 90

const USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
]

const HTTP_STATUS = {
    200: 'OK', 400: 'Bad Request', 403: 'Forbidden',
    404: 'Not Found', 429: 'Too Many Requests',
    500: 'Internal Server Error', 503: 'Service Unavailable',
}

// ── Engine cache ──────────────────────────────────────────────────────────────

let engineCache = null
let engineCachedAt = 0

// ── WebAssembly / @jsquash init ───────────────────────────────────────────────
// @jsquash/webp adalah paket ESM, tapi kita butuh fungsinya di CJS.
// Gunakan dynamic import() — Node.js CJS mendukung ini sejak v12.

let webpModulePromise = null

function getWebpModule() {
    if (!webpModulePromise) {
        webpModulePromise = (async () => {
            // Dynamic import ESM dari CJS
            const decMod = await import('@jsquash/webp/decode.js')
            const encMod = await import('@jsquash/webp/encode.js')

            // Lokasi file .wasm — CJS pakai __filename, bukan import.meta
            const req = createRequire(__filename)
            let root
            try {
                root = path.dirname(req.resolve('@jsquash/webp/package.json'))
            } catch {
                // Fallback: cari di node_modules
                root = path.join(__dirname, '../../node_modules/@jsquash/webp')
            }

            const decWasm = readFileSync(path.join(root, 'codec/dec/webp_dec.wasm'))
            const encWasm = (() => {
                const simd = path.join(root, 'codec/enc/webp_enc_simd.wasm')
                try { return readFileSync(simd) } catch {
                    return readFileSync(path.join(root, 'codec/enc/webp_enc.wasm'))
                }
            })()

            await decMod.init(new WebAssembly.Module(decWasm))
            await encMod.init(new WebAssembly.Module(encWasm))

            return { decode: decMod.default, encode: encMod.default }
        })()
    }
    return webpModulePromise
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const sleep = ms => new Promise(r => setTimeout(r, ms))

function randomUA() {
    return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)]
}

function requestHeaders(accept) {
    return {
        'User-Agent': randomUA(),
        Accept: accept ?? 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        Referer: HOME_URL,
    }
}

async function httpGet(url, { binary = false, accept, attempts = 2 } = {}) {
    let lastErr
    for (let i = 0; i < attempts; i++) {
        try {
            const res = await fetch(url, {
                headers: requestHeaders(accept),
                signal: AbortSignal.timeout(REQUEST_TIMEOUT),
            })
            if (!res.ok) {
                const e = new Error(`HTTP ${res.status} ${HTTP_STATUS[res.status] ?? 'Unknown'}`)
                e.status = res.status
                throw e
            }
            if (binary) {
                return {
                    buffer: Buffer.from(await res.arrayBuffer()),
                    type: res.headers.get('content-type') || 'image/webp',
                }
            }
            return await res.text()
        } catch (e) {
            lastErr = e
            if (i + 1 < attempts) await sleep(600)
        }
    }
    throw lastErr
}

// ── Engine (parsing nasanamegenerator.com) ────────────────────────────────────

function parseEngine(html) {
    const serialized = html.match(/const letterDataSerialized = "((?:[^"\\]|\\.)*)";/)
    if (!serialized) throw new Error('Landsat letterData tidak ditemukan di halaman utama')

    const data = JSON.parse(JSON.parse(`"${serialized[1]}"`))
    const rawBase = html.match(/const imagesBasePath = "([^"]+)"/)?.[1] || '/images/letters'
    const imageBase = rawBase.startsWith('http')
        ? rawBase.replace(/\/$/, '')
        : `${BASE_URL}${rawBase.startsWith('/') ? '' : '/'}${rawBase.replace(/\/$/, '')}`

    let rawPools = {}
    const poolBlock = html.match(/function createLetterArrays\(\)\s*\{\s*return\s*\{([\s\S]*?)\};\s*\}/)
    if (poolBlock) {
        try { rawPools = JSON.parse(`{${poolBlock[1].replace(/([A-Z])\s*:/g, '"$1":')}}`) }
        catch { rawPools = {} }
    }

    const pools = {}
    for (const letter of Object.keys(data)) {
        const declared = rawPools[letter.toUpperCase()]
        const indexes = Array.isArray(declared)
            ? declared.filter(i => Number.isInteger(i) && data[letter][i])
            : data[letter].map((_, i) => i)
        pools[letter] = indexes
    }

    return { data, pools, imageBase }
}

async function loadEngine() {
    if (engineCache && Date.now() - engineCachedAt < ENGINE_TTL) return engineCache
    try {
        const html = await httpGet(HOME_URL)
        engineCache = parseEngine(html)
        engineCachedAt = Date.now()
        return engineCache
    } catch (e) {
        if (engineCache) return engineCache
        throw e
    }
}

// ── Tile picking ──────────────────────────────────────────────────────────────

function pickIndex(letter, engine, used) {
    const pool = engine.pools[letter] ?? []
    if (!pool.length) return null
    let candidates = pool.filter(i => !used.has(`${letter}_${i}`))
    if (!candidates.length) candidates = pool
    const idx = candidates[Math.floor(Math.random() * candidates.length)]
    used.add(`${letter}_${idx}`)
    return idx
}

function cleanLink(url) {
    return (!url || url === 'https://none.com') ? null : url
}

function buildMapsUrl(entry) {
    if (entry.maps && entry.maps !== 'https://maps.google.com') return entry.maps
    if (!entry.coordinates) return null
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(entry.coordinates)}`
}

// ── Frame builder (pakai @jsquash/webp) ──────────────────────────────────────

async function buildFrame(tiles, buffers) {
    const { decode, encode } = await getWebpModule()

    const images = []
    for (const tile of tiles) {
        const buf = buffers.get(tile.tile)
        if (!buf) throw new Error(`Buffer hilang untuk ${tile.tile}`)
        images.push(await decode(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)))
    }

    const spaces = []
    let prevPos = 0
    for (const tile of tiles) {
        spaces.push(Math.max(0, tile.position - prevPos - 1))
        prevPos = tile.position
    }

    const totalW =
        images.reduce((s, img) => s + img.width, 0) +
        FRAME_GAP * (images.length - 1) +
        spaces.reduce((s, n) => s + n * FRAME_SPACE, 0)
    const totalH = Math.max(...images.map(img => img.height))

    const data = new Uint8Array(totalW * totalH * 4).fill(255)
    let offsetX = 0

    for (let i = 0; i < images.length; i++) {
        if (i > 0) offsetX += FRAME_GAP + spaces[i] * FRAME_SPACE
        const img = images[i]
        for (let y = 0; y < img.height; y++) {
            data.set(
                img.data.subarray(y * img.width * 4, (y + 1) * img.width * 4),
                (y * totalW + offsetX) * 4
            )
        }
        offsetX += img.width
    }

    const webp = await encode(
        { width: totalW, height: totalH, data },
        { quality: FRAME_QUALITY, method: 4 }
    )

    return Buffer.from(webp)
}

// ── Core: build tiles untuk nama ─────────────────────────────────────────────

async function generateTiles(name) {
    if (!name || typeof name !== 'string') throw Object.assign(new Error('Nama harus berupa teks'), { status: 400 })
    name = name.trim()
    if (!name) throw Object.assign(new Error('Nama tidak boleh kosong'), { status: 400 })
    if (name.length > MAX_NAME_LENGTH) throw Object.assign(new Error(`Nama maksimal ${MAX_NAME_LENGTH} karakter`), { status: 400 })
    if (!/^[A-Za-z ]+$/.test(name)) throw Object.assign(new Error('Nama hanya boleh huruf A-Z dan spasi'), { status: 400 })
    if (!name.replace(/\s/g, '').length) throw Object.assign(new Error('Nama harus ada hurufnya'), { status: 400 })

    const engine = await loadEngine()
    const used = new Set()
    const tiles = []
    let position = 0

    for (const char of name) {
        position++
        if (char === ' ') continue
        const letter = char.toLowerCase()
        const idx = pickIndex(letter, engine, used)
        if (idx === null) continue
        const meta = engine.data[letter]?.[idx] ?? {}
        tiles.push({
            position,
            char: char.toUpperCase(),
            tile: `${letter}_${idx}`,
            location: meta.location ?? null,
            coordinates: meta.coordinates ?? null,
            link: cleanLink(meta.link),
            maps: buildMapsUrl(meta),
            url: `${engine.imageBase}/letter_${letter}_${idx}.webp`,
        })
    }

    if (!tiles.length) throw Object.assign(new Error('Tidak ada tile Landsat untuk nama ini'), { status: 404 })

    // Download semua gambar tile
    const buffers = new Map()
    await Promise.all(tiles.map(async tile => {
        try {
            const { buffer } = await httpGet(tile.url, { binary: true, accept: 'image/webp,image/*,*/*;q=0.8' })
            buffers.set(tile.tile, buffer)
        } catch { /* tile bisa jadi blank jika gagal */ }
    }))

    return { name, tiles, buffers }
}

// ── Handler ───────────────────────────────────────────────────────────────────

async function handler(m, { sock }) {
    const prefix = m.prefix || '.'
    const input = m.text?.trim()

    if (!input) {
        return m.reply(
            `🌌 *ɴᴀsᴀ ɴᴀᴍᴇ ɢᴇɴᴇʀᴀᴛᴏʀ* ⭐\n\n` +
            `> Ketik namamu, いつき～なかの✨ minta NASA buat fotonya dari luar angkasa~ 🛰️✨\n\n` +
            `╭─❖ 「 📋 ᴄᴀʀᴀ ᴘᴀᴋᴀɪ 」\n` +
            `┃ ◦ \`${prefix}nasa <nama>\`\n` +
            `┃ ◦ Contoh: \`${prefix}nasa Itsuki\`\n` +
            `┃ ◦ Maks. 18 karakter, huruf A-Z saja\n` +
            `╰─❖`
        )
    }

    // Validasi cepat sebelum react
    if (input.length > MAX_NAME_LENGTH) {
        return m.reply(
            `❌ *ɴᴀᴍᴀ ᴛᴇʀʟᴀʟᴜ ᴘᴀɴᴊᴀɴɢ* 💫\n\n` +
            `> Maksimal ${MAX_NAME_LENGTH} karakter ya, いつき～なかの✨ gak sanggup bawa tile segitu~ 😅`
        )
    }
    if (!/^[A-Za-z ]+$/.test(input)) {
        return m.reply(
            `❌ *ʜᴜʀᴜꜰ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ* 🌸\n\n` +
            `> Pakai huruf A-Z dan spasi aja ya~ 💖`
        )
    }

    await m.react('🕕')

    try {
        const { name, tiles, buffers } = await generateTiles(input)

        const sequence = tiles.map(t => t.tile.split('_')[1]).join('')
        const shareUrl = `${BASE_URL}/${encodeURIComponent(name)}${sequence ? `?v=${sequence}` : ''}`

        // Buat caption info tiles
        const tileLines = tiles.map(t => {
            const loc = t.location ? `  ◦ 📍 ${t.location}` : ''
            const maps = t.maps ? `  ◦ 🗺️ ${t.maps}` : ''
            return `┃ *${t.char}* ${loc}${maps ? '\n' + maps : ''}`
        }).join('\n')

        const caption =
            `🌌 *ɴᴀsᴀ ɴᴀᴍᴇ ɢᴇɴᴇʀᴀᴛᴏʀ* ⭐\n\n` +
            `╭─❖ 「 🛰️ ɪɴꜰᴏ ᴛɪʟᴇ 」\n` +
            `┃ 📛 Nama  : *${name.toUpperCase()}*\n` +
            `┃ 🔢 Tile  : ${tiles.length} huruf\n` +
            `┃ 🔗 Share : ${shareUrl}\n` +
            `╰─❖\n\n` +
            `╭─❖ 「 📍 ʟᴏᴋᴀsɪ ᴛɪᴀᴘ ʜᴜʀᴜꜰ 」\n` +
            tileLines + '\n' +
            `╰─❖\n\n` +
            `> Ini dia nama kamu difoto dari luar angkasa~ Keren kan? ✨👑\n` +
            `「いつき～なかの✨」`

        console.log(`[nasa] tiles=${tiles.length} buffers=${buffers.size}`)

        // Coba kirim sebagai frame gabungan (hanya jika semua tile berhasil didownload)
        let frameSent = false
        if (buffers.size === tiles.length && tiles.length > 0) {
            try {
                const frameBuffer = await buildFrame(tiles, buffers)
                console.log(`[nasa] frameBuffer size=${frameBuffer.length} type=${typeof frameBuffer}`)
                // Kirim sebagai JPEG bukan WebP untuk kompatibilitas maksimal
                await sock.sendMessage(m.chat, {
                    image: frameBuffer,
                    caption,
                }, { quoted: m })
                frameSent = true
                console.log('[nasa] Frame berhasil dikirim')
            } catch (frameErr) {
                console.error('[nasa] Frame build gagal, fallback ke tile satuan:', frameErr.message)
            }
        }

        // Fallback: kirim caption + tile satu per satu (tile yang berhasil saja)
        if (!frameSent) {
            await m.reply(caption)
            let sent = 0
            for (const tile of tiles) {
                const buf = buffers.get(tile.tile)
                if (!buf) {
                    console.warn(`[nasa] Buffer kosong untuk tile ${tile.tile}, skip`)
                    continue
                }
                const tileCaption = tile.location
                    ? `*${tile.char}* — 📍 ${tile.location}${tile.maps ? '\n🗺️ ' + tile.maps : ''}`
                    : `*${tile.char}*`
                await sock.sendMessage(m.chat, {
                    image: buf,
                    mimetype: 'image/webp',
                    caption: tileCaption,
                }, { quoted: m })
                sent++
                await sleep(400)
            }
            console.log(`[nasa] Fallback: ${sent}/${tiles.length} tile dikirim`)
        }

        await m.react('✅')
    } catch (err) {
        console.error('[nasanamegenerator] Error:', err)
        await m.react('❌')
        const msg = err.status === 400
            ? err.message
            : err.message || 'Terjadi kesalahan saat menghubungi NASA~'
        return m.reply(
            `❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ* 💫\n\n` +
            `> ${msg}\n\n` +
            `> Coba lagi ya, いつき～なかの✨ percaya next take pasti berhasil~ ⭐`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}