const axios = require('axios')
const FormData = require('form-data')
const fetch = require('node-fetch')
const crypto = require('crypto')
const config = require('../../config')

const pluginConfig = {
    name: 'editimage',
    alias: ['editimg', 'imgedit'],
    category: 'ai',
    description: 'Edit gambar dengan AI menggunakan prompt',
    usage: '.editimage <prompt>',
    example: '.editimage make it anime style',
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 1,
    isEnabled: true
}

// ── API CONFIG ──────────────────────────────────────────────────────────────

const KYZZ_API = 'https://api.kyzzz.xyz/api/ai-image/edit-image'
const KYZZ_API_KEY = '' // isi key mu

const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36'

// ── UPLOADERS ───────────────────────────────────────────────────────────────

const termaiKey = 'ISI_API_KEY_TERMAI'
const termaiDomain = 'https://c.termai.cc'

async function uploadToTermai(buffer) {
    const form = new FormData()
    form.append('file', buffer, {
        filename: 'image.jpg',
        contentType: 'image/jpeg'
    })

    const res = await fetch(
        `${termaiDomain}/api/upload?key=${termaiKey}`,
        {
            method: 'POST',
            body: form,
            headers: form.getHeaders(),
            timeout: 30000
        }
    )

    if (!res.ok) throw new Error('Termai gagal')

    const data = await res.json()

    if (!data?.status || !data?.path) {
        throw new Error('Termai invalid response')
    }

    return data.path
}

async function uploadToGofile(buffer) {
    const serverRes = await fetch(
        'https://api.gofile.io/servers',
        { timeout: 10000 }
    )

    if (!serverRes.ok) throw new Error('Gofile server gagal')

    const serverData = await serverRes.json()
    const server = serverData?.data?.servers?.[0]?.name

    if (!server) throw new Error('Gofile server tidak ditemukan')

    const form = new FormData()
    form.append('file', buffer, {
        filename: 'image.jpg',
        contentType: 'image/jpeg'
    })

    const res = await fetch(
        `https://${server}.gofile.io/uploadFile`,
        {
            method: 'POST',
            body: form,
            headers: form.getHeaders(),
            timeout: 60000
        }
    )

    if (!res.ok) throw new Error('Gofile gagal')

    const data = await res.json()

    if (data?.data?.directLink) {
        return data.data.directLink
    }

    throw new Error('Gofile tidak punya direct link')
}

async function uploadToYpnk(buffer) {
    const form = new FormData()

    form.append('files', buffer, {
        filename: 'image.jpg',
        contentType: 'image/jpeg'
    })

    const res = await fetch('https://cdn.ypnk.biz.id/upload', {
        method: 'POST',
        body: form,
        headers: {
            ...form.getHeaders(),
            'User-Agent': 'Mozilla/5.0'
        },
        timeout: 30000
    })

    if (!res.ok) throw new Error('YPNK gagal')

    const data = await res.json()

    if (!data?.success || !data?.files?.[0]?.url) {
        throw new Error('YPNK invalid response')
    }

    const fileUrl = data.files[0].url

    return fileUrl.startsWith('http')
        ? fileUrl
        : `https://cdn.ypnk.biz.id${fileUrl}`
}

async function uploadToQuax(buffer) {
    const form = new FormData()

    form.append('files[]', buffer, {
        filename: 'image.jpg',
        contentType: 'image/jpeg'
    })

    const res = await fetch('https://qu.ax/upload.php', {
        method: 'POST',
        body: form,
        headers: form.getHeaders(),
        timeout: 30000
    })

    if (!res.ok) throw new Error('Qu.ax gagal')

    const data = await res.json()

    if (!data?.success || !data?.files?.[0]?.url) {
        throw new Error('Qu.ax invalid response')
    }

    return data.files[0].url
}

async function uploadToTmpFiles(buffer) {
    const form = new FormData()

    form.append('file', buffer, {
        filename: 'image.jpg',
        contentType: 'image/jpeg'
    })

    const res = await fetch('https://tmpfiles.org/api/v1/upload', {
        method: 'POST',
        body: form,
        headers: form.getHeaders(),
        timeout: 30000
    })

    if (!res.ok) throw new Error('TmpFiles gagal')

    const data = await res.json()

    if (!data?.data?.url) {
        throw new Error('TmpFiles invalid response')
    }

    return data.data.url.replace(
        'tmpfiles.org/',
        'tmpfiles.org/dl/'
    )
}

