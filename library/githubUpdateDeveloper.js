import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import * as cryptoModule from "crypto";
import * as axiosModule from "axios";
import * as childProcessModule from "child_process";
import * as baileysModule from '@whiskeysockets/baileys';
import { resolveBaileys } from './baileysLoader.js';
import * as githubUpdateUserModule from "./githubUpdateUser.js";
import * as authenModule from "../authen.js";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict'

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const crypto = (cryptoModule.default ?? cryptoModule)
const axios = (axiosModule.default ?? axiosModule)
const { spawnSync } = (childProcessModule.default ?? childProcessModule)
const { downloadContentFromMessage } = resolveBaileys(baileysModule)
const userUpdater = githubUpdateUserModule.default

const ROOT = path.resolve(__dirname, '..')
const authenConfig = authenModule.default
const STAGING_DIR = path.join(ROOT, 'update-staging')
const STAGING_FILES_DIR = path.join(STAGING_DIR, 'files')
const STAGING_QUEUE_FILE = path.join(STAGING_DIR, 'queue.json')
const MANIFEST_NAME = '.xeryuu-update.json'
const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024
const MAX_FILES = 300
const MAX_TOTAL_BYTES = 70 * 1024 * 1024
const EXTENSIONS = new Set([
    '.js', '.cjs', '.json', '.html', '.css', '.md', '.txt',
    '.png', '.jpg', '.jpeg', '.webp', '.gif', '.mp3', '.ogg', '.svg', '.yml', '.yaml'
])
const TEXT_EXTENSIONS = new Set(['.js', '.cjs', '.json', '.html', '.css', '.md', '.txt', '.yml', '.yaml'])

function normalizeRelativePath(value) {
    return String(value || '').trim().replace(/\\/g, '/').replace(/^\.\//, '')
}

function isSafePath(value) {
    return userUpdater.isSafeDistributionPath(value)
}

function sha256(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex')
}

function githubBlobSha(buffer) {
    return crypto.createHash('sha1').update(`blob ${buffer.length}\0`).update(buffer).digest('hex')
}

function safeJoin(root, relative) {
    const clean = normalizeRelativePath(relative)
    if (!isSafePath(clean)) throw new Error(`Path tidak diizinkan: ${clean || '(kosong)'}`)
    const resolvedRoot = path.resolve(root)
    const resolved = path.resolve(resolvedRoot, ...clean.split('/'))
    if (resolved !== resolvedRoot && !resolved.startsWith(resolvedRoot + path.sep)) {
        throw new Error(`Path keluar dari folder project ditolak: ${clean}`)
    }
    return resolved
}

function writeAtomic(filePath, buffer) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    const tempPath = `${filePath}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`
    fs.writeFileSync(tempPath, buffer)
    fs.renameSync(tempPath, filePath)
}

function readAuthen() {
    const authPath = path.join(ROOT, 'authen.js')
    if (!fs.existsSync(authPath)) {
        throw new Error('File authen.js belum ada. Salin authen.example.js menjadi authen.js, lalu isi konfigurasi GitHub.')
    }
    const value = authenConfig
    const owner = String(value?.githubOwner || value?.owner || '').trim()
    const repository = String(value?.githubRepo || value?.repository || '').trim()
    const branch = String(value?.branch || 'main').trim()
    const token = String(value?.githubToken || value?.token || process.env.GITHUB_TOKEN || '').trim()
    const developerNumbers = [
        ...(Array.isArray(value?.developerNumbers) ? value.developerNumbers : []),
        value?.developerNumber,
        global.owner
    ].map(normalizePhone).filter(Boolean)
    const developerTelegramIds = [
        ...(Array.isArray(value?.developerTelegramIds) ? value.developerTelegramIds : []),
        value?.developerTelegramId
    ].map(item => String(item || '').trim()).filter(item => /^\d+$/.test(item))

    if (!owner || !repository || !token || /NAMA_|ISI_|YOUR_|PLACEHOLDER|XXXXXXXX/i.test(`${owner} ${repository} ${token}`)) {
        throw new Error('Isi githubOwner, githubRepo, branch, dan token pada authen.js terlebih dahulu.')
    }
    if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repository)) {
        throw new Error('Nama akun atau repository GitHub pada authen.js tidak valid.')
    }
    if (!/^[A-Za-z0-9_.\-/]+$/.test(branch) || branch.includes('..')) {
        throw new Error('Nama branch di authen.js tidak valid.')
    }
    return { owner, repository, branch, token, developerNumbers: [...new Set(developerNumbers)], developerTelegramIds: [...new Set(developerTelegramIds)] }
}

