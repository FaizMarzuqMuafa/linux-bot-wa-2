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

import { sendImageAsSticker, sendVideoAsSticker } from './sticker-exif.js'
import { sendAlbum, sendFileClassic, sendMedia, sendStickerPack } from './media-sender.js'
import { cardReply } from './user-engagement.js'


const DEFAULT_ERROR_TEMPLATE =
    '☢ Kayaknya command `{prefix}{command}` lagi ada kendala\nSilahkan coba lagi nanti, {pushName}\n\n_Jika masalah berlanjut, silahkan hubungi owner bot_'

export const config = {
    get bot() {
        return {
            name: global.namebot || 'Bot',
            version: global.versi || '1.0.0',
            developer: global.ownername || 'Owner'
        }
    },
    get sticker() {
        return {
            packname: global.stickerPack?.packname || global.namebot || 'Bot',
            author: global.stickerPack?.author || global.ownername || 'Owner'
        }
    },
    get saluran() {
        return {
            id: global.saluran?.id || '',
            name: global.saluran?.name || global.namebot || 'Bot',
            link: global.linkSaluran || ''
        }
    },
    get errorTemplate() {
        return global.errorTemplate || DEFAULT_ERROR_TEMPLATE
    },
    get assets() {
        return global.botAssets || {}
    },
    messages: {
        get wait() { return global.mess?.wait || 'Tunggu sebentar...' },
        error: 'Terjadi kesalahan'
    }
}

global.apiKeys = Object.assign({ lolhuman: '', zelapi: '', theresav: '', aqua: '' }, global.apiKeys || {})
const __apiKey = k => (global.apiKeys && global.apiKeys[k]) || ''
for (const name of ['APIkey', 'zeroApi']) {
    if (!Object.getOwnPropertyDescriptor(config, name)) {
        Object.defineProperty(config, name, {
            configurable: true,
            get: () => new Proxy({}, { get: (_t, k) => (typeof k === 'string' ? __apiKey(k) : undefined), has: () => true })
        })
    }
}
if (!Object.getOwnPropertyDescriptor(config, 'aquaApi')) {
    Object.defineProperty(config, 'aquaApi', { configurable: true, get: () => ({ freeRestApiKey: __apiKey('aqua') }) })
}

export function te(prefix, command, pushName) {
    return String(config.errorTemplate)
        .replace(/\{prefix\}/g, prefix || '.')
        .replace(/\{command\}/g, command || '?')
        .replace(/\{pushName\}/g, pushName || 'User')
}

export function saluranCtx() {
    return {}
}

const users = new Map()

const keyOf = (jid) => String(jid || '').replace(/@.+/g, '').replace(/:\d+$/, '')

const database = {
    getUser(jid) {
        const key = keyOf(jid)
        if (!key) return null
        if (!users.has(key)) users.set(key, {})
        return users.get(key)
    },
    save() {}
}

export function getDatabase() {
    return database
}

if (!global.APIs) global.APIs = { faa: 'https://api-faa.my.id', deline: 'https://api.deline.web.id' }
if (!global.wait) global.wait = global.mess?.wait || '･ﾟ✦ Tunggu sebentar ya, lagi aku urus dulu...'
if (!global.fstatus) {
    global.fstatus = {
        key: { fromMe: false, participant: '0@s.whatsapp.net', remoteJid: 'status@broadcast' },
        message: { conversation: global.namebot || 'Bot' }
    }
}

function parseButtonParams(json) {
    try { return JSON.parse(json) } catch { return {} }
}