async function uploadToPone(buffer) {
    const form = new FormData()

    form.append('files[]', buffer, {
        filename: 'image.jpg',
        contentType: 'image/jpeg'
    })

    const res = await fetch('https://pone.rs/upload.php', {
        method: 'POST',
        body: form,
        headers: {
            ...form.getHeaders(),
            'user-agent': UA,
            'accept': '*/*',
            'origin': 'https://pone.rs',
            'referer': 'https://pone.rs/'
        },
        timeout: 60000
    })

    if (!res.ok) throw new Error('Pone gagal')

    const data = await res.json()
    const url = data?.files?.[0]?.url?.replaceAll('\\/', '/') || null

    if (!data?.success || !url) {
        throw new Error('Pone invalid response')
    }

    return url
}

// ── GITHUB (upload sementara, dihapus setelah gambar terkirim) ──────────────

const githubConfig = {
    token: config.github?.token,
    owner: config.github?.owner,
    repo: config.github?.repo,
    branch: config.github?.branch || 'main',
    folder: config.github?.folder || 'uploads'
}

async function uploadToGithubTemp(buffer) {
    const { token, owner, repo, branch, folder } = githubConfig

    if (!token || !owner || !repo) {
        throw new Error('GitHub belum dikonfigurasi (token/owner/repo kosong)')
    }

    const safeName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.jpg`
    const filePath = `${folder}/${safeName}`
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`

    const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'nakano-editimage'
    }

    const res = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
            message: `temp: ${safeName}`,
            content: buffer.toString('base64'),
            branch
        }),
        timeout: 60000
    })

    if (!res.ok) {
        const err = await res.text().catch(() => '')
        throw new Error(`GitHub gagal (${res.status}): ${err.slice(0, 150)}`)
    }

    const data = await res.json()
    const sha = data?.content?.sha

    if (!sha) throw new Error('GitHub tidak mengembalikan sha')

    const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`

    const cleanup = async () => {
        try {
            const delRes = await fetch(apiUrl, {
                method: 'DELETE',
                headers,
                body: JSON.stringify({
                    message: `cleanup: ${safeName}`,
                    sha,
                    branch
                }),
                timeout: 30000
            })

            if (delRes.ok) {
                console.log(`[editimage] GitHub file dihapus: ${filePath}`)
            } else {
                const err = await delRes.text().catch(() => '')
                console.log(
                    `[editimage] GitHub hapus gagal (${delRes.status}):`,
                    err.slice(0, 150)
                )
            }
        } catch (e) {
            console.log('[editimage] GitHub hapus error:', e.message)
        }
    }

    return { url, cleanup }
}

async function uploadImage(buffer) {
    const uploaders = [
        { name: 'Termai', fn: () => uploadToTermai(buffer) },
        { name: 'YPNK', fn: () => uploadToYpnk(buffer) },
        { name: 'Qu.ax', fn: () => uploadToQuax(buffer) },
        { name: 'TmpFiles', fn: () => uploadToTmpFiles(buffer) },
        { name: 'Gofile', fn: () => uploadToGofile(buffer) }
    ]

    for (const uploader of uploaders) {
        try {
            const url = await uploader.fn()

            if (!/^https?:\/\//i.test(url)) {
                throw new Error('URL upload tidak valid')
            }

            console.log(
                `[editimage] Upload OK via ${uploader.name}: ${url}`
            )

            return url
        } catch (error) {
            console.log(
                `[editimage] Upload gagal via ${uploader.name}:`,
                error.message
            )
        }
    }

    throw new Error('Semua uploader gagal')
}

// ── RESPONSE HELPERS ────────────────────────────────────────────────────────

function extractImageBuffer(data, contentType = '') {
    if (Buffer.isBuffer(data)) {
        if (contentType.includes('image/')) return data

        const text = data.toString('utf8').trim()

        try {
            data = JSON.parse(text)
        } catch {
            throw new Error(
                `Respons API bukan gambar: ${text.slice(0, 180)}`
            )
        }
    }

    if (typeof data === 'string') {
        try {
            data = JSON.parse(data)
        } catch {
            if (/^https?:\/\//i.test(data)) {
                return getImageFromUrl(data)
            }

            throw new Error('Respons API tidak valid')
        }
    }

    if (data?.image && typeof data.image === 'string') {
        if (/^https?:\/\//i.test(data.image)) {
            return getImageFromUrl(data.image)
        }

        const base64 = data.image.replace(
            /^data:image\/[^;]+;base64,/,
            ''
        )

        if (/^[A-Za-z0-9+/=\s]+$/.test(base64)) {
            return Promise.resolve(Buffer.from(base64, 'base64'))
        }
    }

    const url =
        data?.url ||
        data?.result ||
        data?.resultUrl ||
        data?.data?.url ||
        data?.data?.result

    if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
        return getImageFromUrl(url)
    }

    throw new Error('API tidak mengembalikan gambar atau URL hasil')
}

async function getImageFromUrl(url) {
    const res = await fetch(url, { timeout: 120000 })

    if (!res.ok) {
        throw new Error(`Gagal mengambil hasil gambar: HTTP ${res.status}`)
    }

    const contentType = res.headers.get('content-type') || ''

    if (!contentType.includes('image/')) {
        throw new Error('URL hasil tidak mengarah langsung ke gambar')
    }

    return Buffer.from(await res.arrayBuffer())
}

// ── KYZZZ API (PRIORITAS PERTAMA) ───────────────────────────────────────────

async function editWithKyzzz(buffer, prompt) {
    if (!KYZZ_API_KEY || KYZZ_API_KEY === 'ISI_API_KEY_KYZZ') {
        throw new Error('API key Kyzzz belum diatur')
    }

    const fieldNames = ['image', 'file']
    let lastError

    for (const fieldName of fieldNames) {
        try {
            const form = new FormData()

            form.append(fieldName, buffer, {
                filename: 'image.jpg',
                contentType: 'image/jpeg'
            })

            form.append('prompt', prompt)

            const response = await axios.post(
                KYZZ_API,
                form,
                {
                    params: { apikey: KYZZ_API_KEY },
                    headers: form.getHeaders(),
                    responseType: 'arraybuffer',
                    timeout: 120000,
                    maxBodyLength: Infinity,
                    maxContentLength: Infinity,
                    validateStatus: () => true
                }
            )

            const contentType =
                response.headers['content-type'] || ''

            if (
                response.status >= 200 &&
                response.status < 300
            ) {
                const result = await extractImageBuffer(
                    Buffer.from(response.data),
                    contentType
                )

                if (!Buffer.isBuffer(result) || result.length < 100) {
                    throw new Error('Hasil Kyzzz kosong atau rusak')
                }

                return result
            }

            const errorText = Buffer
                .from(response.data)
                .toString('utf8')
                .slice(0, 200)

            lastError = new Error(
                `Kyzzz HTTP ${response.status}: ${errorText}`
            )

            // kalau sesi/auth bermasalah, field lain pasti gagal juga
            if (/session expired|unauthenticated/i.test(errorText)) break
        } catch (error) {
            lastError = error

            console.log(
                `[editimage] Kyzzz field "${fieldName}" gagal:`,
                error.message
            )
        }
    }

    throw lastError || new Error('Kyzzz gagal memproses gambar')
}

// ── API FAA (FALLBACK) ───────────────────────────────────────────────────────

async function editWithFaa(imageUrl, prompt) {
    const response = await axios.get(
        'https://api-faa.my.id/faa/editfoto',
        {
            params: {
                url: imageUrl,
                prompt
            },
            responseType: 'arraybuffer',
            timeout: 120000,
            validateStatus: () => true
        }
    )

    const contentType =
        response.headers['content-type'] || ''

    if (response.status < 200 || response.status >= 300) {
        const message = Buffer
            .from(response.data)
            .toString('utf8')
            .slice(0, 200)

        throw new Error(
            `API Faa HTTP ${response.status}: ${message}`
        )
    }

    const result = await extractImageBuffer(
        Buffer.from(response.data),
        contentType
    )

    if (!Buffer.isBuffer(result) || result.length < 100) {
        throw new Error('Hasil API Faa kosong atau rusak')
    }

    return result
}

// Return { buffer, cleanup } — cleanup dipanggil handler setelah gambar terkirim
async function editViaFaa(buffer, prompt) {
    const uploaders = [
        ['GitHub', uploadToGithubTemp],
        ['TmpFiles', uploadToTmpFiles],
        ['Qu.ax', uploadToQuax],
        ['Gofile', uploadToGofile],
        ['Pone', uploadToPone]
    ]
    const errors = []

    for (const [name, upload] of uploaders) {
        let cleanup = null

        try {
            const uploaded = await upload(buffer)

            // GitHub return { url, cleanup }, yang lain return string
            const url = typeof uploaded === 'string' ? uploaded : uploaded.url
            if (typeof uploaded === 'object' && uploaded.cleanup) {
                cleanup = uploaded.cleanup
            }

            console.log(`[editimage] URL ${name}: ${url}`)

            // pastikan link benar-benar berupa gambar
            await getImageFromUrl(url)

            const result = await editWithFaa(url, prompt)

            return { buffer: result, cleanup }
        } catch (e) {
            console.log(`[editimage] Faa via ${name} gagal:`, e.message)
            errors.push(`${name}: ${e.message.slice(0, 100)}`)

            // percobaan gagal → langsung hapus file temp-nya
            if (cleanup) await cleanup()
        }
    }

    throw new Error(`Fallback Faa gagal\n${errors.join('\n')}`)
}

// ── HANDLER ─────────────────────────────────────────────────────────────────

async function handler(m, { sock }) {
    const prompt = (m.args || []).join(' ').trim()

    if (!prompt) {
        return m.reply(
            `✨ *ᴇᴅɪᴛ ɪᴍᴀɢᴇ* ✨\n\n` +
            `💕 Haii~ いつき～なかの✨ bisa bantu edit gambarmu dengan AI lho!\n\n` +
            `> Kasih tahu いつき～なかの✨ mau diapain gambarnya~\n\n` +
            `\`Contoh: ${m.prefix}editimage make it anime style\`\n\n` +
            `> Reply gambar atau kirim gambar dengan caption ya~ 🌟`
        )
    }

    const isImage = m.isImage || (m.quoted && m.quoted.isImage)

    if (!isImage) {
        return m.reply(
            `✨ *ᴇᴅɪᴛ ɪᴍᴀɢᴇ* ✨\n\n` +
            `💔 Ehh~ いつき～なかの✨ tidak lihat gambarnya nih!\n` +
            `> Reply gambar atau kirim gambar dengan caption ya~ 💕`
        )
    }

    if (typeof m.react === 'function') {
        await m.react('🕕')
    }

    let cleanup = null

    try {
        let mediaBuffer

        if (m.isImage && typeof m.download === 'function') {
            mediaBuffer = await m.download()
        } else if (
            m.quoted &&
            m.quoted.isImage &&
            typeof m.quoted.download === 'function'
        ) {
            mediaBuffer = await m.quoted.download()
        }

        if (
            !Buffer.isBuffer(mediaBuffer) ||
            mediaBuffer.length < 100
        ) {
            throw new Error('Gagal mengunduh gambar. Coba kirim ulang.')
        }

        let resultBuffer
        let source = 'Kyzzz'

        // Coba Kyzzz terlebih dahulu
        try {
            console.log('[editimage] Mencoba Kyzzz API...')
            resultBuffer = await editWithKyzzz(mediaBuffer, prompt)
        } catch (kyzzzError) {
            console.log(
                '[editimage] Kyzzz gagal, beralih ke API Faa:',
                kyzzzError.message
            )

            // Fallback: upload gambar, lalu kirim URL ke API Faa
            source = 'API Faa'

            const faa = await editViaFaa(mediaBuffer, prompt)
            resultBuffer = faa.buffer
            cleanup = faa.cleanup
        }

        await sock.sendMessage(
            m.chat,
            {
                image: resultBuffer,
                caption:
                    `✨ *DONE!* ✨\n\n` +
                    `💕 Gambarnya sudah いつき～なかの✨ edit~\n` +
                    `> Engine: ${source} 🌟`
            },
            { quoted: m }
        )

        if (typeof m.react === 'function') {
            await m.react('✅')
        }
    } catch (error) {
        if (typeof m.react === 'function') {
            await m.react('❌')
        }

        console.log('[editimage] ERROR:', error.message)

        await m.reply(
            `🍀 *Waduuhh~ Ada yang tidak beres nih!*\n\n` +
            `> ${error.message || 'Proses edit gambar gagal.'}\n\n` +
            `💕 Coba lagi nanti ya~ ✨`
        )
    } finally {
        // hapus file temp GitHub setelah gambar terkirim (atau kalau error)
        if (cleanup) await cleanup()
    }
}

module.exports = {
    config: pluginConfig,
    handler
}