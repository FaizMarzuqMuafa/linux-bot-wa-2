const { vamxGet } = require('../../src/lib/vamx')
const { vamxUpload } = require('../../src/lib/vamx')
const config = require('../../config')
const axios = require('axios')
const FormData = require('form-data')
const fetch = require('node-fetch')
const mime = require('mime-types')
const crypto = require('crypto')
const { fileTypeFromBuffer } = require('file-type')
const { CookieJar } = require('tough-cookie')
const { wrapper } = require('axios-cookiejar-support')

const pluginConfig = {
    name: 'remini',
    alias: ['hd', 'enhance', 'upscale'],
    category: 'tools',
    description: 'Enhance/upscale gambar menjadi HD',
    usage: '.remini (reply gambar)',
    example: '.remini',
    cooldown: 15,
    energi: 1,
    isEnabled: true
}

async function detectMimetype(buffer) {
    try {
        const type = await fileTypeFromBuffer(buffer)
        if (type?.mime) return type.mime
    } catch {}
    return 'image/jpeg'
}

// ══════════════════════════════════════════════════════════════════════════
// ── GITHUB UPLOADER (dengan auto cleanup/hapus otomatis) ─────────────────
// ══════════════════════════════════════════════════════════════════════════

async function uploadToGitHub(buffer, filename) {
    const { token, owner, repo, branch, folder } = config.github
    if (!token || !owner || !repo) throw new Error('Konfigurasi GitHub belum lengkap')

    const cleanFolder = folder ? folder.replace(/^\/+|\/+$/g, '') + '/' : ''
    const uniqueFilename = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}_${filename}`
    const path = `${cleanFolder}${uniqueFilename}`
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`

    const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
            'Authorization': `token ${token}`,
            'Content-Type': 'application/json',
            'User-Agent': 'WhatsApp-Bot'
        },
        body: JSON.stringify({
            message: `Upload temp ${uniqueFilename}`,
            content: buffer.toString('base64'),
            branch: branch || 'main'
        }),
        timeout: 30000
    })

    const data = await response.json()
    if (!response.ok) throw new Error(data.message || 'GitHub upload gagal')

    const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch || 'main'}/${path}`
    return {
        host: 'GitHub',
        url: rawUrl,
        sha: data.content?.sha,
        path: path
    }
}

async function deleteFromGitHub(path, sha) {
    const { token, owner, repo, branch } = config.github
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`

    try {
        await fetch(apiUrl, {
            method: 'DELETE',
            headers: {
                'Authorization': `token ${token}`,
                'Content-Type': 'application/json',
                'User-Agent': 'WhatsApp-Bot'
            },
            body: JSON.stringify({
                message: `Auto delete temp ${path}`,
                sha: sha,
                branch: branch || 'main'
            }),
            timeout: 15000
        })
        console.log(`[Remini] File GitHub berhasil dihapus: ${path}`)
    } catch (e) {
        console.log(`[Remini] Gagal menghapus file GitHub: ${e.message}`)
    }
}

async function uploadToGitHubWithCleanup(buffer, filename) {
    const ghData = await uploadToGitHub(buffer, filename)
    return {
        host: 'GitHub',
        url: ghData.url,
        cleanup: async () => {
            if (ghData.path && ghData.sha) {
                await deleteFromGitHub(ghData.path, ghData.sha)
            }
        }
    }
}

// ══════════════════════════════════════════════════════════════════════════
// ── ENHANCER #1: WINK.AI (Meitu) — kualitas terbaik, upload langsung ke Qiniu
// ══════════════════════════════════════════════════════════════════════════

async function uploadToCatbox(buffer, filename) {
    const form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('fileToUpload', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form, headers: form.getHeaders(), timeout: 60000 })
    if (!res.ok) throw new Error('Catbox gagal')
    const url = await res.text()
    if (!url.startsWith('http')) throw new Error('Invalid response')
    return { host: 'Catbox', url }
}

