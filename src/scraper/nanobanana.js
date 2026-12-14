const { vamxGet } = require('../../src/lib/vamx')
const axios = require('axios')
const FormData = require('form-data')
const path = require('path')
const crypto = require('crypto')
const config = require('../../config')

const githubConfig = {
    token: process.env.GITHUB_TOKEN || '',
    owner: process.env.GITHUB_OWNER || '',
    repo: process.env.GITHUB_REPO || '',
    branch: process.env.GITHUB_BRANCH || 'main',
    folder: process.env.GITHUB_FOLDER || 'uploads'
}

async function uploadToGithubTemp(buffer, filename) {
    const { token, owner, repo, branch, folder } = githubConfig
    if (!token || !owner || !repo) throw new Error('GitHub belum dikonfigurasi')

    const ext = path.extname(filename) || '.jpg'
    const safeName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`
    const filePath = `${folder}/${safeName}`

    const res = await axios.put(
        `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`,
        { message: `upload: ${safeName}`, content: buffer.toString('base64'), branch },
        {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/vnd.github+json',
                'User-Agent': 'nakano-nanobanana'
            },
            timeout: 60000
        }
    )

    const sha = res.data?.content?.sha
    const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`
    return { url, path: filePath, sha }
}

async function deleteFromGithubTemp(filePath, sha) {
    const { token, owner, repo, branch } = githubConfig
    if (!token || !owner || !repo || !filePath || !sha) return
    try {
        await axios.delete(
            `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/vnd.github+json',
                    'User-Agent': 'nakano-nanobanana'
                },
                data: { message: `cleanup: hapus ${filePath}`, sha, branch },
                timeout: 30000
            }
        )
        console.log('[NanoBanana] GitHub temp file dihapus:', filePath)
    } catch (e) {
        console.log('[NanoBanana] Gagal hapus GitHub temp file:', filePath, '-', e.message)
    }
}

async function uploadToTempFiles(buffer, filename) {
    const form = new FormData()
    form.append('file', buffer, { filename, contentType: 'image/jpeg' })
    const res = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
        headers: form.getHeaders(),
        timeout: 60000
    })
    if (res.data?.status === 'success' && res.data?.data?.url) {
        return res.data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/')
    }
    throw new Error('Upload ke tmpfiles gagal')
}

// ── Kandidat host, urut prioritas. Muter ke host berikutnya kalau kombinasi
// upload+api-faa gagal, bukan cuma kalau upload-nya doang yang gagal. ──────
const HOST_CANDIDATES = [
    {
        name: 'GitHub',
        upload: async (buf, fn) => {
            const f = await uploadToGithubTemp(buf, fn)
            return { url: f.url, cleanup: () => deleteFromGithubTemp(f.path, f.sha) }
        }
    },
    {
        name: 'TmpFiles',
        upload: async (buf, fn) => ({ url: await uploadToTempFiles(buf, fn), cleanup: null })
    }
]

// ── Panggil api-faa dengan retry — backend mereka kadang balikin 500
// "socket hang up" secara transient (upstream mereka lambat/putus), bukan
// block dari Cloudflare. Retry dengan backoff biasanya cukup buat nutupinnya. ──
async function callNanoBananaApi(imageUrl, prompt, retries = 3) {
    let lastError

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const result = await vamxGet('/api/v1/ai/nanobanana', { url: imageUrl, prompt }, { timeout: 100000 })
            const res = await axios.get(result.url, {
                responseType: 'arraybuffer',
                timeout: 100000,
                validateStatus: () => true
            })
            const contentType = res.headers?.['content-type'] || ''
            if (res.status === 200 && res.data && res.data.byteLength > 0 && contentType.includes('image')) {
                return Buffer.from(res.data)
            }
            lastError = new Error(`Status ${res.status} (${contentType || 'unknown'})`)
        } catch (e) {
            lastError = e
        }

        if (attempt < retries) {
            console.log(`[NanoBanana] VamxAPI percobaan ${attempt}/${retries} gagal: ${lastError.message} — retry dalam ${attempt * 3}s...`)
            await new Promise(r => setTimeout(r, attempt * 3000))
        }
    }
    throw lastError
}

async function nanoBanana(imageBuffer, prompt) {
    const filename = `nano_${Date.now()}.jpg`
    const errors = []

    for (const host of HOST_CANDIDATES) {
        let uploaded
        try {
            uploaded = await host.upload(imageBuffer, filename)
            console.log(`[NanoBanana] upload ${host.name} -> ${uploaded.url}`)
        } catch (e) {
            errors.push(`${host.name} (upload): ${e.message}`)
            console.log(`[NanoBanana] upload ${host.name} gagal:`, e.message)
            continue
        }

        try {
            const result = await callNanoBananaApi(uploaded.url, prompt)
            if (uploaded.cleanup) await uploaded.cleanup()
            return result
        } catch (e) {
            errors.push(`${host.name} (VamxAPI): ${e.message}`)
            console.log(`[NanoBanana] VamxAPI via ${host.name} gagal:`, e.message)
            if (uploaded.cleanup) await uploaded.cleanup()
            continue
        }
    }

    throw new Error(errors.join(' | ') || 'Semua host gagal, tidak ada detail error')
}

module.exports = nanoBanana