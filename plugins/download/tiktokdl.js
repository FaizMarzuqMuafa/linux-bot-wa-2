const { vamxTiktok } = require('../../src/lib/vamx')
const axios = require('axios')
const FormData = require('form-data')
const fetch = require('node-fetch')
const crypto = require('crypto')
const { queueFFmpeg } = require('../../src/lib/ffmpegQueue')
const { extractTikTokUrl, resolveTikTokUrl, isCanonicalTikTokUrl } = require('../../src/scraper/tiktok')
const config = require('../../config')
const fs = require('fs')
const path = require('path')

const pluginConfig = {
    name: 'tiktokdl',
    alias: ['ttdown', 'tiktok', 'tt', 'ttmp4'],
    category: 'download',
    description: 'Download video TikTok tanpa watermark',
    usage: '.tiktok <url>',
    example: '.tiktok https://vt.tiktok.com/xxx',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

const MAX_RETRY = 10
const RETRY_DELAY_MS = 1500

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms))
}

async function downloadBuffer(url) {
    const resp = await axios.get(url, {
        timeout: 30000,
        responseType: 'arraybuffer',
        maxRedirects: 5,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36',
            Referer: 'https://www.tiktok.com/'
        }
    })
    return Buffer.from(resp.data)
}

function isValidMp4Buffer(buf) {
    if (!buf || buf.length < 10000) return false
    return buf.slice(4, 8).toString('ascii') === 'ftyp'
}

// ─── Deteksi codec kasar dari isi file (avc1 = H.264, hvc1/hev1 = HEVC) ─
function detectCodec(buf) {
    return {
        hevc: buf.includes('hvc1') || buf.includes('hev1'),
        avc: buf.includes('avc1')
    }
}

// ─── Pastikan video H.264 (HEVC gak playable di banyak WA client) ─
// - Sudah H.264 -> langsung pakai, gak perlu transcode (cepat, gak bergantung ffmpeg)
// - HEVC/gak jelas -> transcode, dengan 2 percobaan (kedua tanpa faststart)
async function ensureH264(videoBuffer) {
    const { hevc, avc } = detectCodec(videoBuffer)
    if (avc && !hevc) {
        console.log('[TikTokDL] Video sudah H.264, skip transcode')
        return videoBuffer
    }

    const tempDir = path.join(process.cwd(), 'temp')
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })

    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const inputPath = path.join(tempDir, `tt_raw_${stamp}.mp4`)
    const outputPath = path.join(tempDir, `tt_h264_${stamp}.mp4`)

    const attempts = [
        `ffmpeg -y -i "${inputPath}" -c:v libx264 -preset veryfast -crf 26 -profile:v baseline -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "${outputPath}"`,
        `ffmpeg -y -i "${inputPath}" -c:v libx264 -preset veryfast -crf 28 -pix_fmt yuv420p -c:a aac -b:a 128k "${outputPath}"`
    ]

    try {
        fs.writeFileSync(inputPath, videoBuffer)

        let lastErr = null
        for (let i = 0; i < attempts.length; i++) {
            try {
                if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath)

                await queueFFmpeg(attempts[i])

                if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 10000) {
                    return fs.readFileSync(outputPath)
                }
                throw new Error('output transcode kosong')
            } catch (e) {
                lastErr = e
                console.warn(`[TikTokDL] Transcode H.264 percobaan ${i + 1}/${attempts.length} gagal: ${e.message}`)
            }
        }

        throw lastErr || new Error('Gagal transcode video ke H.264')
    } finally {
        if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath)
        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath)
    }
}

// ─── Upload ulang ke host bersih (biar WA fetch dari sini, bukan CDN asli) ─

// Catatan GitHub: url -> { path, sha, ... } buat dihapus lagi setelah video terkirim ke WA
const githubHosted = new Map()