function normalizePhone(value) {
    return String(value || '').replace(/\D/g, '')
}

function senderCandidates(message) {
    const key = message?.key || {}
    const chat = String(key.remoteJid || '')

    const values = chat.endsWith('@g.us')
        ? [key.participant, key.participantAlt, message?.participant, message?.participantAlt]
        : [key.remoteJid, key.remoteJidAlt, key.participant, key.participantAlt, message?.participant, message?.participantAlt]
    return values
        .filter(Boolean)
        .map(value => normalizePhone(value))
        .filter(Boolean)
}

function isPrivateMessage(message) {
    const jid = String(message?.key?.remoteJid || '')
    return Boolean(jid) && !jid.endsWith('@g.us') && !jid.endsWith('@broadcast')
}

function unwrapMessage(message) {
    let current = message && typeof message === 'object' ? message : {}
    const wrappers = [
        'ephemeralMessage', 'viewOnceMessage', 'viewOnceMessageV2',
        'viewOnceMessageV2Extension', 'documentWithCaptionMessage', 'deviceSentMessage'
    ]
    for (let index = 0; index < 10; index++) {
        let next = null
        for (const key of wrappers) {
            const nested = current?.[key]?.message
            if (nested && typeof nested === 'object') {
                next = nested
                break
            }
        }
        if (!next) break
        current = next
    }
    return current || {}
}

function extractDocument(message) {
    const payload = unwrapMessage(message?.message)
    const document = payload.documentMessage || null
    if (!document) return null
    return { media: document, type: 'document', fileName: document.fileName || '' }
}