async function uploadToLitterbox(buffer, filename) {
    const form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('time', '1h')
    form.append('fileToUpload', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', { method: 'POST', body: form, headers: form.getHeaders(), timeout: 60000 })
    if (!res.ok) throw new Error('Litterbox gagal')
    const url = await res.text()
    if (!url.startsWith('http')) throw new Error('Invalid response')
    return { host: 'Litterbox', url }
}

async function uploadToPone(buffer, filename) {
    const form = new FormData()
    form.append('files[]', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://pone.rs/upload.php', {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36', 'accept': '*/*', 'origin': 'https://pone.rs', 'referer': 'https://pone.rs/' },
        timeout: 60000
    })
    if (!res.ok) throw new Error('Pone gagal')
    const data = await res.json()
    const url = data?.files?.[0]?.url?.replaceAll('\\/', '/') || null
    if (!data?.success || !url) throw new Error('Invalid response')
    return { host: 'Pone', url }
}

async function uploadToKappa(buffer, filename) {
    const form = new FormData()
    form.append('file', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://kappa.lol/api/upload', {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36', 'Accept': '*/*', 'Origin': 'https://kappa.lol', 'Referer': 'https://kappa.lol/' },
        timeout: 60000
    })
    if (!res.ok) throw new Error('Kappa gagal')
    const data = JSON.parse(await res.text())
    if (!data?.link) throw new Error('Invalid response')
    return { host: 'Kappa', url: data.link }
}

async function uploadToUguu(buffer, filename) {
    const form = new FormData()
    form.append('files[]', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://uguu.se/upload.php', {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'accept': '*/*', 'origin': 'https://uguu.se', 'referer': 'https://uguu.se/', 'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36' },
        timeout: 30000
    })
    if (!res.ok) throw new Error('Uguu gagal')
    const data = await res.json()
    const url = data?.files?.[0]?.url || null
    if (!data?.success || !url) throw new Error('Invalid response')
    return { host: 'Uguu', url }
}