async function sendButtonCompat(sock, jid, source, text, quoted, options = {}) {
    const buttons = options.buttons || []

    if (buttons.length) {
        try {
            const isVideo = options.type === 'video'
            return await sock.sendButtons(jid, {
                text,
                footer: options.footer,
                title: options.title,
                ...(source ? (isVideo ? { video: source } : { image: source }) : {}),
                buttons
            }, { quoted })
        } catch (e) {
            console.log(`[ BUTTON ] tombol native gagal (${e.message}), fallback ke teks`)
        }
    }

    const choices = []
    const links = []

    for (const button of buttons) {
        const params = parseButtonParams(button.buttonParamsJson)

        if (button.name === 'single_select') {
            for (const section of params.sections || []) {
                for (const row of section.rows || []) {
                    choices.push(`-▢ ${String(row.id || row.title).trim()}${row.description ? ` _(${row.description})_` : ''}`)
                }
            }
        } else if (button.name === 'quick_reply') {
            choices.push(`-▢ ${String(params.id || params.display_text).trim()}`)
        } else if (button.name === 'cta_url') {
            links.push(`${params.display_text}: ${params.url}`)
        } else if (button.name === 'cta_copy') {
            links.push(`${params.display_text}: ${params.copy_code}`)
        } else if (button.name === 'cta_call') {
            links.push(`${params.display_text}: ${params.phone_number}`)
        }
    }

    const caption = [
        text,
        choices.length ? choices.join('\n') : '',
        links.join('\n'),
        options.footer || ''
    ].filter(Boolean).join('\n\n') || ' '

    if (source) return sendMedia(sock, jid, source, caption, quoted, { type: options.type || 'image' })
    return sock.sendMessage(jid, { text: caption }, { quoted })
}

const sockProxies = new WeakMap()

export function compatSock(sock) {
    if (!sock) return sock
    if (sockProxies.has(sock)) return sockProxies.get(sock)

    const overrides = {
        sendMedia: (jid, source, caption, quoted, options) => sendMedia(sock, jid, source, caption, quoted, options),
        sendImageAsSticker: (jid, input, quoted, options) => sendImageAsSticker(sock, jid, input, quoted, options),
        sendVideoAsSticker: (jid, input, quoted, options) => sendVideoAsSticker(sock, jid, input, quoted, options),
        sendStickerPack: (jid, stickers, quoted, options) => sendStickerPack(sock, jid, stickers, quoted, options),
        sendAlbum: (jid, items, options) => sendAlbum(sock, jid, items, options),
        sendButton: (jid, source, text, quoted, options) => sendButtonCompat(sock, jid, source, text, quoted, options),
        sendFile: (jid, input, filename, caption, quoted, ptt, options) => sendFileClassic(sock, jid, input, filename, caption, quoted, ptt, options),
        sendText: (jid, text, quoted, options = {}) => sock.sendMessage(jid, { text, ...options }, { quoted }),
        reply: (jid, text, quoted, options = {}) => cardReply(sock, jid, text, quoted, options)
    }

    const proxy = new Proxy(sock, {
        get(target, prop) {
            if (Object.prototype.hasOwnProperty.call(overrides, prop)) return overrides[prop]
            const value = Reflect.get(target, prop)
            return typeof value === 'function' ? value.bind(target) : value
        }
    })

    sockProxies.set(sock, proxy)
    return proxy
}

function enhanceQuoted(quoted) {
    if (!quoted) return quoted
    const mtype = quoted.mtype
    const extra = {
        type: mtype,
        body: quoted.text,
        message: { [mtype]: quoted },
        isImage: mtype === 'imageMessage',
        isVideo: mtype === 'videoMessage',
        isSticker: mtype === 'stickerMessage',
        isAudio: mtype === 'audioMessage'
    }
    return new Proxy(quoted, {
        get(target, prop) {
            if (Object.prototype.hasOwnProperty.call(extra, prop) && target[prop] === undefined) return extra[prop]
            return Reflect.get(target, prop)
        }
    })
}

export function enhanceMessage(m, sock, ctx, { passive = false } = {}) {
    const text = passive ? (ctx.body || m.body || '') : (ctx.text || '')
    const args = text ? text.split(/\s+/).filter(Boolean) : []

    const extra = {
        text,
        args,
        prefix: ctx.prefix || '',
        command: ctx.command || '',
        isCommand: !passive && !!ctx.command,
        isOwner: !!ctx.isOwner,
        isAdmin: !!ctx.isAdmin,
        isPremium: !!ctx.isPremium,
        type: m.mtype,
        mimetype: m.msg?.mimetype,
        isImage: m.mtype === 'imageMessage',
        isVideo: m.mtype === 'videoMessage',
        isSticker: m.mtype === 'stickerMessage',
        isAudio: m.mtype === 'audioMessage',
        quoted: enhanceQuoted(m.quoted),
        react: (emoji) => sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } }).catch(() => null)
    }

    return new Proxy(m, {
        get(target, prop) {
            if (Object.prototype.hasOwnProperty.call(extra, prop)) return extra[prop]
            const value = Reflect.get(target, prop)
            return typeof value === 'function' ? value.bind(target) : value
        }
    })
}