async function uploadToGithub(buffer) {
    const gh = config.github || {}
    const token = gh.token
    const owner = gh.owner
    const repo = gh.repo
    const branch = gh.branch || 'main'
    const folder = gh.folder || 'uploads'

    if (!token || !owner || !repo) throw new Error('GitHub belum dikonfigurasi (token/owner/repo kosong)')

    const filePath = `${folder}/tiktokdl/tt-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.mp4`

    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json',
            'Content-Type': 'application/json',
            'User-Agent': 'nakano-tiktokdl'
        },
        body: JSON.stringify({
            message: 'tiktokdl: temp upload',
            content: buffer.toString('base64'),
            branch
        }),
        timeout: 120000
    })

    if (!res.ok) {
        const err = await res.text().catch(() => '')
        throw new Error(`GitHub gagal (${res.status}): ${err.slice(0, 150)}`)
    }

    const data = await res.json()
    const sha = data?.content?.sha
    if (!sha) throw new Error('GitHub gagal: sha tidak ada di response')

    const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`
    githubHosted.set(url, { path: filePath, sha, owner, repo, branch, token })
    return url
}

// Hapus file GitHub hasil rehost (kalau url ini memang dari GitHub). Aman dipanggil tanpa await.
async function cleanupHosted(url) {
    const info = githubHosted.get(url)
    if (!info) return
    githubHosted.delete(url)

    for (let attempt = 1; attempt <= 2; attempt++) {
        try {
            const res = await fetch(`https://api.github.com/repos/${info.owner}/${info.repo}/contents/${info.path}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${info.token}`,
                    'Accept': 'application/vnd.github+json',
                    'Content-Type': 'application/json',
                    'User-Agent': 'nakano-tiktokdl'
                },
                body: JSON.stringify({
                    message: 'tiktokdl: hapus temp upload',
                    sha: info.sha,
                    branch: info.branch
                }),
                timeout: 30000
            })

            if (res.ok || res.status === 404) {
                console.log(`[TikTokDL] File GitHub dihapus: ${info.path}`)
                return
            }

            const err = await res.text().catch(() => '')
            throw new Error(`HTTP ${res.status}: ${err.slice(0, 150)}`)
        } catch (e) {
            console.warn(`[TikTokDL] Hapus file GitHub gagal (percobaan ${attempt}/2): ${e.message}`)
            if (attempt < 2) await sleep(2000)
        }
    }
}

async function uploadToCatbox(buffer) {
    const form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('fileToUpload', buffer, { filename: 'tiktok.mp4', contentType: 'video/mp4' })
    const res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form, headers: form.getHeaders() })
    if (!res.ok) throw new Error('Catbox gagal')
    const url = await res.text()
    if (!url.startsWith('http')) throw new Error('Invalid response')
    return url
}

async function uploadToLitterbox(buffer) {
    const form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('time', '72h')
    form.append('fileToUpload', buffer, { filename: 'tiktok.mp4', contentType: 'video/mp4' })
    const res = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', { method: 'POST', body: form, headers: form.getHeaders() })
    if (!res.ok) throw new Error('Litterbox gagal')
    const url = await res.text()
    if (!url.startsWith('http')) throw new Error('Invalid response')
    return url
}

async function uploadToKappa(buffer) {
    const form = new FormData()
    form.append('file', buffer, { filename: 'tiktok.mp4', contentType: 'video/mp4' })
    const res = await fetch('https://kappa.lol/api/upload', {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'User-Agent': 'Mozilla/5.0' },
        timeout: 60000
    })
    if (!res.ok) throw new Error('Kappa gagal')
    const data = JSON.parse(await res.text())
    if (!data?.link) throw new Error('Invalid response')
    return data.link
}

async function uploadToPone(buffer) {
    const form = new FormData()
    form.append('files[]', buffer, { filename: 'tiktok.mp4', contentType: 'video/mp4' })
    const res = await fetch('https://pone.rs/upload.php', {
        method: 'POST', body: form,
        headers: {
            ...form.getHeaders(),
            'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36',
            'accept': '*/*',
            'origin': 'https://pone.rs',
            'referer': 'https://pone.rs/'
        },
        timeout: 60000
    })
    if (!res.ok) throw new Error('Pone gagal')
    const data = await res.json()
    const url = data?.files?.[0]?.url?.replaceAll('\\/', '/') || null
    if (!data?.success || !url) throw new Error('Invalid response')
    return url
}

async function rehostVideo(buffer) {
    // GitHub paling pertama (dihapus lagi setelah terkirim), Pone paling terakhir
    const uploaders = [uploadToGithub, uploadToCatbox, uploadToLitterbox, uploadToKappa, uploadToPone]
    let lastErr = null
    for (const fn of uploaders) {
        try {
            return await fn(buffer)
        } catch (e) {
            lastErr = e
            console.log(`[TikTokDL] Rehost gagal: ${e.message}`)
        }
    }
    throw lastErr || new Error('Semua host rehost gagal')
}

// ─── VALIDASI: download buffer, cek ftyp, kalau valid langsung return buffer ──
async function isValidMp4(url) {
    try {
        const buf = await downloadBuffer(url)
        return isValidMp4Buffer(buf) ? buf : false
    } catch {
        return false
    }
}

