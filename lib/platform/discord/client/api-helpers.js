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

import fs from 'fs'
import path from 'path'


export const API_VERSION = 10
export const MAX_CONTENT = 2000
const SAFE_CONTENT = 1900
export const DEFAULT_UPLOAD_MB = 25
export const SNOWFLAKE = /^\d{15,25}$/

const PERM_ADMINISTRATOR = 1n << 3n
const PERM_MANAGE_GUILD = 1n << 5n
export const PERM_SEND_MESSAGES = 1n << 11n
export const ADMIN_MASK = PERM_ADMINISTRATOR | PERM_MANAGE_GUILD

export const INTENT = {
    GUILDS: 1 << 0,
    GUILD_VOICE_STATES: 1 << 7,
    GUILD_MESSAGES: 1 << 9,
    DIRECT_MESSAGES: 1 << 12,
    MESSAGE_CONTENT: 1 << 15
}

export const cfg = () => global.discord || {}
const apiBase = () => String(cfg().apiUrl || `https://discord.com/api/v${API_VERSION}`).replace(/\/+$/, '')
export const sleep = (ms) => new Promise(r => setTimeout(r, ms))
export const capMap = (map, max) => { while (map.size > max) map.delete(map.keys().next().value) }

export const userJid = (id) => `${id}@discord`
export const channelJid = (id) => `${id}@g.us`
export const idOf = (jid) => String(jid || '').split('@')[0].split(':')[0]
export const isDiscordJid = (jid) => /@discord$/.test(jid || '')

export class DiscordError extends Error {
    constructor(message, { status, code, retryAfter, method, route } = {}) {
        super(message)
        this.name = 'DiscordError'
        this.status = status
        this.code = code
        this.retryAfter = retryAfter
        this.method = method
        this.route = route
    }
}

const redact = (s, token) => token ? String(s).split(token).join('***') : String(s)

async function request(token, method, route, { json, files, query, timeout = 60_000, signal } = {}) {
    let url = `${apiBase()}${route}`
    if (query) {
        const qs = new URLSearchParams()
        for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null) qs.set(k, String(v))
        const s = qs.toString()
        if (s) url += `?${s}`
    }

    const headers = {
        authorization: `Bot ${token}`,
        'user-agent': 'DiscordBot (https://github.com/yannrzy/kaguya-md, 1.0.0)'
    }
    const init = { method, headers }

    if (files?.length) {
        const form = new FormData()
        const body = { ...(json || {}) }
        body.attachments = files.map((f, i) => ({ id: i, filename: f.filename }))
        form.append('payload_json', JSON.stringify(body))
        files.forEach((f, i) => {
            form.append(`files[${i}]`, new Blob([f.buffer], { type: f.mimetype || 'application/octet-stream' }), f.filename)
        })
        init.body = form
        timeout = Math.max(timeout, 120_000)
    } else if (json !== undefined) {
        headers['content-type'] = 'application/json'
        init.body = JSON.stringify(json)
    }

    const timer = AbortSignal.timeout(timeout)
    init.signal = signal ? AbortSignal.any([signal, timer]) : timer

    let res
    try {
        res = await fetch(url, init)
    } catch (e) {
        if (e?.name === 'AbortError' && signal?.aborted) throw e
        throw new DiscordError(`${method} ${route}: ${redact(e?.cause?.message || e?.message || e, token)}`, { method, route })
    }

    if (res.status === 204) return null
    const text = await res.text().catch(() => '')
    let data = null
    try { data = text ? JSON.parse(text) : null } catch { data = null }

    if (!res.ok) {
        const retryAfter = Number(data?.retry_after ?? res.headers.get('retry-after') ?? 0) || undefined
        const detail = data?.errors ? ` ${JSON.stringify(data.errors).slice(0, 300)}` : ''
        throw new DiscordError(`${data?.message || `HTTP ${res.status}`}${detail}`, {
            status: res.status, code: data?.code, retryAfter, method, route
        })
    }
    return data
}

export async function call(token, method, route, opts) {
    try {
        return await request(token, method, route, opts)
    } catch (e) {
        if (e.status === 429 && e.retryAfter && e.retryAfter <= 30) {
            await sleep(Math.ceil(e.retryAfter * 1000) + 100)
            return request(token, method, route, opts)
        }
        if (method === 'GET' && (e.status >= 500 || (!e.status && e.name === 'DiscordError'))) {
            await sleep(800)
            return request(token, method, route, opts)
        }
        throw e
    }
}