const cooldowns = new Map()

function checkCooldown(seconds, sender, command, isOwner) {
    if (!seconds || isOwner) return 0
    const key = `${sender}:${command}`
    const now = Date.now()
    const until = cooldowns.get(key) || 0
    if (until > now) return Math.ceil((until - now) / 1000)
    cooldowns.set(key, now + seconds * 1000)
    if (cooldowns.size > 5000) {
        for (const [k, v] of cooldowns) if (v <= now) cooldowns.delete(k)
    }
    return 0
}

export function wrapPlugin(pluginConfig, handler, extra = {}) {
    const names = [...[].concat(pluginConfig.name || []), ...[].concat(pluginConfig.alias || [])]
        .map(n => String(n).toLowerCase())

    const plugin = async (m, ctx) => {
        const passive = !ctx.command
        const sock = compatSock(ctx.sock)

        if (passive) {
            if (!extra.answerHandler) return false
            return extra.answerHandler(enhanceMessage(m, sock, ctx, { passive: true }), sock)
        }

        const wait = checkCooldown(pluginConfig.cooldown, ctx.sender, ctx.command, ctx.isOwner)
        if (wait) return ctx.reply(`Tunggu ${wait} detik lagi sebelum memakai *${ctx.prefix}${ctx.command}* lagi.`)

        return handler(enhanceMessage(m, sock, ctx), { ...ctx, sock, config })
    }

    plugin.command = pluginConfig.isEnabled === false ? [] : names
    plugin.disabled = pluginConfig.isEnabled === false
    if (pluginConfig.as) plugin.as = String(pluginConfig.as).toLowerCase()
    plugin.tags = [pluginConfig.category || 'misc']
    plugin.help = [pluginConfig.usage || names[0]]
    plugin.description = pluginConfig.description
    plugin.example = pluginConfig.example
    plugin.owner = !!pluginConfig.isOwner
    plugin.premium = !!pluginConfig.isPremium
    plugin.group = !!pluginConfig.isGroup
    plugin.private = !!pluginConfig.isPrivate
    plugin.admin = !!pluginConfig.isAdmin

    if (extra.answerHandler) plugin.customPrefix = extra.answerRegex || /^(\d{1,3}|batal|cancel)$/i

    return plugin
}

function normalizeCommand(command) {
    if (!(command instanceof RegExp)) return command
    const simple = command.source.match(/^\^\(?([a-z0-9_]+(?:\|[a-z0-9_]+)*)\)?\$$/i)
    if (!simple) return command
    return simple[1].split('|').map(c => c.toLowerCase())
}

function normalizeTags(tags) {
    const list = [].concat(tags || ['misc'])
    return list.map(t => (String(t).toLowerCase() === 'downloader' ? 'download' : t))
}

export function wrapClassic(handler) {
    const plugin = async (m, ctx) => {
        if (!ctx.command) return false

        const sock = compatSock(ctx.sock)
        const mp = enhanceMessage(m, sock, ctx)

        return handler(mp, {
            ...ctx,
            sock,
            conn: sock,
            usedPrefix: ctx.prefix,
            args: mp.args,
            quoted: mp.quoted || mp,
            q: ctx.text
        })
    }

    plugin.command = normalizeCommand(handler.command)
    plugin.tags = normalizeTags(handler.tags)
    plugin.help = handler.help
    plugin.owner = !!(handler.owner || handler.rowner)
    plugin.premium = !!handler.premium
    plugin.group = !!handler.group
    plugin.private = !!handler.private
    plugin.admin = !!handler.admin

    return plugin
}