// ─── API 1: api-faa.my.id (primary, retry 10x) ────────────────────────────
async function tryFaaApi(url) {
    let lastErr = null
    for (let i = 1; i <= MAX_RETRY; i++) {
        try {
            const res = await vamxTiktok(url)
            if (!res?.status) throw new Error('API faa: status false')
            const result = res.result

            // Slide beneran: type image DAN ada isinya
            if (result?.type === 'image' && Array.isArray(result.data) && result.data.length) {
                return { isImage: true }
            }

            const candidates = [
                result?.alternatives?.hd,
                result?.alternatives?.selected,
                result?.alternatives?.sd,
                result?.data
            ].filter(u => typeof u === 'string' && u.startsWith('http'))

            // Kerangka kosong -> anggap gagal, biar retry jalan
            if (!candidates.length) throw new Error('API faa: response kosong')

            let videoBuffer = null
            for (const c of candidates) {
                const buf = await isValidMp4(c)
                if (buf) {
                    videoBuffer = buf
                    break
                }
                console.warn(`[TikTokDL] faa kandidat korup, coba berikutnya...`)
            }

            if (!videoBuffer) throw new Error('API faa: semua kandidat nowm korup')

            // Pastikan H.264 -> jaga-jaga sumbernya HEVC (valid tapi gak playable
            // di banyak WA client walau lolos validasi ftyp)
            const h264Buffer = await ensureH264(videoBuffer)

            const hostedUrl = await rehostVideo(h264Buffer)
            console.log(`[TikTokDL] Rehosted ke: ${hostedUrl}`)

            return {
                videoUrl: hostedUrl,
                title: result.title || 'TikTok Video',
                duration: result.duration || '-',
                author: result.author?.nickname || '-'
            }
        } catch (e) {
            lastErr = e
            console.warn(`[TikTokDL] faa attempt ${i}/${MAX_RETRY}: ${e.message}`)
            if (i < MAX_RETRY) await sleep(RETRY_DELAY_MS)
        }
    }
    throw lastErr
}

// ─── FALLBACK #1: scrape langsung dari halaman TikTok (gak gantung API luar) ─
function extractItemStruct(html) {
    // api-data
    const apiMatch = html.match(/<script id="api-data"[^>]*>([\s\S]*?)<\/script>/)
    if (apiMatch) {
        try {
            const j = JSON.parse(apiMatch[1])
            const s = j?.videoDetail?.itemInfo?.itemStruct || j?.itemInfo?.itemStruct

            if (s) return s

            if (j?.ItemModule) {
                const firstId = Object.keys(j.ItemModule)[0]
                if (firstId && j.ItemModule[firstId]) {
                    return j.ItemModule[firstId]
                }
            }
        } catch {}
    }

    // Universal Data
    const uniMatch = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/)
    if (uniMatch) {
        try {
            const j = JSON.parse(uniMatch[1])
            const defaultScope = j?.__DEFAULT_SCOPE__ || {}

            for (const key of Object.keys(defaultScope)) {
                const s = defaultScope[key]?.itemInfo?.itemStruct
                if (s) return s
            }
        } catch {}
    }

    return null
}

async function tryScrapeTiktok(url) {
    const { data: html, status } = await axios.get(url, {
        timeout: 30000,
        maxRedirects: 5,
        validateStatus: () => true,
        headers: {
            'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
            accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
            'accept-language': 'id-ID,id;q=0.9,en-AU;q=0.8,en;q=0.7,en-US;q=0.6',
            'upgrade-insecure-requests': '1'
        }
    })

    if (status >= 400) throw new Error(`Scrape TikTok: HTTP ${status}`)

    const detail = extractItemStruct(html)
    if (!detail) throw new Error('Scrape TikTok: itemStruct tidak ditemukan (link invalid / struktur berubah)')

    if (detail.imagePost) {
        return { isImage: true }
    }

    const candidates = [detail.video?.downloadAddr, detail.video?.playAddr].filter(Boolean)

    if (detail.id) {
        try {
            const { data: pJson } = await axios.get(
                `https://www.tiktok.com/player/api/v1/items?item_ids=${detail.id}`,
                { timeout: 15000 }
            )
            const directUrl = pJson?.items?.[0]?.video_info?.url_list?.[0]
            if (directUrl) candidates.unshift(directUrl)
        } catch {}
    }

    if (!candidates.length) throw new Error('Scrape TikTok: tidak ada kandidat video url')

    let videoBuffer = null
    for (const c of candidates) {
        const buf = await isValidMp4(c)
        if (buf) {
            videoBuffer = buf
            break
        }
        console.warn(`[TikTokDL] scrape kandidat korup, coba berikutnya...`)
    }

    if (!videoBuffer) throw new Error('Scrape TikTok: semua kandidat korup')

    const h264Buffer = await ensureH264(videoBuffer)
    const hostedUrl = await rehostVideo(h264Buffer)
    console.log(`[TikTokDL] Rehosted ke: ${hostedUrl}`)

    return {
        videoUrl: hostedUrl,
        title: detail.desc || detail.suggestedWords?.[0] || 'TikTok Video',
        duration: `${detail.video?.duration || detail.music?.duration || 0}s`,
        author: detail.author?.nickname || detail.author?.uniqueId || '-'
    }
}

