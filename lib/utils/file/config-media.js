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

import { fileTypeFromBuffer } from 'file-type'
import FormData from 'form-data'
import axios from 'axios'
import fs from 'fs'


export async function uploadFile(buffer) {
    try {
        let { ext, mime } = (await fileTypeFromBuffer(buffer)) || { ext: 'bin', mime: 'application/octet-stream' }
        const form = new FormData()
        form.append('files[]', buffer, { filename: `myfiles.${ext}`, contentType: mime })
        form.append('expiry', '-1')

        const { data } = await axios.post('https://qu.ax/upload.php', form, {
            headers: form.getHeaders(),
            maxBodyLength: Infinity,
            maxContentLength: Infinity
        })
        return data.files[0].url
    } catch (error) {
        console.log(error)
    }
}

const CONFIG_PATH = './config.js'
const IDENT = /^[A-Za-z_$][\w$]*$/

const read = () => fs.readFileSync(CONFIG_PATH, 'utf-8')
const write = (content) => fs.writeFileSync(CONFIG_PATH, content, 'utf-8')
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const isPrimitive = (v) => v === null || typeof v !== 'object'

function formatJs(value, indent = '') {
    const next = indent + '    '

    if (Array.isArray(value)) {
        if (!value.length) return '[]'
        if (value.every(isPrimitive)) return `[${value.map(v => JSON.stringify(v)).join(', ')}]`
        return `[\n${value.map(v => next + formatJs(v, next)).join(',\n')}\n${indent}]`
    }

    if (value && typeof value === 'object') {
        const entries = Object.entries(value)
        if (!entries.length) return '{}'
        const body = entries.map(([k, v]) => `${next}${IDENT.test(k) ? k : JSON.stringify(k)}: ${formatJs(v, next)}`)
        return `{\n${body.join(',\n')}\n${indent}}`
    }

    return JSON.stringify(value)
}

function findBlock(content, key) {
    const head = new RegExp(`global\\.${escapeRegex(key)}\\s*=\\s*`).exec(content)
    if (!head) return null

    const start = head.index + head[0].length
    const open = content[start]
    if (open !== '[' && open !== '{') return null

    let depth = 0
    let quote = null

    for (let i = start; i < content.length; i++) {
        const c = content[i]
        const n = content[i + 1]

        if (quote) {
            if (c === '\\') i++
            else if (c === quote) quote = null
            continue
        }

        if (c === '"' || c === "'" || c === '`') {
            quote = c
            continue
        }

        if (c === '/' && n === '/') {
            i = content.indexOf('\n', i)
            if (i === -1) return null
            continue
        }

        if (c === '/' && n === '*') {
            const end = content.indexOf('*/', i + 2)
            if (end === -1) return null
            i = end + 1
            continue
        }

        if (c === '[' || c === '{') depth++
        else if (c === ']' || c === '}') {
            depth--
            if (depth === 0) return { start, end: i + 1 }
        }
    }

    return null
}

function setValue(content, { key, value }) {
    if (!isPrimitive(value)) return setBlock(content, { key, value })

    const regex = new RegExp(`(global\\.${escapeRegex(key)}\\s*=\\s*)(?:"(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|[^\\s;/]+)`)
    if (regex.test(content)) return content.replace(regex, (_, head) => head + JSON.stringify(value))

    return `${content.trimEnd()}\nglobal.${key} = ${JSON.stringify(value)}\n`
}

function setBlock(content, { key, value }) {
    const block = findBlock(content, key)
    if (!block) return null
    return content.slice(0, block.start) + formatJs(value) + content.slice(block.end)
}

function setNested(content, { path, value }) {
    const segments = path.split('.')
    const root = findBlock(content, segments[0])
    if (!root || segments.length < 2) return null

    const field = segments[segments.length - 1]
    const regex = new RegExp(`((?:^|[\\s,{])${escapeRegex(field)}:\\s*)"(?:[^"\\\\]|\\\\.)*"`)
    const section = content.slice(root.start, root.end)
    if (!regex.test(section)) return null

    const updated = section.replace(regex, (_, head) => head + JSON.stringify(value))
    return content.slice(0, root.start) + updated + content.slice(root.end)
}

function setFeature(content, { key, value, block = 'features' }) {
    const root = findBlock(content, block)
    if (!root) return null

    const regex = new RegExp(`((?:^|[\\s,{])${escapeRegex(key)}:\\s*)(?:"(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|[^\\s,/}]+)`)
    const section = content.slice(root.start, root.end)
    if (!regex.test(section)) return null

    const updated = section.replace(regex, (_, head) => head + JSON.stringify(value))
    return content.slice(0, root.start) + updated + content.slice(root.end)
}

const TRANSFORMS = { value: setValue, block: setBlock, nested: setNested, feature: setFeature, field: setFeature }

export function applyConfigChanges(changes) {
    let content = read()
    const failed = []

    for (const change of changes) {
        const next = TRANSFORMS[change.op]?.(content, change) ?? null
        if (next === null) failed.push(change)
        else content = next
    }

    if (failed.length < changes.length) write(content)
    return { ok: failed.length === 0, failed }
}

export const updateConfigValue = (key, value) => applyConfigChanges([{ op: 'value', key, value }]).ok
export const updateConfigBlock = (key, value) => applyConfigChanges([{ op: 'block', key, value }]).ok
export const updateConfigFeature = (key, value) => applyConfigChanges([{ op: 'feature', key, value }]).ok
// Ubah satu nilai sederhana di dalam blok global.<block> (contoh: updateConfigField('sewa', 'on', true))
export const updateConfigField = (block, key, value) => applyConfigChanges([{ op: 'field', block, key, value }]).ok

export function pickMedia(m) {
    const q = m.quoted
    if (q?.isMedia && q.download) return { mtype: q.mtype, mime: q.mimetype || '', download: q.download, node: q }
    if (m.isMedia && m.download) return { mtype: m.mtype, mime: m.msg?.mimetype || '', download: m.download, node: m.msg }
    return null
}

export function pickImage(m) {
    if (m.mtype === 'imageMessage' && m.download) return { mtype: m.mtype, mime: m.msg?.mimetype || 'image/jpeg', download: m.download, node: m.msg }
    if (m.quoted?.mtype === 'imageMessage' && m.quoted.download) return { mtype: m.quoted.mtype, mime: m.quoted.mimetype || 'image/jpeg', download: m.quoted.download, node: m.quoted }
    return null
}

export async function reactTo(sock, m, emoji) {
    try {
        await sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } })
    } catch (e) {}
}