export function waToDiscord(input = '', mentionMap = {}) {
    let text = String(input)
    const slots = []
    const hold = (s) => { slots.push(s); return `\u0000${slots.length - 1}\u0000` }

    text = text.replace(/```([\s\S]*?)```/g, (_, c) => hold('```\n' + c.replace(/^\n/, '').replace(/\n$/, '') + '\n```'))
    text = text.replace(/`([^`\n]+)`/g, (_, c) => hold('`' + c + '`'))
    text = text.replace(/https?:\/\/[^\s<>]+/g, (u) => hold(u))
    for (const id of Object.keys(mentionMap)) {
        text = text.split(`@${id}`).join(hold(`<@${id}>`))
    }

    text = text.replace(/(^|[^\w*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\w*])/g, '$1**$2**')
    text = text.replace(/(^|[^\w~])~(?!\s)([^~\n]+?)(?<!\s)~(?![\w~])/g, '$1~~$2~~')

    return text.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[i])
}

export function splitForDiscord(text, max = SAFE_CONTENT) {
    const s = String(text)
    if (s.length <= max) return [s]
    const parts = []
    let rest = s
    let reopen = false
    while (rest.length > max) {
        const room = max - 8
        let cut = rest.lastIndexOf('\n', room)
        if (cut < room * 0.5) cut = rest.lastIndexOf(' ', room)
        if (cut < room * 0.5) cut = room
        let chunk = rest.slice(0, cut)
        rest = rest.slice(cut).replace(/^\n/, '')
        if (reopen) chunk = '```\n' + chunk
        const fences = (chunk.match(/```/g) || []).length
        reopen = fences % 2 === 1
        if (reopen) chunk += '\n```'
        parts.push(chunk)
    }
    if (rest) parts.push(reopen ? '```\n' + rest : rest)
    return parts
}

function parseJson(s) { try { return JSON.parse(s) } catch { return {} } }

export function buttonsToText(buttons = []) {
    const lines = []
    for (const b of buttons || []) {
        if (!b) continue
        if (b.name && b.buttonParamsJson) {
            const p = typeof b.buttonParamsJson === 'string' ? parseJson(b.buttonParamsJson) : b.buttonParamsJson
            if (b.name === 'single_select') {
                for (const sec of p.sections || []) for (const row of sec.rows || []) {
                    lines.push(`▢ ${String(row.id || row.title).trim()}${row.description ? ` (${row.description})` : ''}`)
                }
            } else if (b.name === 'quick_reply') lines.push(`▢ ${String(p.id || p.display_text).trim()}`)
            else if (b.name === 'cta_url') lines.push(`${p.display_text}: ${p.url}`)
            else if (b.name === 'cta_copy') lines.push(`${p.display_text}: ${p.copy_code}`)
            else if (b.name === 'cta_call') lines.push(`${p.display_text}: ${p.phone_number}`)
            continue
        }
        const label = b.buttonText?.displayText || b.displayText || b.text || b.title || b.buttonId || b.id
        if (b.url) lines.push(`${label}: ${b.url}`)
        else if (label) lines.push(`▢ ${label}`)
    }
    return lines.join('\n')
}

const cbStore = new Map()

const clip = (t, n) => {
    const s = String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, n)
    return s
}
let cbSeq = 0
const cbData = (id) => {
    const s = String(id ?? '')
    if (!s) return null
    if (s.length <= 100 && !s.startsWith('~')) return s
    const key = `~${(++cbSeq).toString(36)}`
    cbStore.set(key, s)
    while (cbStore.size > 3000) cbStore.delete(cbStore.keys().next().value)
    return key
}

