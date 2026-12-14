/**
 * Kaguya Multi Device — WhatsApp & Tele Bot
 *
 * Library      : whiskeysockets baileys
 * Type         : Plugins | ESM Modules
 * Creator      : YannRzy Tech
 * Owner        : ImYanXian
 * Recode       : (Your Name)
 *
 * Developer Channels:
 * • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
 *
 * Info Update Kaguya Channels:
 * • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
 *
 * License      : Proprietary (lihat LICENSE)
 * Copyright © YannRzy Tech 2026
 * All Rights Reserved.
 *
 * Dilarang menghapus credit, menjual ulang, atau menyebarkan
 * script ini tanpa izin tertulis dari YannRzy Tech.
 **/

import FormData from 'form-data'
import axios from 'axios'
import * as cheerio from 'cheerio'
import crypto from 'crypto'
import path from 'path'
import mimeDb from 'mime-types'
import { footerText } from '../../core/runtime.js'
import { pickImage, reactTo } from '../../utils/file.js'


const _tools = (() => {
    const nativeFetch = globalThis.fetch
    const NativeForm = globalThis.FormData
    const NativeBlob = globalThis.Blob
    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))
    const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36'

    const friendly = (message) => Object.assign(new Error(message), { friendly: true })

    async function uploadUguu(buffer, filename = 'image.jpg') {
        const form = new FormData()
        form.append('files[]', buffer, filename)
        const res = await axios.post('https://uguu.se/upload.php', form, { headers: form.getHeaders() })
        const url = res.data?.files?.[0]?.url
        if (!url) throw new Error('Upload gambar gagal')
        return url
    }

    async function uploadPone(buffer, filename = 'file.jpg') {
        const form = new FormData()
        form.append('files[]', buffer, { filename })
        const res = await axios.post('https://pone.rs/upload.php', form, {
            headers: {
                ...form.getHeaders(),
                'user-agent': ANDROID_UA,
                accept: '*/*',
                origin: 'https://pone.rs',
                referer: 'https://pone.rs/'
            },
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
            timeout: 60000,
            validateStatus: () => true
        })
        const url = res.data?.files?.[0]?.url?.replaceAll('\\/', '/')
        if (!res.data?.success || !url) throw new Error('Upload gambar gagal')
        return url
    }

    async function iloveToken() {
        const html = await axios.get('https://www.iloveimg.com/upscale-image')
        const $ = cheerio.load(html.data)
        const script = $('script')
            .filter((i, el) => ($(el).html() || '').includes('ilovepdfConfig ='))
            .html()
        const json = JSON.parse(script.split('ilovepdfConfig = ')[1].split(';')[0])
        const csrf = $('meta[name="csrf-token"]').attr('content')
        return { token: json.token, csrf }
    }

    async function iloveUpscale(buffer, scale = 4) {
        const { token, csrf } = await iloveToken()
        const servers = [
            'api1g', 'api2g', 'api3g', 'api8g', 'api9g', 'api10g', 'api11g',
            'api12g', 'api13g', 'api14g', 'api15g', 'api16g', 'api17g', 'api18g',
            'api19g', 'api20g', 'api21g', 'api22g', 'api24g', 'api25g'
        ]
        const server = servers[Math.floor(Math.random() * servers.length)]
        const task = 'r68zl88mq72xq94j2d5p66bn2z9lrbx20njsbw2qsAvgmzr11lvfhAx9kl87pp6yqgx7c8vg7sfbqnrr42qb16v0gj8jl5s0kq1kgp26mdyjjspd8c5A2wk8b4Adbm6vf5tpwbqlqdr8A9tfn7vbqvy28ylphlxdl379psxpd8r70nzs3sk1'
        const headers = {
            Authorization: 'Bearer ' + token,
            Origin: 'https://www.iloveimg.com/',
            Cookie: '_csrf=' + csrf,
            'User-Agent': 'Mozilla/5.0'
        }

        const upForm = new FormData()
        upForm.append('name', 'image.jpg')
        upForm.append('chunk', '0')
        upForm.append('chunks', '1')
        upForm.append('task', task)
        upForm.append('preview', '1')
        upForm.append('file', buffer, 'image.jpg')
        const upload = await axios.post(`https://${server}.iloveimg.com/v1/upload`, upForm, {
            headers: { ...headers, ...upForm.getHeaders() }
        })

        const form = new FormData()
        form.append('task', task)
        form.append('server_filename', upload.data.server_filename)
        form.append('scale', scale)
        const res = await axios.post(`https://${server}.iloveimg.com/v1/upscale`, form, {
            headers: { ...headers, ...form.getHeaders() },
            responseType: 'arraybuffer'
        })
        return Buffer.from(res.data)
    }

    const REMINI_API = 'https://a.android.api.remini.ai/v1/mobile'
    const REMINI_ORACLE = 'https://api.remini.ai/v1/mobile/oracle'

    function reminiDeviceIds() {
        const a = crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        return {
            android_id: a,
            aaid: crypto.randomUUID(),
            backup_persistent_id: a + '_com.bigwinepot.nwdn.international',
            non_backup_persistent_id: crypto.randomUUID()
        }
    }

    let reminiDevice = reminiDeviceIds()
    let reminiToken = null

    function reminiBaseHeaders(extra) {
        return {
            'bsp-id': 'com.bigwinepot.nwdn.international.android',
            'build-number': '202514479', 'build-version': '3.7.1020',
            'country': 'US', 'device-manufacturer': 'Samsung', 'device-model': 'SM-G998B',
            'device-type': '6.8', 'language': 'en', 'locale': 'en_US',
            'os-version': '33', 'platform': 'Android', 'timezone': 'America/New_York',
            'android-id': reminiDevice.android_id, 'aaid': reminiDevice.aaid,
            'accept-encoding': 'gzip', 'user-agent': 'okhttp/4.12.0',
            ...(extra || {})
        }
    }

    function reminiAuthHeaders(extra) {
        const headers = reminiBaseHeaders(extra)
        if (reminiToken) headers['identity-token'] = reminiToken
        return headers
    }

    async function reminiAuth() {
        reminiDevice = reminiDeviceIds()
        const res = await nativeFetch(REMINI_ORACLE + '/setup', {
            headers: reminiBaseHeaders({
                'first-install-timestamp': Math.floor(Date.now() / 1000) + 'E9',
                'backup-persistent-id': reminiDevice.backup_persistent_id,
                'non-backup-persistent-id': reminiDevice.non_backup_persistent_id,
                'environment': 'Production', 'settings-response-version': 'v2',
                'is-app-running-in-background': 'false', 'is-old-user': 'true',
                'app-set-id': 'd44bd45a-a45d-4470-9674-7348a8e3fb71'
            })
        })
        const data = await res.json()
        reminiToken = data.settings.__identity__.token
        if (!reminiToken) throw new Error('No token from Remini')
        await nativeFetch(REMINI_API + '/users/@me', { headers: reminiAuthHeaders() })
    }

    async function reminiEnhance(buffer) {
        await reminiAuth()
        const md5 = crypto.createHash('md5').update(buffer).digest('base64')

        const meta = { size: buffer.length }
        try {
            const { default: sharp } = await import('sharp')
            const info = await sharp(buffer).metadata()
            meta.width = info.width
            meta.height = info.height
        } catch {}

        const taskRes = await nativeFetch(REMINI_API + '/tasks', {
            method: 'POST',
            headers: reminiAuthHeaders({ 'content-type': 'application/json; charset=UTF-8' }),
            body: JSON.stringify({
                image_content_type: 'image/jpeg',
                image_md5: md5,
                feature: { type: 'enhance', models: [] },
                metadata: meta,
                options: { high_quality_output: false, save_input: true }
            })
        })
        const task = await taskRes.json()
        if (!task.task_id || !task.upload_url || !task.upload_headers) throw new Error('Missing fields in Remini Task')

        await nativeFetch(task.upload_url, {
            method: 'PUT',
            headers: { ...task.upload_headers, 'Content-Length': buffer.length.toString(), 'User-Agent': 'okhttp/4.12.0' },
            body: buffer
        })

        await nativeFetch(REMINI_API + '/tasks/' + task.task_id + '/process', {
            method: 'POST',
            headers: reminiAuthHeaders({ 'content-length': '0' })
        })

        let cdnUrl = null
        for (let i = 0; i < 40; i++) {
            await wait(5000)
            const pollRes = await nativeFetch(REMINI_API + '/tasks/' + task.task_id, { headers: reminiAuthHeaders() })
            const poll = await pollRes.json()
            if (poll.status === 'completed') {
                const outs = poll.result && poll.result.outputs
                if (outs && Array.isArray(outs) && outs[0] && outs[0].url) cdnUrl = outs[0].url
                break
            }
            if (poll.status === 'failed' || poll.status === 'error') throw new Error('Remini Task failed')
        }

        if (!cdnUrl) throw new Error('No output URL from Remini')
        const final = await axios.get(cdnUrl, { responseType: 'arraybuffer' })
        return Buffer.from(final.data)
    }

    async function upscaleImage(buffer, scale = 4) {
        try {
            return await iloveUpscale(buffer, scale)
        } catch (e) {
            console.log('[iLoveIMG Error] Fallback ke Remini...', e.message)
            return reminiEnhance(buffer)
        }
    }

    const activeMails = new Map()
    const tempail = {
        base: 'https://tempail.top/api',
        headers: { 'user-agent': 'Postify/1.0.0' },
        deletedAt: null
    }

    const tempailExpired = () => !!tempail.deletedAt && Date.now() > tempail.deletedAt

    async function tempMailCreate() {
        let res
        try {
            res = await axios.post(`${tempail.base}/email/create/ApiTempail`, null, { headers: tempail.headers })
        } catch (e) {
            throw friendly(e.message)
        }
        if (res.data.status !== 'success') throw friendly('Gagal bikin email temp nya bree..')

        const { email, email_token: token, deleted_in: deletedIn } = res.data.data
        tempail.deletedAt = new Date(deletedIn).getTime()
        activeMails.set(email, token)
        return { email, deletedIn }
    }

    async function tempMailInbox(email) {
        const token = activeMails.get(email)
        if (!token) throw friendly('❌ Email tidak ditemukan di database bot (mungkin bot baru direstart atau email sudah kadaluarsa). Silakan buat baru dengan tempmail')
        if (tempailExpired()) throw friendly('Email Tempnya udah expired bree..')

        let res
        try {
            res = await axios.get(`${tempail.base}/messages/${token}/ApiTempail`, { headers: tempail.headers })
        } catch (e) {
            throw friendly(e.message)
        }
        if (res.data.status !== 'success') throw friendly('Gagal ambil list pesan bree..')
        const { mailbox, messages } = res.data.data
        return { mailbox, messages }
    }

    async function tempMailRead(messageId) {
        if (tempailExpired()) throw friendly('Email Tempnya udah expired bree..')

        let res
        try {
            res = await axios.get(`${tempail.base}/message/${messageId}/ApiTempail`, { headers: tempail.headers })
        } catch (e) {
            throw friendly(e.message)
        }
        if (res.data.status !== 'success') throw friendly('Gagal ambil isi pesan bree..')

        const [msg] = res.data.data
        return {
            subject: msg.subject,
            isSeen: msg.is_seen,
            from: msg.from,
            fromEmail: msg.from_email,
            receivedAt: msg.receivedAt,
            id: msg.id,
            attachments: msg.attachments,
            content: msg.content
        }
    }

    async function identifyAudio(buffer) {
        const form = new NativeForm()
        form.append('file', new NativeBlob([buffer], { type: 'audio/mpeg' }), 'sample.mp3')
        form.append('api_token', 'test')
        form.append('return', 'spotify,apple_music')

        const res = await nativeFetch('https://api.audd.io/', { method: 'POST', body: form })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()

        if (data.status !== 'success' || !data.result) return null
        return data.result
    }

    const SNAP_API = 'https://shinana-bentosnap.hf.space/api'
    const SNAP_HEADERS = { accept: 'application/json', 'Content-Type': 'application/json' }
    const pickResultUrl = (d) => d?.url || d?.image || d?.video || d?.result || d?.output || d?.data?.url

    async function webScreenshot(url, device = 'desktop_fhd') {
        const { data } = await axios.post(`${SNAP_API}/screenshot`, {
            url, device, dark_mode: false, wait_ms: 1500
        }, { headers: SNAP_HEADERS, timeout: 120000 })

        const out = pickResultUrl(data)
        if (!out) throw friendly(`Gagal ambil hasil screenshot.\n\n${JSON.stringify(data, null, 2).slice(0, 1000)}`)
        return out
    }

    async function webRecord(url, device = 'desktop_fhd', duration = 8000) {
        const { data } = await axios.post(`${SNAP_API}/record`, {
            url, device, duration_ms: duration, fps: 30, scroll: true, dark_mode: false, wait_ms: 1500
        }, { headers: SNAP_HEADERS, timeout: 120000 })

        const out = pickResultUrl(data)
        if (!out) throw friendly(`Gagal ambil hasil video.\n\n${JSON.stringify(data, null, 2).slice(0, 1000)}`)
        return out
    }

    async function fetchAny(input) {
        let url = String(input).trim()
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url

        const res = await nativeFetch(url, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0' } })
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)

        const contentType = res.headers.get('content-type')?.split(';')[0].trim() || 'application/octet-stream'
        const contentLength = Number(res.headers.get('content-length')) || 0
        if (contentLength > 500 * 1024 * 1024) throw new Error('File terlalu besar (Max 500 MB)')

        const disposition = res.headers.get('content-disposition')
        let filename = 'file'
        if (disposition && /filename=/i.test(disposition)) {
            filename = disposition.split('filename=')[1].replace(/UTF-8''/i, '').replace(/["']/g, '').trim()
        } else {
            filename = decodeURIComponent(path.basename(new URL(res.url).pathname)) || 'file'
        }

        const ext = mimeDb.extension(contentType)
        if (!path.extname(filename) && ext) filename += '.' + ext

        if (/^text\//i.test(contentType)) {
            return { kind: 'text', filename, contentType, text: await res.text() }
        }
        if (/application\/json/i.test(contentType)) {
            return { kind: 'text', filename, contentType, text: JSON.stringify(await res.json(), null, 2) }
        }
        return { kind: 'binary', filename, contentType, buffer: Buffer.from(await res.arrayBuffer()) }
    }

    async function popcatBlur(buffer) {
        const url = await uploadUguu(buffer)
        return `https://api.popcat.xyz/v2/blur?image=${encodeURIComponent(url)}`
    }

    const API_HOST = 'https://apiii-xrina.vercel.app'

    const META_KEYS = new Set(['status', 'success', 'code', 'statusCode', 'creator', 'author_api', 'timestamp'])
    const humanKey = (k) => String(k).replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\b\w/g, c => c.toUpperCase())
    const TEXT_KEYS = ['result', 'response', 'answer', 'reply', 'text', 'output', 'content', 'message', 'data']
    const URL_KEYS = ['url', 'image', 'image_url', 'imageUrl', 'img', 'result', 'output', 'link', 'data']

    function pickText(v, depth = 0) {
        if (v == null || depth > 4) return null
        if (typeof v === 'string') return v.trim() || null
        if (Array.isArray(v)) {
            for (const it of v) { const r = pickText(it, depth + 1); if (r) return r }
            return null
        }
        if (typeof v === 'object') {
            for (const k of TEXT_KEYS) {
                if (k in v) { const r = pickText(v[k], depth + 1); if (r) return r }
            }
        }
        return null
    }

    function pickUrl(v, depth = 0) {
        if (v == null || depth > 4) return null
        if (typeof v === 'string') return /^https?:\/\/\S+$/i.test(v.trim()) ? v.trim() : null
        if (Array.isArray(v)) {
            for (const it of v) { const r = pickUrl(it, depth + 1); if (r) return r }
            return null
        }
        if (typeof v === 'object') {
            for (const k of URL_KEYS) {
                if (k in v) { const r = pickUrl(v[k], depth + 1); if (r) return r }
            }
            for (const val of Object.values(v)) { const r = pickUrl(val, depth + 1); if (r) return r }
        }
        return null
    }

    const toWhatsApp = (s) => String(s)
        .replace(/\*\*(.+?)\*\*/gs, '*$1*')
        .replace(/^#{1,6}\s+(.+)$/gm, '*$1*')
        .trim()

    function payloadOf(root) {
        if (root && typeof root === 'object' && !Array.isArray(root)) {
            for (const k of ['result', 'results', 'data', 'response']) {
                if (root[k] !== undefined && root[k] !== null && root[k] !== '') return root[k]
            }
        }
        return root
    }

    function inline(v, depth = 0) {
        if (v === null || v === undefined) return ''
        if (typeof v !== 'object') return String(v)
        if (Array.isArray(v)) return v.map(x => inline(x, depth + 1)).filter(Boolean).join(', ')
        if (depth >= 2) return ''
        return Object.entries(v).filter(([k]) => !META_KEYS.has(k))
            .map(([k, x]) => `${humanKey(k)}: ${inline(x, depth + 1)}`).join(' | ')
    }

    function formatObject(o) {
        const q = ['quote', 'quotes', 'kata', 'text', 'teks'].find(k => typeof o[k] === 'string' && o[k].trim())
        if (q) {
            const by = ['author', 'penulis', 'by'].find(k => typeof o[k] === 'string' && o[k].trim())
            return `${o[q].trim()}${by ? `\n\n— ${o[by].trim()}` : ''}`
        }
        return Object.entries(o)
            .filter(([k, v]) => !META_KEYS.has(k) && v !== null && v !== undefined && v !== '')
            .map(([k, v]) => {
                const val = inline(v)
                if (!val) return null
                return val.includes('\n') ? `*${humanKey(k)}:*\n${val}` : `*${humanKey(k)}:* ${val}`
            })
            .filter(Boolean).join('\n')
    }

    function formatAny(root) {
        const v = payloadOf(root)
        if (v === null || v === undefined) return ''
        if (typeof v !== 'object') return String(v).trim()
        if (Array.isArray(v)) {
            const items = v.slice(0, 10).map((it, i) => {
                const body = typeof it === 'object' && it ? formatObject(it) : String(it)
                if (!body) return null
                return typeof it === 'object' ? `*${i + 1}.* ${body.replace(/\n/g, '\n    ')}` : body
            }).filter(Boolean)
            const more = v.length > 10 ? `\n\n_…dan ${v.length - 10} hasil lainnya_` : ''
            return items.join('\n\n') + more
        }
        return formatObject(v)
    }

    const SKIP_KEY = /thumb|cover|avatar|icon|poster|profile|logo|preview|watermark/i
    const MEDIA_EXT = {
        video: /\.(mp4|mkv|webm|mov|m3u8)(\?|$)/i,
        audio: /\.(mp3|m4a|opus|ogg|wav|aac)(\?|$)/i,
        image: /\.(jpe?g|png|webp|gif)(\?|$)/i
    }

    function classifyMedia(url, key, parent) {
        const hint = `${parent?.type || ''} ${parent?.mime || ''} ${parent?.mimetype || ''} ${parent?.format || ''} ${parent?.ext || ''}`.toLowerCase()
        if (/video|mp4/.test(hint)) return 'video'
        if (/audio|mp3|m4a/.test(hint)) return 'audio'
        if (/image|photo|jpe?g|png|webp/.test(hint)) return 'image'
        if (MEDIA_EXT.video.test(url)) return 'video'
        if (MEDIA_EXT.audio.test(url)) return 'audio'
        if (MEDIA_EXT.image.test(url)) return 'image'
        if (/video|mp4|nowm|hd|sd/i.test(key)) return 'video'
        if (/audio|mp3|music|sound/i.test(key)) return 'audio'
        if (/image|photo|img|pic/i.test(key)) return 'image'
        return 'file'
    }

    function collectMedia(root) {
        const found = { video: [], audio: [], image: [], file: [] }
        const seen = new Set()
        const meta = {}

        const walk = (v, key = '', parent = null, depth = 0) => {
            if (v === null || v === undefined || depth > 6) return
            if (typeof v === 'string') {
                const s = v.trim()
                if (/^(title|caption|desc|description|name|filename|fileName|file_name)$/i.test(key) && !meta.title && !/^https?:\/\//i.test(s)) {
                    meta.title = s
                }
                if (/^(size|filesize|file_size)$/i.test(key) && !meta.size) meta.size = s
                if (/^https?:\/\/\S+$/i.test(s) && !seen.has(s)) {
                    seen.add(s)
                    const kind = classifyMedia(s, key, parent)
                    if (SKIP_KEY.test(key) && kind !== 'video' && kind !== 'audio') { found.thumb = found.thumb || s; return }
                    found[kind].push(s)
                }
                return
            }
            if (typeof v === 'number') {
                if (/^(size|filesize|file_size)$/i.test(key) && !meta.size) meta.size = v
                return
            }
            if (Array.isArray(v)) { v.forEach(x => walk(x, key, parent, depth + 1)); return }
            if (typeof v === 'object') {
                for (const [k, x] of Object.entries(v)) walk(x, k, v, depth + 1)
            }
        }
        walk(payloadOf(root))
        return { found, meta }
    }

    function parseArgs(spec, raw) {
        const text = String(raw || '').trim()
        const parts = []
        let remain = text

        spec.fields.forEach((f, i) => {
            const isLast = i === spec.fields.length - 1
            if (f.rest && isLast) {
                parts.push(remain.trim())
                remain = ''
                return
            }
            const idx = remain.indexOf('|')
            if (idx === -1) {
                parts.push(remain.trim())
                remain = ''
            } else {
                parts.push(remain.slice(0, idx).trim())
                remain = remain.slice(idx + 1)
            }
        })

        const params = {}
        for (let i = 0; i < spec.fields.length; i++) {
            const f = spec.fields[i]
            let v = parts[i] || ''
            if (!v) {
                if (f.req) return { error: `Bagian *${f.label}* wajib diisi.` }
                v = f.def ? f.def() : ''
            }
            if (f.oneOf && v && !f.oneOf.includes(v.toLowerCase())) {
                return { error: `Bagian *${f.label}* harus salah satu dari: ${f.oneOf.join(', ')}.` }
            }
            params[f.key] = f.oneOf ? v.toLowerCase() : v
        }
        return { params }
    }

    function wrongCommand(name, spec, prefix, reason) {
        const usage = spec.fields.map(f => (f.req ? `<${f.label}>` : `[${f.label}]`)).join('|')
        const optional = spec.fields.filter(f => !f.req).map(f => f.label)

        let t = '*Command salah!*\n'
        if (reason) t += `${reason}\n`
        t += `\n*${spec.title}*\n`
        t += spec.image ? 'Reply / kirim *foto* dengan caption:\n' : 'Cara pakai:\n'
        t += `${prefix}${name}${usage ? ' ' + usage : ''}`
        if (spec.example) t += `\n\n*Contoh:*\n${prefix}${name} ${spec.example}`
        if (spec.quoted) t += `\n\n_Atau reply pesan teks lalu ketik ${prefix}${name}_`
        if (optional.length && !spec.hideOptionalNote) t += `\n\n_Boleh dikosongkan: ${optional.join(', ')}_`
        if (spec.extraHelp) t += `\n\n${spec.extraHelp}`
        return t
    }

    async function callApi(spec, params) {
        const query = Object.entries(params)
            .filter(([, v]) => v !== undefined && v !== null && v !== '')
            .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
            .join('&')
        const res = await nativeFetch(`${API_HOST}/${spec.path}${query ? '?' + query : ''}`, {
            signal: AbortSignal.timeout(spec.timeout || 120000),
            headers: { 'User-Agent': 'Mozilla/5.0' }
        })
        const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()

        if (/^(image|video|audio)\//.test(type)) {
            if (!res.ok) throw new Error(`API error ${res.status}`)
            return { type, buf: Buffer.from(await res.arrayBuffer()) }
        }

        const raw = await res.text()
        let json = null
        try { json = JSON.parse(raw) } catch {  }

        if (!res.ok || json?.status === false || json?.success === false) {
            const why = pickText(json?.error) || pickText(json?.message) || `API error ${res.status}`
            throw new Error(why)
        }
        return { type, json, raw }
    }

    async function downloadResult(url) {
        const res = await nativeFetch(url, { signal: AbortSignal.timeout(60000) })
        if (!res.ok) throw new Error(`Gagal unduh hasil (${res.status})`)
        return Buffer.from(await res.arrayBuffer())
    }

    function mediaItems(spec, out, footer) {
        const cap = `*${spec.title}*\n${footer}`

        if (out.buf) {
            if (out.type.startsWith('video/')) return [{ type: 'video', buffer: out.buf, mimetype: 'video/mp4', caption: cap }]
            if (out.type.startsWith('audio/')) return [{ type: 'audio', buffer: out.buf, mimetype: 'audio/mpeg' }]
            return [{ type: 'image', buffer: out.buf, caption: cap }]
        }

        const { found, meta } = collectMedia(out.json)
        const caption = `${meta.title ? `*${meta.title}*\n` : ''}${cap}`

        if (found.video.length) return [{ type: 'video', url: found.video[0], mimetype: 'video/mp4', caption }]
        if (found.audio.length) {
            return [{ type: 'audio', url: found.audio[0], mimetype: 'audio/mpeg', fileName: `${meta.title || spec.title}.mp3` }]
        }
        if (found.image.length) {
            return found.image.slice(0, 10).map((url, i) => ({ type: 'image', url, caption: i === 0 ? caption : '' }))
        }
        if (found.file.length) {
            const link = found.file[0]
            const name = meta.title && /\.[a-z0-9]{2,5}$/i.test(meta.title) ? meta.title : `${meta.title || spec.title.replace(/\W+/g, '_')}`
            const sizeNote = meta.size ? `\nUkuran: ${meta.size}` : ''
            return [{
                type: 'document', url: link, fileName: name, mimetype: 'application/octet-stream',
                caption: `${caption}${sizeNote}`, fallbackText: `${caption}${sizeNote}\n\n${link}`
            }]
        }

        const text = formatAny(out.json)
        if (!text) throw new Error('Respons API tidak berisi media')
        return null
    }

    async function runApiTool(spec, { rawArgs = '', quotedText = '', hasImage = false, getImage, prefix = '.', onStart } = {}) {
        if (!spec || typeof spec !== 'object') throw new Error('Spec fitur API tidak valid')
        const name = spec.name

        let args = rawArgs
        if (!String(args).trim() && spec.quoted) args = quotedText || ''

        const parsed = parseArgs(spec, args)
        if (parsed.error) {
            const reason = String(args || '').trim() ? parsed.error : ''
            return { usage: wrongCommand(name, spec, prefix, reason) }
        }

        if (spec.image && !hasImage) {
            return { usage: wrongCommand(name, spec, prefix, 'Foto belum dikirim — reply atau kirim foto dulu.') }
        }

        await onStart?.()
        const params = { ...parsed.params }

        if (spec.image) {
            const buffer = await getImage()
            if (!buffer) {
                return { usage: wrongCommand(name, spec, prefix, 'Foto tidak terbaca, coba kirim ulang.'), failed: true }
            }
            const url = await uploadPone(buffer, `upload-${Date.now()}.jpg`)
            for (const key of spec.image) params[key] = url
        }

        const out = await callApi(spec, params)
        const footer = footerText()

        if (spec.kind === 'image') {
            let buf = out.buf
            if (!buf) {
                const link = pickUrl(out.json)
                if (!link) throw new Error('Respons API tidak berisi gambar')
                buf = await downloadResult(link)
            }
            return { items: [{ type: 'image', buffer: buf, caption: `${spec.title}\n${footer}` }] }
        }

        if (spec.kind === 'media') {
            const items = mediaItems(spec, out, footer)
            if (items) return { items }
            return { text: `*${spec.title}*\n\n${toWhatsApp(formatAny(out.json))}` }
        }

        if (out.buf) throw new Error('Respons API berupa file, bukan teks')
        let text = spec.plain
            ? (pickText(out.json) || (out.json ? null : String(out.raw || '').trim()))
            : (out.json ? formatAny(out.json) : String(out.raw || '').trim())
        if (!text || /^<!doctype html|^<html/i.test(text)) throw new Error('Respons API kosong')
        return { text: `*${spec.title}*\n\n${toWhatsApp(text)}` }
    }

    async function sendApiItems(sock, jid, items, quoted) {
        for (let i = 0; i < items.length; i++) {
            const item = items[i]
            const content = { [item.type]: item.buffer || { url: item.url } }
            if (item.mimetype) content.mimetype = item.mimetype
            if (item.caption && item.type !== 'audio') content.caption = item.caption
            if (item.fileName) content.fileName = item.fileName

            try {
                await sock.sendMessage(jid, content, { quoted })
            } catch (e) {
                if (!item.fallbackText) throw e
                console.error('[API-TOOL] kirim dokumen gagal, kirim link:', e?.message || e)
                await sock.sendMessage(jid, { text: item.fallbackText }, { quoted })
            }
            if (i < items.length - 1) await wait(1500)
        }
    }

    async function handleApiTool(spec, m, { sock, text, prefix }) {
        const image = pickImage(m)
        try {
            const result = await runApiTool(spec, {
                rawArgs: text,
                quotedText: m.quoted?.text || '',
                hasImage: !!image,
                getImage: () => image.download(),
                prefix,
                onStart: () => reactTo(sock, m, '⏳')
            })

            if (result.usage) {
                if (result.failed) await reactTo(sock, m, '❌')
                return m.reply(result.usage)
            }

            if (result.items) await sendApiItems(sock, m.chat, result.items, m)
            else await m.reply(result.text)
            await reactTo(sock, m, '✅')
        } catch (e) {
            console.error('[API-TOOL]', spec.name, e?.message || e)
            await reactTo(sock, m, '❌')
            await m.reply('Gagal memproses. API mungkin sedang down atau data tidak valid, coba lagi nanti.')
        }
    }

    return {
        uploadUguu, uploadPone, upscaleImage,
        tempMailCreate, tempMailInbox, tempMailRead,
        identifyAudio, webScreenshot, webRecord,
        fetchAny,
        popcatBlur, runApiTool, sendApiItems, handleApiTool
    }
})()

export const {
    uploadUguu, uploadPone, upscaleImage,
    tempMailCreate, tempMailInbox, tempMailRead,
    identifyAudio, webScreenshot, webRecord,
    fetchAny,
    popcatBlur, runApiTool, sendApiItems, handleApiTool
} = _tools