async function uploadToQuax(buffer, filename) {
    const form = new FormData()
    form.append('files[]', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://qu.ax/upload.php', { method: 'POST', body: form, headers: form.getHeaders(), timeout: 60000 })
    if (!res.ok) throw new Error('Qu.ax gagal')
    const data = await res.json()
    if (!data?.success || !data?.files?.[0]?.url) throw new Error('Invalid response')
    return { host: 'Qu.ax', url: data.files[0].url }
}

async function uploadToTmpFiles(buffer, filename) {
    const form = new FormData()
    form.append('file', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    form.append('expire', '21600')
    const res = await fetch('https://tmpfiles.org/api/v1/upload', {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'accept': 'application/json', 'user-agent': 'Mozilla/5.0' },
        timeout: 30000
    })
    if (!res.ok) throw new Error('TmpFiles gagal')
    const data = await res.json()
    if (data?.status !== 'success' || !data?.data?.url) throw new Error('Invalid response')
    const idMatch = data.data.url.match(/\/(\d+)(?:\/|$)/)
    const url = idMatch
        ? `https://tmpfiles.org/dl/${idMatch[1]}/${filename}`
        : data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/')
    return { host: 'TmpFiles', url }
}

async function uploadToNekohime(buffer, filename) {
    const form = new FormData()
    form.append('file', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://cdn.nekohime.site/upload', { method: 'POST', body: form, headers: form.getHeaders(), timeout: 30000 })
    if (!res.ok) throw new Error('Nekohime gagal')
    const data = await res.json()
    const url = data?.files?.[0]?.url || data?.files?.url || (Array.isArray(data?.files) ? data?.files[0] : data?.files)
    if (!url) throw new Error('Nekohime gagal')
    return { host: 'Nekohime', url }
}

async function uploadToFaddlaninco(buffer, filename) {
    const form = new FormData()
    form.append('file', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://cdn.faddlaninco.dev/api/upload', { method: 'POST', body: form, headers: form.getHeaders(), timeout: 30000 })
    if (!res.ok) throw new Error('Faddlaninco gagal')
    const data = await res.json()
    if (!data.success || !data.url) throw new Error(data.error || 'Faddlaninco gagal')
    return { host: 'Faddlaninco', url: data.url }
}

const termaiKey = 'AIzaBj7z2z3xBjsk'
const termaiDomain = 'https://c.termai.cc'

async function uploadToTermai(buffer) {
    const type = await fileTypeFromBuffer(buffer).catch(() => null)
    const ext = type?.ext || 'bin'
    const url = await vamxUpload(buffer, `file.${ext}`)
    return { host: 'VamxAPI', url }
}

async function uploadToTop4top(buffer, filename) {
    const initRes = await fetch('https://top4top.io/', {
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36' },
        timeout: 30000
    })
    const initHtml = await initRes.text()
    const sidMatch = initHtml.match(/name=["']sid["'][^>]*value=["']([^"']+)["']/i)
    const sid = sidMatch?.[1] || ''

    const form = new FormData()
    if (sid) form.append('sid', sid)
    form.append('file_0_', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    for (let i = 1; i <= 9; i++) form.append(`file_${i}_`, '')
    form.append('submitr', '[ رفع الملفات ]')

    const res = await fetch('https://top4top.io/index.php', {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'origin': 'https://top4top.io', 'referer': 'https://top4top.io/', 'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36' },
        timeout: 30000
    })
    const html = await res.text()
    const inputMatch = html.match(/value=["'](https:\/\/[^'"]*\/p_[^'"]*)['"]/)
    const urlMatch = html.match(/https:\/\/[^'"<>\s]*\/p_[^'"<>\s]*/)
    const url = inputMatch?.[1] || urlMatch?.[0] || null
    if (!url) throw new Error('Top4top gagal')
    return { host: 'Top4top', url }
}

async function uploadToLeopard(buffer, filename) {
    const uploadPage = 'https://leopard.hosting.pecon.us/upload.php'
    await fetch(uploadPage, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36' },
        timeout: 30000
    })
    const form = new FormData()
    form.append('uploadContent', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    form.append('password', '')
    form.append('showname', 'yes')
    const res = await fetch(uploadPage, {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36', 'Origin': 'https://leopard.hosting.pecon.us', 'Referer': uploadPage },
        timeout: 30000
    })
    const html = await res.text()
    const match = html.match(/Download link:\s*<a href=([^>\s]+)>/i)
    const url = match?.[1] || null
    if (!url) throw new Error('Leopard gagal')
    return { host: 'Leopard', url }
}

async function uploadToUploadEe(buffer, filename) {
    const ext = (filename.match(/\.([^.]+)$/) || [])[1] || 'bin'
    const imageExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'avif']
    const isImage = imageExts.includes(ext.toLowerCase())
    const category = isImage ? 'cat_picture' : 'cat_file'

    const rnd = Date.now()
    const idRes = await fetch(`https://www.upload.ee/ubr_link_upload.php?rnd_id=${rnd}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36', 'Referer': 'https://www.upload.ee/?' },
        timeout: 30000
    })
    const idBody = await idRes.text()
    const idMatch = idBody.match(/startUpload\("([^"]+)"/)
    if (!idMatch) throw new Error('Upload ID tidak ditemukan')
    const uploadId = idMatch[1]

    const form = new FormData()
    form.append('upfile_0', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    form.append('link', '')
    form.append('email', '')
    form.append('category', category)
    form.append('big_resize', 'none')
    form.append('small_resize', '120x90')

    const uploadUrl = `https://www.upload.ee/cgi-bin/ubr_upload.pl?X-Progress-ID=${uploadId}&upload_id=${uploadId}`
    await fetch(uploadUrl, {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36', 'Origin': 'https://www.upload.ee', 'Referer': 'https://www.upload.ee/?' },
        timeout: 30000
    })

    const finishedRes = await fetch(`https://www.upload.ee/?page=finished&upload_id=${uploadId}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36', 'Referer': uploadUrl },
        timeout: 30000
    })
    const html = await finishedRes.text()
    const srcMatch = html.match(/id=["']file_src["'][^>]*value=["']([^"']+)["']/i)
    const viewMatch = html.match(/View file:\s*<br\s*\/?>\s*<a href=["']?([^"'>\s]+)["']?/i)
    const rawUrl = srcMatch?.[1] || viewMatch?.[1] || null
    if (!rawUrl) throw new Error('Upload.ee gagal')

    let resultUrl = rawUrl.replaceAll('&amp;', '&').replaceAll('&quot;', '"')
    if (isImage) resultUrl = resultUrl.replace('/files/', '/image/').replace(/\.html$/, '')
    return { host: 'Upload.ee', url: resultUrl }
}

async function uploadTo8upload(buffer, filename) {
    await fetch('https://8upload.com/', {
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36' },
        timeout: 30000
    })
    const form = new FormData()
    form.append('images[]', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://8upload.com/upload/mt/', {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'accept': 'application/json, text/javascript, */*; q=0.01', 'origin': 'https://8upload.com', 'referer': 'https://8upload.com/', 'x-requested-with': 'XMLHttpRequest', 'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36' },
        timeout: 30000
    })
    let html = await res.text()
    const uploadPath = (typeof html === 'string' && html.trim().startsWith('/uploads/'))
        ? html.trim()
        : (html.match(/\/uploads\/[a-zA-Z0-9]+/) || [])[0] || null
    if (uploadPath) {
        const previewRes = await fetch(`https://8upload.com${uploadPath}`, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36', 'Referer': 'https://8upload.com/' },
            timeout: 30000
        })
        html = await previewRes.text()
    }
    const urlMatch = (html || '').match(/https:\/\/i\.8upload\.com\/image\/[^'"<>\s]+/)
    const url = urlMatch?.[0] || null
    if (!url) throw new Error('8upload gagal')
    return { host: '8upload', url }
}

function _solveJsChallenge(html) {
    const match = html.match(/var a=toNumbers\("([^"]+)"\),b=toNumbers\("([^"]+)"\),c=toNumbers\("([^"]+)"\)/)
    if (!match) return ''
    const key = Buffer.from(match[1], 'hex')
    const iv = Buffer.from(match[2], 'hex')
    const encrypted = Buffer.from(match[3], 'hex')
    const decipher = crypto.createDecipheriv('aes-128-cbc', key, iv)
    decipher.setAutoPadding(false)
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()])
    return `__test=${decrypted.toString('hex').toLowerCase()}`
}

function _parseSetCookie(headers) {
    const cookies = []
    if (typeof headers.getSetCookie === 'function') {
        for (const cookie of headers.getSetCookie()) cookies.push(cookie.split(';')[0])
    } else {
        const raw = headers.get('set-cookie')
        if (raw) cookies.push(raw.split(';')[0])
    }
    return cookies.join('; ')
}

function _mergeCookies(...cookieStrings) {
    const map = new Map()
    for (const cs of cookieStrings) {
        if (!cs) continue
        for (const item of cs.split('; ')) {
            const [name] = item.split('=')
            if (name) map.set(name, item)
        }
    }
    return [...map.values()].join('; ')
}

async function _imgdropGetSession() {
    const REFERER = 'https://imgdrop.web.id/?i=1'
    const res = await fetch(REFERER, {
        method: 'GET', redirect: 'manual',
        headers: { 'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36', 'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' }
    })
    const headerCookie = _parseSetCookie(res.headers)
    const text = await res.text()
    const challengeCookie = _solveJsChallenge(text)
    return _mergeCookies(headerCookie, challengeCookie)
}

async function _imgdropRequest(fileBuffer, filename, cookie) {
    const BASE_URL = 'https://imgdrop.web.id'
    const UPLOAD_URL = `${BASE_URL}/upload.php`
    const REFERER = `${BASE_URL}/?i=1`
    const mimeType = mime.lookup(filename) || 'application/octet-stream'
    const rand = crypto.randomBytes(12).toString('base64url').replace(/[^a-zA-Z0-9]/g, '').slice(0, 16)
    const boundary = `----WebKitFormBoundary${rand}`
    const head = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${mimeType}\r\n\r\n`, 'utf8')
    const tail = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8')
    const body = Buffer.concat([head, fileBuffer, tail])

    const headers = {
        'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36',
        'accept': '*/*', 'content-type': `multipart/form-data; boundary=${boundary}`,
        'content-length': String(body.length), 'origin': BASE_URL, 'referer': REFERER
    }
    if (cookie) headers.cookie = cookie

    const res = await fetch(UPLOAD_URL, { method: 'POST', redirect: 'manual', headers, body })
    const responseText = await res.text()
    return { res, responseText, cookie }
}

async function uploadToImgDrop(buffer, filename) {
    let cookie = await _imgdropGetSession()
    let result = await _imgdropRequest(buffer, filename, cookie)
    if (result.responseText.includes('slowAES.decrypt') || result.responseText.includes('__test=')) {
        const challengeCookie = _solveJsChallenge(result.responseText)
        if (challengeCookie) {
            cookie = _mergeCookies(cookie, challengeCookie)
            result = await _imgdropRequest(buffer, filename, cookie)
        }
    }
    let json = null
    try { json = JSON.parse(result.responseText) } catch { json = null }
    const ok = result.res.ok && Boolean(json?.success)
    if (!ok || !json?.url) throw new Error('ImgDrop gagal')
    return { host: 'ImgDrop', url: json.url }
}

const UPLOADERS = [
    { name: 'GitHub',      fn: uploadToGitHubWithCleanup },
    { name: 'ImgDrop',     fn: uploadToImgDrop },
    { name: 'Catbox',      fn: uploadToCatbox },
    { name: 'Litterbox',   fn: uploadToLitterbox },
    { name: 'Pone',        fn: uploadToPone },
    { name: 'Kappa',       fn: uploadToKappa },
    { name: 'Uguu',        fn: uploadToUguu },
    { name: 'TmpFiles',    fn: uploadToTmpFiles },
    { name: 'Upload.ee',   fn: uploadToUploadEe },
    { name: '8upload',     fn: uploadTo8upload },
    { name: 'Top4top',     fn: uploadToTop4top },
    { name: 'Leopard',     fn: uploadToLeopard },
    { name: 'Qu.ax',       fn: uploadToQuax },
    { name: 'Termai',      fn: uploadToTermai },
    { name: 'Nekohime',    fn: uploadToNekohime },
    { name: 'Faddlaninco', fn: uploadToFaddlaninco },
]

// ══════════════════════════════════════════════════════════════════════════
// ── DAFTAR ENHANCER (fallback chain, urut dari kualitas terbaik) ───────────
// ══════════════════════════════════════════════════════════════════════════

const ENHANCERS = [
    {
        name: 'VamxAPI',
        needsUpload: true,
        run: async (buffer, mimetype, imageUrl) => {
            const up = await vamxGet('/api/v1/ai/upscale', { url: imageUrl, scale: 2 }, { timeout: 120000 })
            if (!up?.url) throw new Error('VamxAPI upscale: URL hasil tidak ada')
            return { type: 'url', data: up.url }
        }
    }
]

async function enhanceIhancer(buffer) {
    const type = await fileTypeFromBuffer(buffer).catch(() => null)
    if (!type?.mime?.startsWith('image')) throw new Error('File harus berupa gambar')

    const form = new FormData()
    form.append('method', '1')
    form.append('is_pro_version', 'false')
    form.append('is_enhancing_more', 'false')
    form.append('max_image_size', 'high')
    form.append('file', buffer, { filename: `image.${type.ext}`, contentType: type.mime })

    const res = await fetch('https://ihancer.com/api/enhance', {
        method: 'POST',
        headers: {
            ...form.getHeaders(),
            'Accept-Encoding': 'gzip',
            'User-Agent': 'Dart/3.5 (dart:io)'
        },
        body: form,
        timeout: 120000
    })

    if (!res.ok) throw new Error('Ihancer status: ' + res.status)
    const out = await res.buffer()
    if (!out || out.length === 0) throw new Error('Buffer kosong')
    return out
}

// ══════════════════════════════════════════════════════════════════════════
// ── HANDLER ─────────────────────────────────────────────────────────────
// ══════════════════════════════════════════════════════════════════════════

async function handler(m, { sock }) {
    const isImage =
        m.isImage ||
        (m.quoted && m.quoted.type === 'imageMessage')

    if (!isImage) {
        return m.reply(
            `✨ *ᴇɴʜᴀɴᴄᴇ ʜᴅ*\n\n` +
            `> \`${m.prefix}remini\` (reply gambar)\n\n` +
            `╭┈┈⬡「 💡 ɪɴꜰᴏ 」\n` +
            `┃ Reply foto yang mau di-HD-in dulu ya~\n` +
            `╰┈┈┈┈┈┈┈┈⬡`
        )
    }

    // Helper agar react tidak membuat error. Hanya dipakai 3x total
    // (proses/berhasil/gagal) supaya tidak kena rate limit react di panel.
    const react = async emoji => {
        try {
            await m.react(emoji)
        } catch (e) {
            console.log('[Remini] React gagal:', e.message)
        }
    }

    await react('🕕') // Proses

    try {
        // ─────────────────────────────────────────
        // TAHAP 1: DOWNLOAD
        // ─────────────────────────────────────────

        let buffer

        if (m.quoted?.isMedia) {
            buffer = await m.quoted.download()
        } else if (m.isMedia) {
            buffer = await m.download()
        }

        if (!buffer) {
            throw new Error('Gagal download gambar')
        }

        // ─────────────────────────────────────────
        // TAHAP 2: DETEKSI FORMAT
        // ─────────────────────────────────────────

        const mimetype = await detectMimetype(buffer)

        console.log(
            `[Remini] Gambar berhasil didownload | MIME: ${mimetype} | Size: ${buffer.length}`
        )

        // ─────────────────────────────────────────
        // TAHAP 3: DIRECT ENHANCER
        // ─────────────────────────────────────────

        const directEnhancers = ENHANCERS.filter(
            enhancer => !enhancer.needsUpload
        )

        for (const enhancer of directEnhancers) {
            try {
                console.log(
                    `[Remini] Mencoba direct enhancer: ${enhancer.name}`
                )

                const result = await enhancer.run(buffer, mimetype, null)

                if (!result) {
                    throw new Error('Enhancer tidak mengembalikan hasil')
                }

                console.log(
                    `[Remini] Direct enhancer berhasil: ${enhancer.name}`
                )

                // ─────────────────────────────────
                // TAHAP HASIL
                // ─────────────────────────────────

                let sent

                if (result.type === 'buffer') {
                    sent = await sock.sendMessage(
                        m.chat,
                        {
                            image: result.data,
                            caption:
                                `✨ *ᴇɴʜᴀɴᴄᴇ ʙᴇʀʜᴀsɪʟ*\n\n` +
                                `> 🤖 Engine: ${enhancer.name}`
                        },
                        { quoted: m }
                    )
                } else {
                    sent = await sock.sendMessage(
                        m.chat,
                        {
                            image: { url: result.data },
                            caption:
                                `✨ *ᴇɴʜᴀɴᴄᴇ ʙᴇʀʜᴀsɪʟ*\n\n` +
                                `> 🤖 Engine: ${enhancer.name}`
                        },
                        { quoted: m }
                    )
                }

                await react('✅')

                return sent

            } catch (e) {
                console.log(
                    `[Remini] Direct enhancer gagal via ${enhancer.name}:`,
                    e.message
                )
                // Pindah ke metode berikutnya, tanpa react
            }
        }

        // ─────────────────────────────────────────
        // TAHAP 4: FALLBACK UPLOADER + ENHANCER
        // ─────────────────────────────────────────

        const urlEnhancers = ENHANCERS.filter(
            enhancer => enhancer.needsUpload
        )

        let successPayload = null
        let successEnhancerName = ''
        let lastError = null

        uploaderLoop:
        for (const uploader of UPLOADERS) {
            let uploadResult = null

            try {
                console.log(
                    `[Remini] Mencoba uploader: ${uploader.name}`
                )

                uploadResult = await uploader.fn(
                    buffer,
                    'image.jpg'
                )

                if (!uploadResult?.url) {
                    throw new Error(
                        `${uploader.name} tidak mengembalikan URL`
                    )
                }

                console.log(
                    `[Remini] Upload OK via ${uploader.name}: ${uploadResult.url}`
                )

                for (const enhancer of urlEnhancers) {
                    try {
                        console.log(
                            `[Remini] Memproses API ${enhancer.name} (Host: ${uploader.name})`
                        )

                        const result = await enhancer.run(
                            buffer,
                            mimetype,
                            uploadResult.url
                        )

                        if (result) {
                            successPayload = result

                            successEnhancerName =
                                `${enhancer.name} - ${uploader.name}`

                            console.log(
                                `[Remini] Berhasil via ${successEnhancerName}`
                            )

                            break uploaderLoop
                        }

                    } catch (apiErr) {
                        lastError = apiErr

                        console.log(
                            `[Remini] API ${enhancer.name} gagal (Host: ${uploader.name}):`,
                            apiErr.message
                        )
                        // API gagal, mencoba API/host berikutnya, tanpa react
                    }
                }

            } catch (upErr) {
                lastError = upErr

                console.log(
                    `[Remini] Upload gagal via ${uploader.name}:`,
                    upErr.message
                )
                // Uploader gagal, pindah ke uploader berikutnya, tanpa react

            } finally {

                // ─────────────────────────────────
                // CLEANUP FILE TEMPORARY
                // ─────────────────────────────────

                if (uploadResult?.cleanup) {
                    try {
                        console.log(
                            `[Remini] Cleanup temporary file ${uploader.name}`
                        )

                        await uploadResult.cleanup()

                    } catch (cleanupErr) {
                        console.log(
                            `[Remini] Cleanup gagal:`,
                            cleanupErr.message
                        )
                    }
                }
            }
        }

        // ─────────────────────────────────────────
        // TAHAP 5: KIRIM HASIL FALLBACK
        // ─────────────────────────────────────────

        if (successPayload) {
            console.log(
                `[Remini] Final result berhasil: ${successEnhancerName}`
            )

            let sent

            if (successPayload.type === 'buffer') {
                sent = await sock.sendMessage(
                    m.chat,
                    {
                        image: successPayload.data,
                        caption:
                            `✨ *ᴇɴʜᴀɴᴄᴇ ʙᴇʀʜᴀsɪʟ*\n\n` +
                            `> 🤖 Engine: ${successEnhancerName}`
                    },
                    { quoted: m }
                )
            } else {
                sent = await sock.sendMessage(
                    m.chat,
                    {
                        image: {
                            url: successPayload.data
                        },
                        caption:
                            `✨ *ᴇɴʜᴀɴᴄᴇ ʙᴇʀʜᴀsɪʟ*\n\n` +
                            `> 🤖 Engine: ${successEnhancerName}`
                    },
                    { quoted: m }
                )
            }

            await react('✅')

            return sent
        }
        
                // TAHAP 6: FALLBACK TERAKHIR (Ihancer)
        try {
            console.log('[Remini] Semua gagal, mencoba Ihancer')
            const outBuffer = await enhanceIhancer(buffer)

            const sent = await sock.sendMessage(
                m.chat,
                {
                    image: outBuffer,
                    caption:
                        `✨ *ᴇɴʜᴀɴᴄᴇ ʙᴇʀʜᴀsɪʟ*\n\n` +
                        `> 🤖 Engine: Ihancer`
                },
                { quoted: m }
            )

            await react('✅')
            return sent
        } catch (ihErr) {
            console.log('[Remini] Ihancer gagal:', ihErr.message)
            throw new Error(
                lastError?.message ||
                ihErr.message ||
                'Semua kombinasi Uploader & API Remini gagal'
            )
        }

    } catch (error) {
        console.log(
            '[Remini] Error Final:',
            error.message
        )

        await react('❌')

        return m.reply(
            `❌ *ɢᴀɢᴀʟ*\n\n` +
            `> ${error.message}`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}