// ─── API 2: api.azbry.com (fallback #2) ───────────────────────────────────
async function tryAzbryApi(url) {
    const { data: res } = await axios.get(
        `https://api.azbry.com/api/download/tiktok?url=${encodeURIComponent(url)}`,
        { timeout: 25000 }
    )
    if (!res?.status) throw new Error('API azbry: status false')
    const result = res.result
    const videoUrl = result?.links?.[0]
    if (!videoUrl) throw new Error('API azbry: links kosong')

    const buf = await isValidMp4(videoUrl)
    if (!buf) throw new Error('API azbry: video korup')

    const h264Buffer = await ensureH264(buf)
    const hostedUrl = await rehostVideo(h264Buffer)
    console.log(`[TikTokDL] Rehosted ke: ${hostedUrl}`)

    return {
        videoUrl: hostedUrl,
        title: result.title || 'TikTok Video',
        duration: result.duration ? `${result.duration}s` : '-',
        author: result.author || '-'
    }
}

// ─── API 3: ikdownloader.io (fallback #3, CJS native no cheerio) ──────────
async function tryIkdownloaderApi(url) {
    const BASE = 'https://ikdownloader.io'
    const { data: raw } = await axios.post(
        `${BASE}/api/ajaxSearch`,
        `q=${encodeURIComponent(url)}&lang=id`,
        {
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:151.0) Gecko/20100101 Firefox/151.0',
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'X-Requested-With': 'XMLHttpRequest',
                'Origin': BASE,
                'Referer': `${BASE}/id`
            }
        }
    )
    if (raw?.status !== 'ok') throw new Error('ikdownloader: status bukan ok')
    const html = raw.data || ''

    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map(m => {
        let u = m[1].replace(/&amp;/g, '&')
        try { u = decodeURIComponent(u) } catch {}
        return u
    }).filter(u => u.includes('.mp4') || u.includes('tikwm') || u.includes('tiktok'))

    if (!hrefs.length) throw new Error('ikdownloader: tidak ada link mp4')

    let videoBuffer = null
    for (const h of hrefs) {
        const buf = await isValidMp4(h)
        if (buf) {
            videoBuffer = buf
            break
        }
    }
    if (!videoBuffer) throw new Error('ikdownloader: semua kandidat korup')

    const h264Buffer = await ensureH264(videoBuffer)
    const hostedUrl = await rehostVideo(h264Buffer)
    console.log(`[TikTokDL] Rehosted ke: ${hostedUrl}`)

    const titleMatch = html.match(/<h3[^>]*>([^<]+)<\/h3>/)
    const title = titleMatch ? titleMatch[1].trim() : 'TikTok Video'

    return {
        videoUrl: hostedUrl,
        title,
        duration: '-',
        author: '-'
    }
}

