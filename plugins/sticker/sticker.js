const fs = require('fs')
const path = require('path')
const { exec } = require('child_process')
const { promisify } = require('util')
const https = require('https')
const http = require('http')
const config = require('../../config')

const execAsync = promisify(exec)

const pluginConfig = {
    name: 'sticker',
    alias: ['s', 'stiker', 'stickergif'],
    category: 'sticker',
    description: 'Membuat sticker dari gambar/video, termasuk dari link (Pinterest, Giphy, URL langsung, dll)',
    usage: '.s [--crop] [--resize WxH] [--circle] [--rounded] [URL]',
    example: '.s --crop\n.s --resize 256x256\n.s --circle\n.s --rounded\n.s https://pin.it/xxxxx\n.s https://i.pinimg.com/originals/xx.jpg',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

// ─── Regex & constants ─────────────────────────────────────────
const URL_REGEX = /https?:\/\/[^\s]+/gi

// Pola domain yang dikenali beserta tipe kontennya
const LINK_PROFILES = [
    { pattern: /pin\.it\//i,            type: 'pinterest-short' },
    { pattern: /pinterest\.\w+\//i,     type: 'pinterest' },
    { pattern: /pinimg\.com\//i,         type: 'direct-image' },
    { pattern: /giphy\.com\//i,          type: 'giphy' },
    { pattern: /tenor\.com\//i,          type: 'tenor' },
    { pattern: /imgur\.com\//i,          type: 'imgur' },
    { pattern: /media\d*\.giphy\.com/i,  type: 'direct-image' },
    { pattern: /\.(mp4|webm|mov)(\?.*)?$/i, type: 'direct-video' },
    { pattern: /\.(jpg|jpeg|png|webp)(\?.*)?$/i, type: 'direct-image' },
    // gif sengaja tidak masuk direct-image/direct-video — harus lewat magic bytes
]

// ─── URL helpers ───────────────────────────────────────────────

function detectLinkType(url) {
    for (const profile of LINK_PROFILES) {
        if (profile.pattern.test(url)) return profile.type
    }
    return 'unknown'
}

/**
 * Deteksi tipe media dari magic bytes buffer, lalu fallback ke URL dan Content-Type.
 * Return: 'image' | 'video' | 'gif' | 'unknown'
 */
function detectMediaType(buffer, url = '', contentType = '') {
    if (buffer && buffer.length >= 12) {
        // MP4 / MOV — ftyp box
        if (buffer[4] === 0x66 && buffer[5] === 0x74 && buffer[6] === 0x79 && buffer[7] === 0x70) {
            return 'video'
        }
        // WebM / MKV
        if (buffer[0] === 0x1A && buffer[1] === 0x45 && buffer[2] === 0xDF && buffer[3] === 0xA3) {
            return 'video'
        }
        // GIF87a / GIF89a
        if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) {
            return 'gif'
        }
        // PNG
        if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
            return 'image'
        }
        // JPEG
        if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
            return 'image'
        }
        // WebP — RIFF....WEBP
        if (
            buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
            buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50
        ) {
            return 'image'
        }
    }

    // Fallback ke ekstensi URL
    const urlClean = url.split('?')[0].toLowerCase()
    if (/\.(mp4|webm|mov|avi|mkv)$/.test(urlClean)) return 'video'
    if (/\.gif$/.test(urlClean)) return 'gif'
    if (/\.(jpg|jpeg|png|webp|bmp)$/.test(urlClean)) return 'image'

    // Fallback ke Content-Type
    if (contentType.includes('video')) return 'video'
    if (contentType.includes('gif')) return 'gif'
    if (contentType.includes('image')) return 'image'

    return 'unknown'
}

/**
 * Fetch buffer dari URL dengan follow redirect.
 * Mengembalikan { buffer, contentType, finalUrl }
 */
function fetchUrl(url, maxRedirects = 8) {
    return new Promise((resolve, reject) => {
        const attempt = (currentUrl, redirectsLeft) => {
            const lib = currentUrl.startsWith('https') ? https : http
            const req = lib.get(currentUrl, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Linux; Android 12; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Referer': 'https://www.google.com/'
                },
                timeout: 20000
            }, (res) => {
                // Follow redirect
                if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirectsLeft > 0) {
                    let nextUrl = res.headers.location
                    if (!nextUrl.startsWith('http')) {
                        const base = new URL(currentUrl)
                        nextUrl = nextUrl.startsWith('/')
                            ? `${base.protocol}//${base.host}${nextUrl}`
                            : `${base.protocol}//${base.host}/${nextUrl}`
                    }
                    res.resume()
                    return attempt(nextUrl, redirectsLeft - 1)
                }

                if (res.statusCode < 200 || res.statusCode >= 400) {
                    res.resume()
                    return reject(new Error(`HTTP ${res.statusCode} dari ${currentUrl}`))
                }

                const chunks = []
                res.on('data', chunk => chunks.push(chunk))
                res.on('end', () => resolve({
                    buffer: Buffer.concat(chunks),
                    contentType: res.headers['content-type'] || '',
                    finalUrl: currentUrl
                }))
                res.on('error', reject)
            })
            req.on('error', reject)
            req.on('timeout', () => { req.destroy(); reject(new Error('Request timeout')) })
        }
        attempt(url, maxRedirects)
    })
}

/**
 * Ambil URL media asli dari halaman Pinterest.
 */
async function resolvePinterest(url) {
    const { buffer } = await fetchUrl(url)
    const html = buffer.toString('utf8')

    // Cari video dulu (pin animasi)
    const videoMeta = html.match(/<meta[^>]+property=["']og:video["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/<meta[^>]+content=["']([^"']+\.mp4[^"']*)["'][^>]+property=["']og:video["']/i)
    if (videoMeta) {
        return { url: videoMeta[1].replace(/&amp;/g, '&'), isVideo: true }
    }

    // Fallback ke gambar
    const imageMeta = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)
    if (imageMeta) {
        let imgUrl = imageMeta[1].replace(/&amp;/g, '&')
        // Upgrade resolusi Pinterest ke originals
        imgUrl = imgUrl.replace(/\/\d+x\//, '/originals/')
        return { url: imgUrl, isVideo: false }
    }

    throw new Error('Tidak bisa menemukan media di halaman Pinterest ini')
}

/**
 * Ambil URL media asli dari halaman Giphy.
 */
async function resolveGiphy(url) {
    const { buffer } = await fetchUrl(url)
    const html = buffer.toString('utf8')

    // Cari video mp4 dulu
    const videoMeta = html.match(/<meta[^>]+property=["']og:video["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/"mp4":"([^"]+\.mp4[^"]*)"/i)
    if (videoMeta) {
        return { url: videoMeta[1].replace(/&amp;/g, '&').replace(/\\/g, ''), isVideo: true }
    }

    // Fallback ke GIF (akan dideteksi ulang via magic bytes → jadi video stiker)
    const imageMeta = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
    if (imageMeta) {
        return { url: imageMeta[1].replace(/&amp;/g, '&'), isVideo: null } // null = biar magic bytes yg putuskan
    }

    throw new Error('Tidak bisa menemukan media di halaman Giphy ini')
}

/**
 * Ambil URL media asli dari halaman Tenor.
 */
async function resolveTenor(url) {
    const { buffer } = await fetchUrl(url)
    const html = buffer.toString('utf8')

    const videoMeta = html.match(/<meta[^>]+property=["']og:video["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/content="([^"]+\.mp4[^"]*)"/i)
    if (videoMeta) {
        return { url: videoMeta[1].replace(/&amp;/g, '&'), isVideo: true }
    }

    const imageMeta = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
    if (imageMeta) {
        return { url: imageMeta[1].replace(/&amp;/g, '&'), isVideo: null }
    }

    throw new Error('Tidak bisa menemukan media di halaman Tenor ini')
}

/**
 * Ambil media dari Imgur.
 */
async function resolveImgur(url) {
    if (/\.(jpg|jpeg|png|gif|mp4|webm)$/i.test(url)) {
        const isVideo = /\.(mp4|webm)$/i.test(url) ? true : /\.gif$/i.test(url) ? null : false
        return { url, isVideo }
    }

    const match = url.match(/imgur\.com\/([a-zA-Z0-9]+)/)
    if (match) {
        const id = match[1]
        const mp4Url = `https://i.imgur.com/${id}.mp4`
        try {
            const { contentType } = await fetchUrl(mp4Url)
            if (contentType.includes('video')) return { url: mp4Url, isVideo: true }
        } catch {}
        return { url: `https://i.imgur.com/${id}.jpg`, isVideo: false }
    }

    throw new Error('Format URL Imgur tidak dikenali')
}

/**
 * Resolve URL apapun jadi { buffer, isVideo }.
 * isVideo = true → sendVideoAsSticker, false → sendImageAsSticker
 */
async function resolveLink(rawUrl) {
    const linkType = detectLinkType(rawUrl)

    let resolvedUrl = rawUrl
    let hintIsVideo = null // null = belum tahu, biar magic bytes putuskan

    if (linkType === 'pinterest-short' || linkType === 'pinterest') {
        const resolved = await resolvePinterest(rawUrl)
        resolvedUrl = resolved.url
        hintIsVideo = resolved.isVideo
    } else if (linkType === 'giphy') {
        const resolved = await resolveGiphy(rawUrl)
        resolvedUrl = resolved.url
        hintIsVideo = resolved.isVideo
    } else if (linkType === 'tenor') {
        const resolved = await resolveTenor(rawUrl)
        resolvedUrl = resolved.url
        hintIsVideo = resolved.isVideo
    } else if (linkType === 'imgur') {
        const resolved = await resolveImgur(rawUrl)
        resolvedUrl = resolved.url
        hintIsVideo = resolved.isVideo
    } else if (linkType === 'direct-video') {
        hintIsVideo = true
    } else if (linkType === 'direct-image') {
        hintIsVideo = false
    } else {
        // Unknown — coba scrape og:video / og:image
        try {
            const { buffer: htmlBuf } = await fetchUrl(rawUrl)
            const html = htmlBuf.toString('utf8')
            const videoMeta = html.match(/<meta[^>]+property=["']og:video["'][^>]+content=["']([^"']+)["']/i)
            const imageMeta = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
            if (videoMeta) {
                resolvedUrl = videoMeta[1].replace(/&amp;/g, '&')
                hintIsVideo = true
            } else if (imageMeta) {
                resolvedUrl = imageMeta[1].replace(/&amp;/g, '&')
                // biarkan null — magic bytes yang putuskan (mungkin GIF)
            }
        } catch {}
    }

    // Download media final
    const { buffer, contentType, finalUrl } = await fetchUrl(resolvedUrl)

    // ── Deteksi tipe dari magic bytes (sumber paling akurat) ──
    const detected = detectMediaType(buffer, finalUrl || resolvedUrl, contentType)

    let isVideo
    if (detected === 'video') {
        isVideo = true
    } else if (detected === 'gif') {
        // GIF harus jadi stiker animasi (sendVideoAsSticker)
        isVideo = true
    } else if (detected === 'image') {
        isVideo = false
    } else {
        // magic bytes tidak dikenali — pakai hint dari resolver
        // Kalau hint juga null, default ke false (gambar)
        isVideo = hintIsVideo === true
    }

    return { buffer, isVideo }
}

// ─── Option parser ─────────────────────────────────────────────

function parseOptions(args) {
    const options = {
        crop: false,
        resize: null,
        circle: false,
        rounded: false,
        packname: null,
        author: null,
        url: null
    }

    for (let i = 0; i < args.length; i++) {
        const arg = args[i]
        if (arg === '--crop' || arg === '-c') {
            options.crop = true
        } else if (arg === '--resize' || arg === '-r') {
            if (args[i + 1] && /^\d+x\d+$/i.test(args[i + 1])) {
                options.resize = args[i + 1]
                i++
            }
        } else if (arg === '--circle') {
            options.circle = true
        } else if (arg === '--rounded') {
            options.rounded = true
        } else if (/^https?:\/\//i.test(arg)) {
            if (!options.url) options.url = arg
        } else if (!arg.startsWith('-') && !options.packname) {
            options.packname = arg
        } else if (!arg.startsWith('-') && options.packname && !options.author) {
            options.author = arg
        }
    }

    return options
}

// ─── FFmpeg processors ─────────────────────────────────────────


async function normalizeVideoBuffer(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error('Data video kosong atau gagal diunduh.')
    }

    const tempDir = path.join(process.cwd(), 'temp')
    fs.mkdirSync(tempDir, { recursive: true })

    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const inputPath = path.join(tempDir, `video_in_${id}.bin`)
    const outputPath = path.join(tempDir, `video_out_${id}.mp4`)

    try {
        fs.writeFileSync(inputPath, buffer)

        // Pastikan FFmpeg bisa membaca media sumber.
        const { stdout } = await execAsync(
            `ffprobe -v error -show_entries format=duration ` +
            `-of default=noprint_wrappers=1:nokey=1 "${inputPath}"`
        )

        const duration = Number.parseFloat(stdout.trim())

        if (!Number.isFinite(duration) || duration <= 0) {
            throw new Error('Format video tidak valid atau durasinya tidak terbaca.')
        }

        if (duration > 10) {
            throw new Error(
                `Video berdurasi ${duration.toFixed(1)} detik. Maksimal 10 detik.`
            )
        }

        // Normalisasi menjadi MP4 H.264 yang kompatibel.
        await execAsync(
            `ffmpeg -hide_banner -loglevel error -y ` +
            `-i "${inputPath}" -t 10 ` +
            `-vf "fps=15,scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black" ` +
            `-an -c:v libx264 -pix_fmt yuv420p ` +
            `-movflags +faststart "${outputPath}"`
        )

        if (!fs.existsSync(outputPath) || fs.statSync(outputPath).size === 0) {
            throw new Error('FFmpeg tidak menghasilkan video output.')
        }

        // Validasi output sebelum dikirim ke fungsi sticker.
        await execAsync(
            `ffprobe -v error -select_streams v:0 ` +
            `-show_entries stream=codec_name -of csv=p=0 "${outputPath}"`
        )

        return fs.readFileSync(outputPath)
    } finally {
        for (const file of [inputPath, outputPath]) {
            try {
                if (fs.existsSync(file)) fs.unlinkSync(file)
            } catch {}
        }
    }
}


async function processImage(inputPath, outputPath, options) {
    let filters = []

    if (options.resize) {
        const [width, height] = options.resize.split('x').map(Number)
        filters.push(`scale=${width}:${height}:force_original_aspect_ratio=decrease`)
        filters.push(`pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=0x00000000`)
    }

    if (options.crop) {
        filters.push(`crop='min(iw,ih)':'min(iw,ih)'`)
        filters.push(`scale=512:512`)
    }

    if (options.circle) {
        filters.push(`format=rgba`)
        filters.push(`geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(gt(pow(X-W/2,2)+pow(Y-H/2,2),pow(min(W,H)/2,2)),0,255)'`)
    }

    if (options.rounded) {
        const radius = 50
        filters.push(`format=rgba`)
        filters.push(`geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lt(X,${radius})*lt(Y,${radius})*gt(pow(${radius}-X,2)+pow(${radius}-Y,2),pow(${radius},2)),0,if(gt(X,W-${radius})*lt(Y,${radius})*gt(pow(X-W+${radius},2)+pow(${radius}-Y,2),pow(${radius},2)),0,if(lt(X,${radius})*gt(Y,H-${radius})*gt(pow(${radius}-X,2)+pow(Y-H+${radius},2),pow(${radius},2)),0,if(gt(X,W-${radius})*gt(Y,H-${radius})*gt(pow(X-W+${radius},2)+pow(Y-H+${radius},2),pow(${radius},2)),0,255))))'`)
    }

    if (filters.length === 0) {
        fs.copyFileSync(inputPath, outputPath)
        return
    }

    const filterStr = filters.join(',')
    await execAsync(`ffmpeg -i "${inputPath}" -vf "${filterStr}" -y "${outputPath}"`)
}

async function processVideo(inputPath, outputPath, options) {
    let filters = []

    if (options.resize) {
        const [width, height] = options.resize.split('x').map(Number)
        filters.push(`scale=${width}:${height}:force_original_aspect_ratio=decrease`)
        filters.push(`pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black`)
    }

    if (options.crop) {
        filters.push(`crop='min(iw,ih)':'min(iw,ih)'`)
        filters.push(`scale=512:512`)
    }

    if (filters.length === 0) {
        fs.copyFileSync(inputPath, outputPath)
        return
    }

    const filterStr = filters.join(',')
    await execAsync(`ffmpeg -i "${inputPath}" -vf "${filterStr}" -c:a copy -y "${outputPath}"`)
}

// ─── Main handler ──────────────────────────────────────────────

async function handler(m, { sock, config: botConfig }) {
    const isImage   = m.isImage   || (m.quoted && m.quoted.type === 'imageMessage')
    const isVideo   = m.isVideo   || (m.quoted && m.quoted.type === 'videoMessage')
    const isSticker = m.isSticker || (m.quoted && m.quoted.type === 'stickerMessage')

    const options = parseOptions(m.args || [])

    // Cek URL di teks pesan jika tidak ada URL di args
    if (!options.url) {
        const text = m.text || m.body || ''
        const urlMatches = text.match(URL_REGEX)
        if (urlMatches) options.url = urlMatches[0]
    }

    const hasMedia = isImage || isVideo || isSticker
    const hasLink  = !!options.url

    if (!hasMedia && !hasLink) {
        await m.reply(
            `╭─❖ *sᴛɪᴄᴋᴇʀ ᴍᴀᴋᴇʀ* ⭐\n` +
            `┃\n` +
            `┃ Kirim/reply gambar atau video\n` +
            `┃ atau sertakan link media!\n` +
            `┃\n` +
            `┃ *ᴏᴘsɪ:*\n` +
            `┃ › \`--crop\` — Crop jadi kotak\n` +
            `┃ › \`--resize WxH\` — Resize ukuran\n` +
            `┃ › \`--circle\` — Bentuk lingkaran\n` +
            `┃ › \`--rounded\` — Sudut melengkung\n` +
            `┃\n` +
            `┃ *ʟɪɴᴋ ʏᴀɴɢ ᴅɪᴅᴜᴋᴜɴɢ:*\n` +
            `┃ › Pinterest (pin.it / pinterest.com)\n` +
            `┃ › Giphy & Tenor (GIF animasi)\n` +
            `┃ › Imgur\n` +
            `┃ › Direct URL gambar/video\n` +
            `┃\n` +
            `┃ *ᴄᴏɴᴛᴏʜ:*\n` +
            `┃ › \`${m.prefix}s --crop\`\n` +
            `┃ › \`${m.prefix}s https://pin.it/xxxxx\`\n` +
            `┃ › \`${m.prefix}s https://pin.it/xxx --circle\`\n` +
            `╰❖ ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ 🌸`
        )
        return
    }

    await m.react('🕕')

    const packname = options.packname || botConfig.sticker?.packname || botConfig.bot?.name || 'Ourin-AI'
    const author   = options.author   || botConfig.sticker?.author   || botConfig.owner?.name || 'Bot'

    try {
        let buffer
        let mediaIsVideo = false
        let actualMediaType = 'unknown'

        if (hasLink) {
            // ── Mode link ──────────────────────────────────────
            try {
                const result = await resolveLink(options.url)
                buffer = result.buffer
                mediaIsVideo = result.isVideo
            } catch (err) {
                await m.reply(`❌ Gagal mengambil media dari link!\n\n_${err.message}_`)
                await m.react('❌')
                return
            }
        } else {
            // ── Mode media (quoted / attach) ───────────────────
            if (m.quoted && m.quoted.isMedia) {
                buffer = await m.quoted.download()
            } else if (m.isMedia) {
                buffer = await m.download()
            }

            if (!buffer) {
                await m.reply('❌ Gagal mendownload media!')
                await m.react('❌')
                return
            }

            mediaIsVideo = isVideo
            console.log('[STICKER DEBUG]', JSON.stringify({
    quotedType: m.quoted?.type,
    quotedIsMedia: m.quoted?.isMedia,
    messageIsImage: m.isImage,
    messageIsVideo: m.isVideo,
    bufferIsBuffer: Buffer.isBuffer(buffer),
    bufferLength: buffer?.length,
    firstBytes: Buffer.isBuffer(buffer)
        ? buffer.subarray(0, 16).toString('hex')
        : null,
    detectedType: Buffer.isBuffer(buffer)
        ? detectMediaType(buffer)
        : 'not-buffer'
}, null, 2))
        }
        
        // Deteksi ulang berdasarkan isi buffer, bukan hanya metadata pesan.
if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Buffer media kosong atau gagal diunduh.')
}

actualMediaType = detectMediaType(buffer)

if (actualMediaType === 'image') {
    mediaIsVideo = false
} else if (actualMediaType === 'video' || actualMediaType === 'gif') {
    mediaIsVideo = true
} else {
    throw new Error(
        'Format media tidak dikenali. Pastikan media berhasil diunduh melalui Baileys.'
    )
}

        // Validasi durasi video
        if (mediaIsVideo) {
            const tempDir = path.join(process.cwd(), 'temp')
            if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })

            const tempVideo = path.join(tempDir, `dur_${Date.now()}.mp4`)
            fs.writeFileSync(tempVideo, buffer)

            try {
                const { stdout } = await execAsync(
                    `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${tempVideo}"`
                )
                const duration = parseFloat(stdout.trim())

                if (duration > 10) {
                    await m.reply(`❌ Video terlalu panjang!\n\n› Durasi: ${duration.toFixed(1)} detik\n› Maksimal: 10 detik`)
                    await m.react('❌')
                    if (fs.existsSync(tempVideo)) fs.unlinkSync(tempVideo)
                    return
                }
            } catch {}

            if (fs.existsSync(tempVideo)) fs.unlinkSync(tempVideo)
        }

        const hasProcessing = options.crop || options.resize || options.circle || options.rounded
        // Untuk mode link, isSticker selalu false jadi shouldProcess bisa jalan normal
        const shouldProcess = hasProcessing && !(isSticker && !hasLink)

        if (shouldProcess) {
            const tempDir = path.join(process.cwd(), 'temp')
            if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })

            const ext = mediaIsVideo ? 'mp4' : 'png'
            const inputPath  = path.join(tempDir, `sticker_in_${Date.now()}.${ext}`)
            const outputPath = path.join(tempDir, `sticker_out_${Date.now()}.${ext}`)

            fs.writeFileSync(inputPath, buffer)


            try {
                if (!mediaIsVideo) {
                    await processImage(inputPath, outputPath, options)
                } else {
                    await processVideo(inputPath, outputPath, options)
                }

                if (!fs.existsSync(outputPath) || fs.statSync(outputPath).size === 0) {
                    throw new Error('File hasil pemrosesan kosong.')
                }

                buffer = fs.readFileSync(outputPath)
            } catch (err) {
                throw new Error(`Gagal memproses media: ${err.message}`)
            } finally {
                if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath)
                if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath)
            }
         }
         
         console.log('[STICKER SEND]', JSON.stringify({
    mediaIsVideo,
    actualMediaType,
    bufferIsBuffer: Buffer.isBuffer(buffer),
    bufferLength: buffer?.length,
    firstBytes: Buffer.isBuffer(buffer)
        ? buffer.subarray(0, 16).toString('hex')
        : null
}, null, 2))

// Kirim sticker sesuai format media yang sebenarnya.
if (mediaIsVideo) {
    buffer = await normalizeVideoBuffer(buffer)

    await sock.sendVideoAsSticker(
        m.chat,
        buffer,
        m,
        { packname, author }
    )
} else {
    await sock.sendImageAsSticker(
        m.chat,
        buffer,
        m,
        { packname, author }
    )
}

await m.react('✅')

    } catch (error) {
        await m.reply(`❌ Gagal membuat sticker!\n\n_${error.message}_`)
        await m.react('❌')
    }
}

module.exports = {
    config: pluginConfig,
    handler
}