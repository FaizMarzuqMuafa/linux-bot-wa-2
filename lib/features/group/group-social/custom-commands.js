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

import path from 'path'
import { matchPlugin, matchSub } from '../../../core/plugin-engine.js'
import fs from 'fs'
import { groupData, peekGroup, save } from './group-data-jpm.js'


export const MEDIA_DIR = path.resolve('database/media/listgc')
export const MAX_ENTRIES = 50
export const MAX_TEXT = 3000
export const MAX_IMAGE = 5 * 1024 * 1024
export const NAME_RE = /^[a-z0-9_-]{1,30}$/

const SELF = new Set(['listgc', 'addlistgc', 'dellistgc'])

const MIME_EXT = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }
export const extOfMime = (mime) => MIME_EXT[String(mime || '').toLowerCase()] || 'jpg'

export function normName(raw) {
    return String(raw || '').trim().toLowerCase().replace(/^[^a-z0-9_-]+/, '')
}

export function isBuiltinCommand(name) {
    if (SELF.has(name)) return true
    return Object.values(global.plugins || {}).some(p => matchPlugin(p, name) || matchSub(p, name))
}

export const getList = (jid) => peekGroup(jid)?.listgc || {}

const fileOf = (entry) => (entry?.image ? path.resolve(entry.image) : null)

function removeImage(entry) {
    const f = fileOf(entry)
    if (!f) return
    if (!f.startsWith(MEDIA_DIR + path.sep)) return
    try { fs.unlinkSync(f) } catch {}
}

export function setEntry(jid, name, { text = '', image = null, by = '' }) {
    const store = (groupData(jid).listgc ||= {})
    const old = store[name]
    const created = !old
    if (old) removeImage(old)
    store[name] = { text, image, by, at: Date.now() }
    save()
    return { created }
}

export function delEntry(jid, name) {
    const store = peekGroup(jid)?.listgc
    if (!store || !store[name]) return false
    removeImage(store[name])
    delete store[name]
    save()
    return true
}

export function writeImage(jid, name, buffer, mime) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true })
    const safeJid = String(jid).replace(/[^a-z0-9]/gi, '_')
    const file = path.join(MEDIA_DIR, `${safeJid}-${name}-${Date.now()}.${extOfMime(mime)}`)
    fs.writeFileSync(file, buffer)
    return path.relative(process.cwd(), file)
}

export async function sendEntry(sock, m, entry) {
    const text = entry.text || ''
    const file = fileOf(entry)
    if (file && fs.existsSync(file)) {
        const image = fs.readFileSync(file)
        try {
            return await sock.sendMessage(m.chat, { image, caption: text }, { quoted: m })
        } catch {
            await sock.sendMessage(m.chat, { image }, { quoted: m }).catch(() => null)
            if (text) return m.reply(text)
            return
        }
    }
    return m.reply(text || '(kosong)')
}

export async function runCustom(sock, m, ctx) {
    if (!m.isGroup || !ctx?.command) return false
    const entry = getList(ctx.jid || m.chat)[ctx.command]
    if (!entry) return false
    await sendEntry(sock, m, entry)
    return true
}