// ─── HANDLER ──────────────────────────────────────────────────────────────
async function handler(m, { sock }) {
    const text = m.body?.trim()
    const prefix = m.prefix
    const command = 'tiktok'

    if (!text) {
        m.react('❌')
        return m.reply(`📌 Contoh: *${prefix + command} https://vt.tiktok.com/...*`)
    }

    // Terima semua bentuk link: tiktok.com (www/vm/vt/m), /t/xxx, dan tt.site/t/xxx
    const rawUrl = extractTikTokUrl(text)
    if (!rawUrl) {
        m.react('❌')
        return m.reply(`❌ URL TikTok tidak ditemukan.\n📌 Contoh: *${prefix + command} https://vt.tiktok.com/...*`)
    }

    m.react('🕕')

    // Resolve link pendek (tt.site, vt, vm, /t/xxx) ke link asli dulu, biar API/scrape di bawah
    // dapat URL yang pasti dikenali. Kalau gagal resolve, link asli tetap dicoba
    // (kecuali tt.site, karena API di bawah belum tentu paham domain itu).
    let tiktokUrl = rawUrl
    if (!isCanonicalTikTokUrl(rawUrl)) {
        const resolved = await resolveTikTokUrl(rawUrl)
        if (resolved) {
            tiktokUrl = resolved
        } else if (/tt\.site/i.test(rawUrl)) {
            m.react('❌')
            return m.reply(`❌ Link tt.site gagal diproses.\n\n> Coba kirim link aslinya (tiktok.com/@user/video/...) ya~ 🌸`)
        }
    }
    tiktokUrl = tiktokUrl.split('?')[0]

    let result = null

    // 1) API faa dulu, sampai retry 10x-nya benar-benar habis
    try {
        result = await tryFaaApi(tiktokUrl)
    } catch (e) {
        console.warn(`[TikTokDL] Primary API (faa) gagal semua (10x): ${e.message}`)
    }

    // 2) Baru fallback ke scrape langsung halaman TikTok
    if (!result) {
        try {
            result = await tryScrapeTiktok(tiktokUrl)
        } catch (e) {
            console.warn(`[TikTokDL] Fallback scrape TikTok gagal: ${e.message}`)
        }
    }

    if (result?.isImage) {
        m.react('❌')
        return m.reply(
            `❌ TikTok ini berupa slide gambar, tidak bisa didownload dengan perintah ini.\n\n` +
            `📌 Gunakan: *${prefix}tt2 ${tiktokUrl}*`
        )
    }

    // 3) Sisa fallback API pihak ketiga kalau scrape juga gagal
    if (!result) {
        try {
            result = await tryAzbryApi(tiktokUrl)
        } catch (e) {
            console.warn(`[TikTokDL] Fallback azbry gagal: ${e.message}`)
        }
    }

    if (!result) {
        try {
            result = await tryIkdownloaderApi(tiktokUrl)
        } catch (e) {
            console.warn(`[TikTokDL] Fallback ikdownloader gagal: ${e.message}`)
        }
    }

    if (!result) {
        m.react('❌')
        return m.reply(
            `💥 *Semua metode gagal*\n\n` +
            `> Sudah dicoba: primary faa 10x, scrape langsung, azbry, ikdownloader~\n` +
            `> Coba lagi nanti ya 🌸`
        )
    }

    try {
        const botName = global.botConfig?.bot?.name || 'Itsuki'
        const caption =
            `🌸✨ *Itsuki Downloader* ✨🌸\n\n` +
            `> 🎬 Judul: *${result.title}*\n` +
            `> ⏱ Durasi: ${result.duration}\n` +
            `> 👤 Author: ${result.author}\n\n` +
            `💖 Mau audio, jadi dokumen, atau ulang download? pilih yaa~`

        await sock.sendMessage(
            m.chat,
            {
                video: { url: result.videoUrl },
                caption,
                footer: botName,
                interactiveButtons: [
                    {
                        name: 'quick_reply',
                        buttonParamsJson: JSON.stringify({
                            display_text: '🎵 Audio (MP3)',
                            id: `${prefix}ttmp3 ${tiktokUrl}`
                        })
                    },
                    {
                        name: 'quick_reply',
                        buttonParamsJson: JSON.stringify({
                            display_text: '🎼 Music Doc',
                            id: `${prefix}ttdoc music ${tiktokUrl}`
                        })
                    },
                    {
                        name: 'quick_reply',
                        buttonParamsJson: JSON.stringify({
                            display_text: '📄 Video Doc',
                            id: `${prefix}ttdoc ${tiktokUrl}`
                        })
                    },
                    {
                        name: 'quick_reply',
                        buttonParamsJson: JSON.stringify({
                            display_text: '📥 Download Ulang',
                            id: `${prefix}tiktok ${tiktokUrl}`
                        })
                    }
                ]
            },
            { quoted: m }
        )

        m.react('✅')
    } catch (err) {
        console.error('[TikTokDL] Send error:', err)
        m.react('❌')
        m.reply(
            `💥 *Gagal kirim video*\n\n` +
            `> ${err?.message || 'Unknown error'}\n\n` +
            `Coba: *${prefix}tt2 ${text}*`
        )
    } finally {
        // Kalau video tadi di-rehost ke GitHub, hapus lagi (sukses maupun gagal kirim).
        // Gak di-await biar gak nahan handler; error-nya sudah ditangani di dalam fungsi.
        cleanupHosted(result.videoUrl)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}