export function buttonsToComponents(buttons = []) {
    const btns = []
    const selects = []
    const leftover = []
    const usedIds = new Set()

    const unique = (set, id) => {
        const raw = String(id ?? '')
        if (!raw) return null
        let key = cbData(raw)
        if (set.has(key)) { key = `~${(++cbSeq).toString(36)}`; cbStore.set(key, raw) }
        set.add(key)
        return key
    }
    const uid = (id, label) => unique(usedIds, id ?? label)

    const quick = (label, id) => {
        const text = clip(label, 80)
        const key = uid(id, label)
        if (!text || !key) return
        btns.push({ type: 2, style: 1, label: text, custom_id: key })
    }
    const link = (label, url) => {
        if (!/^(https?|discord):\/\//i.test(String(url || ''))) return leftover.push({ text: label, url })
        btns.push({ type: 2, style: 5, label: clip(label, 80) || 'Buka', url: String(url).slice(0, 512) })
    }
    const rows = (list) => {
        const options = []
        const usedValues = new Set()
        for (const r of list) {
            const title = clip(r.title ?? r.text ?? r.id ?? r.rowId, 100)
            if (!title) continue
            const value = unique(usedValues, r.id ?? r.rowId ?? title)
            if (!value) continue
            const desc = clip(r.description ?? r.desc, 100)
            options.push({ label: title, value, ...(desc ? { description: desc } : {}) })
        }
        for (let i = 0; i < options.length; i += 25) selects.push(options.slice(i, i + 25))
    }

    for (const b of buttons || []) {
        if (!b || typeof b !== 'object') continue

        if (b.name && b.buttonParamsJson) {
            const p = typeof b.buttonParamsJson === 'string' ? parseJson(b.buttonParamsJson) : b.buttonParamsJson
            if (b.name === 'single_select') rows((p.sections || []).flatMap(s => s.rows || []))
            else if (b.name === 'quick_reply') quick(p.display_text, p.id)
            else if (b.name === 'cta_url') link(p.display_text, p.url)
            else leftover.push(b)
            continue
        }

        const type = String(b.type || '').toLowerCase().replace(/^cta_/, '')
        const label = b.text ?? b.display_text ?? b.title ?? b.buttonText?.displayText ?? b.displayText

        if (type === 'list' || type === 'select' || type === 'single_select') {
            rows((b.sections || [{ rows: b.rows || [] }]).flatMap(s => s.rows || []))
        } else if (type === 'url' || (!type && b.url)) {
            link(label, b.url)
        } else if (type === 'copy' || type === 'call') {
            leftover.push(b)
        } else if (type === 'reply' || type === 'quick_reply' || b.id || b.buttonId) {
            quick(label, b.id ?? b.buttonId)
        } else if (b.quickReplyButton) {
            quick(b.quickReplyButton.displayText, b.quickReplyButton.id)
        } else if (b.urlButton) {
            link(b.urlButton.displayText, b.urlButton.url)
        }
    }

    const components = []
    selects.forEach((options, i) => {
        if (components.length >= 5) return leftover.push(...options.map(o => ({ id: o.label })))
        components.push({
            type: 1,
            components: [{ type: 3, custom_id: `sel${i}`, placeholder: 'Pilih salah satu...', min_values: 1, max_values: 1, options }]
        })
    })

    for (let i = 0; i < btns.length; i += 5) {
        const chunk = btns.slice(i, i + 5)
        if (components.length >= 5) {
            leftover.push(...chunk.map(c => c.url ? { text: c.label, url: c.url } : { id: c.label }))
            continue
        }
        components.push({ type: 1, components: chunk })
    }
    return { components, leftover }
}

export function markupToComponents(markup) {
    const kb = markup?.inline_keyboard
    if (!Array.isArray(kb)) return { components: [], leftover: [] }
    const components = []
    const leftover = []
    const used = new Set()

    for (const row of kb) {
        const items = []
        for (const b of row || []) {
            if (!b?.text) continue
            const label = clip(b.text, 80)
            if (!label) continue
            if (b.url) {
                if (/^(https?|discord):\/\//i.test(b.url)) items.push({ type: 2, style: 5, label, url: String(b.url).slice(0, 512) })
                else leftover.push({ text: b.text, url: b.url })
            } else if (b.callback_data != null) {
                let key = cbData(b.callback_data)
                if (used.has(key)) { key = `~${(++cbSeq).toString(36)}`; cbStore.set(key, String(b.callback_data)) }
                used.add(key)
                items.push({ type: 2, style: 1, label, custom_id: key })
            } else if (b.copy_text?.text) {
                leftover.push({ text: b.text, code: b.copy_text.text })
            }
        }
        for (let i = 0; i < items.length; i += 5) {
            const chunk = items.slice(i, i + 5)
            if (components.length >= 5) {
                leftover.push(...chunk.map(c => c.url ? { text: c.label, url: c.url } : { id: c.label }))
            } else components.push({ type: 1, components: chunk })
        }
    }
    return { components, leftover }
}
export const resolveCallback = (data) => cbStore.get(data) ?? data

const EXT = {
    'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
    'video/mp4': 'mp4', 'video/webm': 'webm', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a',
    'audio/ogg': 'ogg', 'audio/ogg; codecs=opus': 'ogg', 'application/pdf': 'pdf'
}
export const extOf = (mime) => EXT[String(mime || '').toLowerCase()] || 'bin'
export const safeName = (n) => String(n || 'file').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 100) || 'file'

export async function resolveSource(src, fallbackName) {
    if (Buffer.isBuffer(src)) return { kind: 'buffer', buffer: src, filename: fallbackName }
    if (src instanceof Uint8Array) return { kind: 'buffer', buffer: Buffer.from(src), filename: fallbackName }
    const ref = typeof src === 'string' ? src : src?.url
    if (typeof ref === 'string') {
        if (/^https?:\/\//i.test(ref)) return { kind: 'url', url: ref, filename: fallbackName }
        if (/^data:/i.test(ref)) return { kind: 'buffer', buffer: Buffer.from(ref.slice(ref.indexOf(',') + 1), 'base64'), filename: fallbackName }
        if (fs.existsSync(ref)) return { kind: 'buffer', buffer: fs.readFileSync(ref), filename: path.basename(ref) }
    }
    throw new Error('Sumber media tidak valid untuk Discord')
}

export async function downloadUrl(url, limit) {
    const res = await fetch(url, { signal: AbortSignal.timeout(60_000) })
    if (!res.ok) throw new Error(`Gagal mengunduh media (${res.status})`)
    const len = Number(res.headers.get('content-length') || 0)
    if (len && len > limit) { const e = new Error('too-large'); e.tooLarge = true; throw e }
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length > limit) { const e = new Error('too-large'); e.tooLarge = true; throw e }
    return buf
}