function parseCommand(body) {
    const text = String(body || '').trim()
    const match = text.match(/^[.!/#]update2(?:\s+([\s\S]*))?$/i)
    if (!match) return null
    return String(match[1] || '').trim()
}

function parseTargetCaption(caption) {
    const text = String(caption || '')
    const match = text.match(/(?:^|\n)\s*(?:path|target)\s*[:=]\s*([^\r\n]+)/i)
    if (!match) return ''
    return normalizeRelativePath(match[1])
}

function readQueue() {
    try {
        const value = JSON.parse(fs.readFileSync(STAGING_QUEUE_FILE, 'utf8'))
        return Array.isArray(value) ? value : []
    } catch {
        return []
    }
}

function writeQueue(queue) {
    fs.mkdirSync(STAGING_FILES_DIR, { recursive: true })
    writeAtomic(STAGING_QUEUE_FILE, Buffer.from(JSON.stringify(queue, null, 2)))
}

async function readMediaBuffer(media, mediaType) {
    const stream = await downloadContentFromMessage(media, mediaType)
    const chunks = []
    let total = 0
    for await (const chunk of stream) {
        const part = Buffer.from(chunk)
        total += part.length
        if (total > MAX_ATTACHMENT_BYTES) throw new Error('File terlalu besar. Batas lampiran updater adalah 8 MB.')
        chunks.push(part)
    }
    const buffer = Buffer.concat(chunks)
    if (!buffer.length) throw new Error('Lampiran kosong atau gagal diunduh dari WhatsApp.')
    return buffer
}

function detectSensitiveContent(relative, buffer) {
    const extension = path.posix.extname(relative).toLowerCase()
    if (!TEXT_EXTENSIONS.has(extension)) return ''
    const text = buffer.toString('utf8')
    const checks = [
        ['token bot Telegram', /\b\d{8,10}:[A-Za-z0-9_-]{30,}\b/],
        ['GitHub personal access token', /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/i],
        ['OpenAI API key', /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/i],
        ['Google API key', /\bAIza[A-Za-z0-9_-]{30,}\b/],
        ['Groq API key', /\bgsk_[A-Za-z0-9_-]{20,}\b/i],

        ['hardcoded credential/token', /\b(?:API[_-]?KEY|APIKEY|API[_-]?TOKEN|ACCESS[_-]?TOKEN|REFRESH[_-]?TOKEN|AUTH[_-]?TOKEN|BOT[_-]?TOKEN|CLIENT[_-]?SECRET|SECRET(?:[_-]?KEY)?|PASSWORD|PASSWD|FIREBASE_INSTANCE_ID_TOKEN)\s*[:=]\s*(['"`])[A-Za-z0-9._:+\/-]{20,}\1/i],
        ['hardcoded bearer credential', /\bAuthorization\s*[:=]\s*(['"`])Bearer\s+[A-Za-z0-9._:+\/-]{20,}\1/i],
        ['Firebase registration token', /\b[A-Za-z0-9_-]{30,}:APA91[A-Za-z0-9_-]{30,}\b/],
        ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
        ['private key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/]
    ]
    for (const [label, pattern] of checks) {
        const match = text.match(pattern)
        if (match) return label
    }
    return ''
}

function validateContent(relative, buffer) {
    if (!isSafePath(relative)) throw new Error(`Path tidak diizinkan untuk publikasi: ${relative}`)
    if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error(`File ${relative} kosong.`)
    if (buffer.length > MAX_ATTACHMENT_BYTES && !fs.existsSync(safeJoin(ROOT, relative))) {

        throw new Error(`File ${relative} melewati batas ukuran lampiran.`)
    }
    const sensitive = detectSensitiveContent(relative, buffer)
    if (sensitive) throw new Error(`Publikasi diblokir: ${relative} tampaknya memuat ${sensitive}. Hapus atau pindahkan kredensial sebelum mengunggah ke repository publik.`)
    const extension = path.posix.extname(relative).toLowerCase()
    if (['.js', '.cjs'].includes(extension)) {
        const check = spawnSync(process.execPath, ['--check', '-'], { input: buffer, encoding: 'utf8', timeout: 15000, maxBuffer: 4 * 1024 * 1024 })
        if (check.status !== 0) {
            throw new Error(`Sintaks JavaScript ${relative} tidak valid: ${String(check.stderr || check.stdout || 'node --check gagal').trim().slice(0, 500)}`)
        }
    }
    if (extension === '.json') {
        try { JSON.parse(buffer.toString('utf8')) } catch {
            throw new Error(`JSON ${relative} tidak valid; file tidak dipublikasikan.`)
        }
    }
}

function shouldIncludeLocalFile(relative) {
    return isSafePath(relative)
}

function walkDistributionFiles(directory, relativeBase = '') {
    const results = []
    let entries
    try { entries = fs.readdirSync(directory, { withFileTypes: true }) } catch { return results }
    for (const entry of entries) {
        if (entry.name.startsWith('.')) continue
        const absolute = path.join(directory, entry.name)
        const relative = normalizeRelativePath(path.posix.join(relativeBase, entry.name))
        if (entry.isSymbolicLink()) continue
        if (entry.isDirectory()) {
            if (['node_modules', '.git', 'connection', 'sessions', 'session', 'update-staging', 'update-backups'].includes(relative.toLowerCase())) {
                continue
            }
            results.push(...walkDistributionFiles(absolute, relative))
            continue
        }
        if (!entry.isFile() || !shouldIncludeLocalFile(relative)) continue
        results.push({ path: relative, buffer: fs.readFileSync(absolute) })
    }
    return results.sort((a, b) => a.path.localeCompare(b.path))
}

function apiUrl(auth, endpoint) {
    return `https://api.github.com/repos/${encodeURIComponent(auth.owner)}/${encodeURIComponent(auth.repository)}${endpoint}`
}

function apiClient(auth) {
    return axios.create({
        baseURL: `https://api.github.com/repos/${encodeURIComponent(auth.owner)}/${encodeURIComponent(auth.repository)}`,
        timeout: 30000,
        headers: {
            Authorization: `Bearer ${auth.token}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'Xeryuu-MD-Developer-Updater'
        },
        maxContentLength: 20 * 1024 * 1024,
        maxBodyLength: 20 * 1024 * 1024
    })
}

async function getTree(client, branch) {
    const response = await client.get(`/git/trees/${encodeURIComponent(branch)}?recursive=1`)
    if (response.data?.truncated) throw new Error('GitHub mengembalikan tree yang terpotong; publikasi dibatalkan agar file tidak terlewat.')
    const tree = new Map()
    for (const entry of response.data?.tree || []) {
        if (entry.type === 'blob') tree.set(normalizeRelativePath(entry.path), entry)
    }
    return tree
}

async function getExistingManifest(client, branch) {
    try {
        const response = await client.get(`/contents/${MANIFEST_NAME}?ref=${encodeURIComponent(branch)}`)
        const content = Buffer.from(String(response.data?.content || '').replace(/\s/g, ''), 'base64').toString('utf8')
        const manifest = JSON.parse(content)
        return manifest && manifest.schemaVersion === 1 ? manifest : null
    } catch (error) {
        if (error?.response?.status === 404) return null
        throw error
    }
}

async function getPreviousManifestCommit(client, branch) {
    try {
        const response = await client.get(`/commits?path=${encodeURIComponent(MANIFEST_NAME)}&per_page=1&sha=${encodeURIComponent(branch)}`)
        const commit = Array.isArray(response.data) ? response.data[0] : null
        return /^[a-f0-9]{40}$/i.test(String(commit?.sha || '')) ? commit.sha : null
    } catch (error) {
        if (error?.response?.status === 404) return null
        throw error
    }
}

async function putFile(client, branch, relative, buffer, tree, message) {
    const body = {
        message,
        content: buffer.toString('base64'),
        branch
    }
    const existing = tree.get(relative)
    if (existing?.sha) {
        if (existing.sha === githubBlobSha(buffer)) return { unchanged: true }
        body.sha = existing.sha
    }
    const response = await client.put(`/contents/${relative.split('/').map(encodeURIComponent).join('/')}`, body)
    tree.set(relative, {
        path: relative,
        mode: '100644',
        type: 'blob',
        sha: response.data?.content?.sha || githubBlobSha(buffer)
    })
    return { unchanged: false, commitSha: response.data?.commit?.sha || null }
}

async function ensureSigningAssets(client, branch, tree) {
    const assets = [
        '.github/scripts/sign-update-manifest.js',
        '.github/workflows/sign-update-manifest.yml'
    ]
    for (const relative of assets) {
        const localPath = path.join(ROOT, ...relative.split('/'))
        if (!fs.existsSync(localPath)) {
            throw new Error(`File pendukung tanda tangan tidak ditemukan: ${relative}`)
        }
        const buffer = fs.readFileSync(localPath)
        await putFile(client, branch, relative, buffer, tree, `Xeryuu-MD: configure signed manifest (${relative})`)
    }
}

function configureUserUpdater(auth) {
    const target = path.join(ROOT, 'library', 'githubUpdateUser.js')
    if (!fs.existsSync(target)) throw new Error('library/githubUpdateUser.js tidak ditemukan.')
    const source = fs.readFileSync(target, 'utf8')
    const replacement = `const UPDATE_SOURCE = Object.freeze({\n    owner: ${JSON.stringify(auth.owner)},\n    repository: ${JSON.stringify(auth.repository)},\n    branch: ${JSON.stringify(auth.branch)}\n})`
    const output = source.replace(/const UPDATE_SOURCE = Object\.freeze\(\{[\s\S]*?\}\)/, replacement)
    if (output === source && /__GITHUB_(?:OWNER|REPOSITORY|BRANCH)__/.test(source)) {
        throw new Error('Konfigurasi repository updater tidak dapat ditulis otomatis.')
    }
    writeAtomic(target, Buffer.from(output))
}

function nextVersion(existing) {
    const now = new Date()
    const stamp = [now.getUTCFullYear(), String(now.getUTCMonth() + 1).padStart(2, '0'), String(now.getUTCDate()).padStart(2, '0'), String(now.getUTCHours()).padStart(2, '0'), String(now.getUTCMinutes()).padStart(2, '0'), String(now.getUTCSeconds()).padStart(2, '0')].join('')
    const prior = String(existing?.version || '')
    return prior === `v${stamp}` ? `v${stamp}-${crypto.randomBytes(2).toString('hex')}` : `v${stamp}`
}

function buildManifest(files, previousCommitSha, previousManifest) {
    const merged = new Map()
    for (const entry of previousManifest?.files || []) {
        const relative = normalizeRelativePath(entry?.path)
        if (isSafePath(relative) && /^[a-f0-9]{64}$/i.test(String(entry?.sha256 || ''))) {
            merged.set(relative, { path: relative, sha256: String(entry.sha256).toLowerCase(), size: Number(entry.size) || 0 })
        }
    }
    for (const file of files) {
        merged.set(file.path, { path: file.path, sha256: sha256(file.buffer), size: file.buffer.length })
    }
    return {
        schemaVersion: 1,
        version: nextVersion(previousManifest),
        updatedAt: new Date().toISOString(),
        branch: 'main',
        previousVersion: previousManifest?.version || null,
        previousCommitSha,
        files: [...merged.values()].sort((a, b) => a.path.localeCompare(b.path))
    }
}

function stageMessage(message) {
    const payload = unwrapMessage(message?.message)
    const document = payload.documentMessage
    if (!document) return null
    const fileName = path.basename(String(document.fileName || '')).replace(/[\u0000-\u001f<>:"/\\|?*]/g, '_').trim()
    if (!fileName || fileName === '.' || fileName === '..') return null
    const extension = path.extname(fileName).toLowerCase()
    if (!EXTENSIONS.has(extension) || extension === '.zip') return null
    return { document, fileName, extension, caption: String(document.caption || payload.documentMessage?.caption || '') }
}

function sanitizeFileName(value) {
    return path.basename(String(value || ''))
        .replace(/[\u0000-\u001f<>:"/\\|?*]/g, '_')
        .trim()
}

function stageBuffer(fileName, buffer, requestedTarget = '') {
    const safeName = sanitizeFileName(fileName)
    if (!safeName || safeName === '.' || safeName === '..') throw new Error('Nama file lampiran tidak valid.')
    const extension = path.extname(safeName).toLowerCase()
    if (!EXTENSIONS.has(extension) || extension === '.zip') throw new Error('Tipe file belum didukung. Kirim file source/aset secara terpisah, bukan ZIP.')
    if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Lampiran kosong.')
    if (buffer.length > MAX_ATTACHMENT_BYTES) throw new Error('File terlalu besar. Batas lampiran updater adalah 8 MB.')
    const targetPath = normalizeRelativePath(requestedTarget)
    if (targetPath && !isSafePath(targetPath)) throw new Error(`Target path ${targetPath} tidak diizinkan.`)

    const id = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`
    const stagedName = `${id}-${safeName}`
    fs.mkdirSync(STAGING_FILES_DIR, { recursive: true })
    fs.writeFileSync(path.join(STAGING_FILES_DIR, stagedName), buffer)
    const queue = readQueue()
    const item = {
        id,
        stagedName,
        originalName: safeName,
        targetPath,
        size: buffer.length,
        sha256: sha256(buffer),
        uploadedAt: new Date().toISOString()
    }
    queue.push(item)
    writeQueue(queue)
    return item
}

async function stageAttachment(message, attachment) {
    const media = await readMediaBuffer(attachment.document, 'document')
    const caption = String(attachment.caption || '')
    const commandArgs = parseCommand(caption)
    let targetPath = parseTargetCaption(caption)
    if (!targetPath && commandArgs && commandArgs !== 'all') {
        const candidate = normalizeRelativePath(commandArgs.split(/\s+/)[0])
        if (candidate.includes('/')) targetPath = candidate
    }
    const item = stageBuffer(attachment.fileName, media, targetPath)
    return { item, hasUpdate2Caption: commandArgs !== null, commandArgs: commandArgs || '' }
}

function resolveStagedPaths(queue, tree, forcedTarget = '') {
    const forced = normalizeRelativePath(forcedTarget)
    if (forced) {
        if (queue.length !== 1) throw new Error('Untuk menetapkan target secara manual, sisakan satu file di antrean lalu jalankan .update2 library/nama-file.js.')
        if (!isSafePath(forced)) throw new Error(`Target ${forced} termasuk path yang dilarang.`)
        return [{ item: queue[0], path: forced }]
    }

    return queue.map(item => {
        let target = normalizeRelativePath(item.targetPath)
        if (target) {
            if (!isSafePath(target)) throw new Error(`Target ${target} termasuk path yang dilarang.`)
            return { item, path: target }
        }
        const basename = path.posix.basename(item.originalName).toLowerCase()
        const matches = [...tree.keys()].filter(remotePath => path.posix.basename(remotePath).toLowerCase() === basename && isSafePath(remotePath))
        if (matches.length === 1) return { item, path: matches[0] }
        if (matches.length > 1) throw new Error(`Nama ${item.originalName} ada di beberapa folder (${matches.join(', ')}). Kirim satu file lalu jalankan .update2 path/tujuan.js.`)
        if (isSafePath(item.originalName) && !item.originalName.includes('/')) return { item, path: item.originalName }
        throw new Error(`Path tujuan untuk ${item.originalName} belum jelas. Jalankan .update2 library/folder/${item.originalName}.`)
    })
}

function cleanSuccessfulStage(queue) {
    for (const item of queue) fs.rmSync(path.join(STAGING_FILES_DIR, path.basename(item.stagedName)), { force: true })
    writeQueue([])
}

function renderPublisherCard(title, lines = [], icon = 'ℹ️') {

    const cleanTitle = String(title || 'STATUS').replace(/[\r\n]+/g, ' ').trim();
    const cleanLines = lines
        .filter(Boolean)
        .map(line => String(line).replace(/[\r]+/g, '').trim())
        .filter(Boolean);
    return [
        '*XERYUU GITHUB UPDATER*',
        '',
        `${icon} *${cleanTitle}*`,
        ...(cleanLines.length ? ['', ...cleanLines] : []),
        '',
        '_Xeryuu-MD • notifikasi updater otomatis_'
    ].join('\n');
}

function formatGitHubError(error) {
    const status = error?.response?.status
    const detail = error?.response?.data?.message || error?.message || 'Kesalahan tidak diketahui.'
    if ((status === 409 || status === 422) && /secret detected|secret scanning|push protection|repository rule violations/i.test(String(detail))) {
        return 'GitHub memblokir publikasi melalui Secret Scanning / push protection. Jangan menyamarkan key; pastikan kredensial hxeryuu-ai berada di authen.js lokal atau environment variable dan tidak ada di source yang dipublikasikan.'
    }
    if (status === 401) return 'Token GitHub ditolak (401). Periksa token dan masa berlakunya di authen.js.'
    if (status === 403) return 'Akses GitHub ditolak (403). Pastikan token memiliki Contents: Read and write dan akses ke repository yang benar.'
    if (status === 404) return 'Repository atau branch tidak ditemukan. Periksa githubOwner, githubRepo, dan branch di authen.js; repository awal perlu memiliki commit pertama.'
    if (status === 409 || status === 422) return `GitHub menolak perubahan (${status}): ${detail}. Pastikan branch benar dan ulangi setelah memeriksa repository.`
    return `GitHub gagal memproses permintaan${status ? ` (${status})` : ''}: ${detail}`
}

async function publishFiles({ files, stagedItems = [], fullSync = false }) {
    const auth = readAuthen()
    if (!auth.developerNumbers.length) throw new Error('Tidak ada nomor developer yang diizinkan. Isi developerNumbers di authen.js.')
    if (!files.length) throw new Error('Tidak ada file yang dipilih untuk dipublikasikan.')
    if (files.length > MAX_FILES) throw new Error(`Terlalu banyak file. Batas publikasi adalah ${MAX_FILES} file.`)

    let totalBytes = 0
    const seen = new Set()
    for (const file of files) {
        file.path = normalizeRelativePath(file.path)
        if (seen.has(file.path)) throw new Error(`File duplikat di antrian: ${file.path}`)
        seen.add(file.path)
        if (!isSafePath(file.path)) throw new Error(`File dilarang untuk GitHub: ${file.path}`)
        if (!file.buffer) file.buffer = fs.readFileSync(safeJoin(ROOT, file.path))
        totalBytes += file.buffer.length
        validateContent(file.path, file.buffer)
    }
    if (totalBytes > MAX_TOTAL_BYTES) throw new Error('Total file yang akan dipublikasikan melewati batas 70 MB.')

    const client = apiClient(auth)
    const existingManifest = await getExistingManifest(client, auth.branch)
    if (!fullSync && !existingManifest) throw new Error('Manifest belum ada. Jalankan .update2 all terlebih dahulu untuk publikasi awal seluruh source yang diizinkan.')
    if (!fullSync && existingManifest && !Array.isArray(existingManifest.files)) {
        throw new Error('Manifest yang ada di repository rusak; publikasi dibatalkan.')
    }
    const previousCommitSha = existingManifest ? await getPreviousManifestCommit(client, auth.branch) : null
    const tree = await getTree(client, auth.branch)

    await ensureSigningAssets(client, auth.branch, tree)
    const sourceFiles = fullSync ? files : files
    const commitPrefix = `Xeryuu-MD ${nextVersion(existingManifest)}`
    let written = 0
    let unchanged = 0
    let lastCommitSha = previousCommitSha

    for (const file of sourceFiles) {
        const result = await putFile(client, auth.branch, file.path, file.buffer, tree, `${commitPrefix}: update ${file.path}`)
        if (result.unchanged) unchanged++
        else written++
        if (result.commitSha) lastCommitSha = result.commitSha
    }

    const manifest = fullSync
        ? {
            schemaVersion: 1,
            version: nextVersion(existingManifest),
            updatedAt: new Date().toISOString(),
            branch: auth.branch,
            previousVersion: existingManifest?.version || null,
            previousCommitSha,
            files: sourceFiles.map(file => ({ path: file.path, sha256: sha256(file.buffer), size: file.buffer.length })).sort((a, b) => a.path.localeCompare(b.path))
        }
        : {
            ...buildManifest(sourceFiles, previousCommitSha, existingManifest),
            branch: auth.branch
        }

    const manifestBuffer = Buffer.from(JSON.stringify(manifest, null, 2))
    const manifestResult = await putFile(client, auth.branch, MANIFEST_NAME, manifestBuffer, tree, `${commitPrefix}: publish update manifest`)
    if (manifestResult.commitSha) lastCommitSha = manifestResult.commitSha

    if (stagedItems.length) {
        const backups = path.join(ROOT, 'update-backups', new Date().toISOString().replace(/[:.]/g, '-'))
        for (const file of sourceFiles) {
            const localPath = safeJoin(ROOT, file.path)
            const oldExists = fs.existsSync(localPath)
            if (oldExists) {
                const backupPath = path.join(backups, ...file.path.split('/'))
                fs.mkdirSync(path.dirname(backupPath), { recursive: true })
                fs.copyFileSync(localPath, backupPath)
            }
            writeAtomic(localPath, file.buffer)
        }
        cleanSuccessfulStage(stagedItems)
    }

    const repositoryUrl = `https://github.com/${auth.owner}/${auth.repository}`
    return renderPublisherCard('PUBLIKASI BERHASIL', [
        `📦 Repo     : ${auth.owner}/${auth.repository}`,
        `🌿 Branch   : ${auth.branch}`,
        `📤 Terkirim : ${written} file`,
        `♻️ Tetap    : ${unchanged} file tidak berubah`,
        `🧾 Manifest : ${MANIFEST_NAME}`,
        lastCommitSha ? `🔖 Commit   : ${lastCommitSha}` : '',
        `🔗 URL      : ${repositoryUrl}`,
        `🚀 Mode     : ${fullSync ? 'sinkronisasi awal/menyeluruh' : 'pembaruan file terpilih'}`,
        '✅ Source sudah divalidasi sebelum publikasi.'
    ], '✅')
}

async function publishStaged(commandArgs = '') {
    const queue = readQueue()
    if (!queue.length) throw new Error('Belum ada file yang ditampung. Kirim file sebagai Document ke chat pribadi bot, lalu jalankan .update2. Untuk publikasi awal seluruh source, jalankan .update2 all.')
    const auth = readAuthen()
    const client = apiClient(auth)
    const tree = await getTree(client, auth.branch)
    const forced = commandArgs && commandArgs !== 'all' ? commandArgs.split(/\s+/)[0] : ''
    if (commandArgs === 'all') throw new Error('Antrean lampiran sedang ada. Publikasikan file lampiran dengan .update2 terlebih dahulu, atau bersihkan antrean sebelum .update2 all.')
    const resolved = resolveStagedPaths(queue, tree, forced)
    const files = resolved.map(({ item, path: relative }) => {
        const stagedPath = path.join(STAGING_FILES_DIR, path.basename(item.stagedName))
        const buffer = fs.readFileSync(stagedPath)
        return { path: relative, buffer }
    })
    return publishFiles({ files, stagedItems: queue, fullSync: false })
}

async function publishAll() {
    const auth = readAuthen()
    configureUserUpdater(auth)
    const files = walkDistributionFiles(ROOT)
    if (!files.some(file => file.path === 'index.js')) throw new Error('index.js tidak ditemukan dalam source lokal.')
    if (!files.some(file => file.path === 'library/githubUpdateUser.js')) throw new Error('library/githubUpdateUser.js tidak masuk daftar distribusi.')
    return publishFiles({ files, fullSync: true })
}

async function handleMessage(sock, message, body, options = {}) {
    if (!message || message.key?.fromMe) return false
    const commandArgs = parseCommand(body)
    const attachment = stageMessage(message)
    const chat = String(message.key?.remoteJid || '')
    const sendReply = async text => {
        const value = String(text ?? '')
        if (typeof options.reply === 'function') return options.reply(value)
        return sock.sendMessage(chat, { text: value }, { quoted: message })
    }

    if (commandArgs === null && !attachment) return false
    let auth
    try {
        auth = readAuthen()
    } catch (error) {
        if (commandArgs !== null) {
            await sendReply(`❌ ${error.message}`)
            return true
        }
        return false
    }

    const senderIds = senderCandidates(message)
    const allowed = senderIds.some(sender => auth.developerNumbers.includes(sender))
    if (!allowed) {
        if (commandArgs !== null) {
            await sendReply('❌ Command update2 hanya untuk developer yang terdaftar di authen.js.')
            return true
        }
        return false
    }

    if (attachment) {
        try {
            const staged = await stageAttachment(message, attachment)
            if (staged.hasUpdate2Caption) {
                const result = staged.commandArgs === 'all' ? await publishAll() : await publishStaged(staged.commandArgs)
                await sendReply(result)
            } else {
                await sendReply(`✅ File disimpan untuk update: ${staged.item.originalName}\nUkuran: ${(staged.item.size / 1024).toFixed(1)} KB\n\nSetelah semua file perbaikan dikirim, ketik .update2.\nUntuk menentukan target manual, ketik .update2 library/folder/${staged.item.originalName}.`)
            }
        } catch (error) {
            await sendReply(`❌ File tidak dapat disiapkan: ${error.message}`)
        }
        return true
    }

    try {
        await sendReply(renderPublisherCard('SEDANG MEMPROSES', [commandArgs === 'all' ? '🔍 Memvalidasi source lokal dan menyiapkan sinkronisasi...' : '🔍 Memvalidasi file perbaikan...', '⏳ Mohon tunggu hasil validasi.'], '⏳'))
        const result = commandArgs === 'all' ? await publishAll() : await publishStaged(commandArgs)
        await sendReply(result)
    } catch (error) {
        console.error('[GITHUB UPDATE2]', error?.stack || error)
        await sendReply(renderPublisherCard('PUBLIKASI DIBATALKAN', [error?.response ? formatGitHubError(error) : error?.message || 'Kesalahan tidak diketahui.', '🛡️ Kredensial privat tidak boleh masuk ke source publik.'], '❌'))
    }
    return true
}

function attachTelegramBot(bot) {
    if (!bot || bot.__xeryuuGitHubUpdate2Registered) return
    bot.__xeryuuGitHubUpdate2Registered = true

    bot.on('document', async (ctx, next) => {
        let auth
        try { auth = readAuthen() } catch { return next() }
        const telegramId = String(ctx.from?.id || '')
        if (!auth.developerTelegramIds.includes(telegramId)) return next()

        const document = ctx.message?.document
        const fileName = sanitizeFileName(document?.file_name || '')
        if (!fileName) return ctx.reply('❌ Nama file lampiran tidak valid.')
        try {
            const extension = path.extname(fileName).toLowerCase()
            if (!EXTENSIONS.has(extension) || extension === '.zip') {
                return ctx.reply('❌ Tipe file belum didukung. Kirim file source/aset secara terpisah, bukan ZIP.')
            }
            if (Number(document.file_size || 0) > MAX_ATTACHMENT_BYTES) {
                return ctx.reply('❌ File terlalu besar. Batas lampiran updater adalah 8 MB.')
            }
            const fileUrl = await ctx.telegram.getFileLink(document.file_id)
            const response = await axios.get(String(fileUrl), {
                responseType: 'arraybuffer',
                timeout: 30000,
                maxContentLength: MAX_ATTACHMENT_BYTES,
                maxBodyLength: MAX_ATTACHMENT_BYTES
            })
            const caption = String(ctx.message?.caption || '')
            const target = parseTargetCaption(caption)
            const item = stageBuffer(fileName, Buffer.from(response.data), target)
            await ctx.reply(`✅ File disimpan untuk update: ${item.originalName}\nUkuran: ${(item.size / 1024).toFixed(1)} KB\n\nSetelah semua file perbaikan dikirim, ketik /update2.\nUntuk target manual, isi caption: path:library/folder/${item.originalName}`)
        } catch (error) {
            await ctx.reply(`❌ File tidak dapat disiapkan: ${error?.message || 'kesalahan tidak diketahui.'}`)
        }
    })

    bot.command('update2', async ctx => {
        let auth
        try { auth = readAuthen() } catch (error) { return ctx.reply(`❌ ${error.message}`) }
        if (!auth.developerTelegramIds.includes(String(ctx.from?.id || ''))) {
            return ctx.reply('❌ Command /update2 hxeryuu-ai untuk developer Telegram yang terdaftar di authen.js.')
        }
        const args = String(ctx.message?.text || '').trim().replace(/^\/update2(?:@\w+)?/i, '').trim()
        try {
            await ctx.reply(renderPublisherCard('SEDANG MEMPROSES', [args === 'all' ? '🔍 Memvalidasi source lokal dan menyiapkan sinkronisasi...' : '🔍 Memvalidasi file perbaikan...', '⏳ Mohon tunggu hasil validasi.'], '⏳'))
            const result = args === 'all' ? await publishAll() : await publishStaged(args)
            await ctx.reply(result, { disable_web_page_preview: true })
        } catch (error) {
            console.error('[TELEGRAM GITHUB UPDATE2]', error?.stack || error)
            await ctx.reply(renderPublisherCard('PUBLIKASI DIBATALKAN', [error?.response ? formatGitHubError(error) : error?.message || 'Kesalahan tidak diketahui.', '🛡️ Kredensial privat tidak boleh masuk ke source publik.'], '❌'))
        }
    })
}

export default {
    handleMessage,
    attachTelegramBot,
    stageBuffer,
    publishAll,
    publishStaged,
    isSafePath,
    walkDistributionFiles
}
