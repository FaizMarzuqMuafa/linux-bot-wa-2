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

import { createRequire } from 'module'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import chalk from 'chalk'
import fs from 'fs'
import chokidar from 'chokidar'
import { AsyncLocalStorage } from 'async_hooks'
import ffmpeg from 'fluent-ffmpeg'
import { isRegisterFree, isRegisteredUser } from './media-tools-user.js'


export const _require = createRequire(import.meta.url)
export let ffmpegBin = 'ffmpeg'
try { ffmpegBin = _require('@ffmpeg-installer/ffmpeg').path || 'ffmpeg' } catch {}
export let createCanvas, loadImage
try {
    ({ createCanvas, loadImage } = _require('@napi-rs/canvas'))
} catch {
    createCanvas = loadImage = () => { throw new Error('@napi-rs/canvas tidak tersedia di perangkat ini') }
}

export const __dirname = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pluginFolder = path.join(__dirname, '../../plugins')
// Command khusus platform (tidak ada di folder plugins/): lib/platform/<platform>/commands
const platformFolders = { discord: path.join(__dirname, '../platform/discord/commands') }

global.plugins = {}

const green = (t) => chalk.hex('#38B6FF')(t)
const red = (t) => chalk.red(t)
const blue = (t) => chalk.hex('#B3E0FF')(t)

async function scanDir(dir) {
    let entries = await fs.promises.readdir(dir, { withFileTypes: true })
    let files = await Promise.all(entries.map(entry => {
        let full = path.resolve(dir, entry.name)
        return entry.isDirectory() ? scanDir(full) : full
    }))
    return files.flat()
}

function keyFor(filename) {
    for (const [name, dir] of Object.entries(platformFolders)) {
        if (filename.startsWith(dir)) return `/${name}${filename.slice(dir.length)}`.replace(/\\/g, '/')
    }
    return filename.replace(pluginFolder, '').replace(/\\/g, '/')
}

async function loadPlugin(filename) {
    try {
        const module = await import(`${pathToFileURL(filename).href}?update=${Date.now()}`)
        return module.default || module
    } catch (e) {
        console.error(red(`[ ERROR ] Gagal memuat plugin ${path.basename(filename)}:`), e)
        return null
    }
}

export async function initPlugins() {
    try {
        let files = (await scanDir(pluginFolder)).filter(f => f.endsWith('.js')).sort()
        for (const dir of Object.values(platformFolders)) {
            if (fs.existsSync(dir)) files.push(...(await scanDir(dir)).filter(f => f.endsWith('.js')).sort())
        }
        for (let file of files) {
            global.plugins[keyFor(file)] = await loadPlugin(file)
        }
        console.log(green(`[ SUCCESS ] Memuat ${countCommands().toLocaleString('id-ID')} plugin`))
    } catch (e) {
        console.error(red('[ ERROR ] Gagal inisialisasi folder plugin:'), e)
    }

    chokidar.watch([pluginFolder, ...Object.values(platformFolders).filter(d => fs.existsSync(d))], { persistent: true, ignoreInitial: true, ignored: (f, st) => !!st?.isFile() && !f.endsWith('.js') })
        .on('add', async (filename) => {
            console.log(green(`[ BARU ] ${path.basename(filename)}`))
            global.plugins[keyFor(filename)] = await loadPlugin(filename)
        })
        .on('change', async (filename) => {
            console.log(blue(`[ UPDATE ] ${path.basename(filename)}`))
            global.plugins[keyFor(filename)] = await loadPlugin(filename)
        })
        .on('unlink', (filename) => {
            console.log(red(`[ HAPUS ] ${path.basename(filename)}`))
            delete global.plugins[keyFor(filename)]
        })
}

export function expandPlugins() {
    const out = []
    for (const plugin of new Set(Object.values(global.plugins))) {
        if (!plugin) continue
        if (Array.isArray(plugin.commandGroups)) {
            const folder = folderOf(plugin)
            for (const group of plugin.commandGroups) out.push({ ...group, tags: group.tags || plugin.tags, disabled: plugin.disabled, folder })
        } else {
            out.push(plugin)
        }
    }
    return out
}

const folderCache = new WeakMap()
export function folderOf(plugin) {
    if (!plugin || (typeof plugin !== 'function' && typeof plugin !== 'object')) return ''
    if (plugin.folder) return String(plugin.folder)
    if (folderCache.has(plugin)) return folderCache.get(plugin)
    let folder = ''
    for (const [key, p] of Object.entries(global.plugins || {})) {
        if (p === plugin) { folder = key.split('/').filter(Boolean)[0] || ''; break }
    }
    folderCache.set(plugin, folder)
    return folder
}

const TG_HIDE_DEFAULT = ['rich', 'rpg', 'koboy', 'user', 'fun', 'clan', 'discord']
export function telegramHidden() {
    const cfg = global.telegram?.hideCategories
    return new Set((Array.isArray(cfg) ? cfg : TG_HIDE_DEFAULT).map(v => String(v).toLowerCase()))
}

export function discordHidden() {
    const cfg = global.discord?.hideCategories
    return new Set((Array.isArray(cfg) ? cfg : TG_HIDE_DEFAULT.filter(c => c !== 'discord')).map(v => String(v).toLowerCase()))
}

// Plugin dengan `platform` (mis. 'discord') hanya jalan & tampil di platform itu.
export const isOtherPlatform = (plugin, platform = 'whatsapp') =>
    !!plugin?.platform && String(plugin.platform).toLowerCase() !== String(platform).toLowerCase()

export const platformHidden = (sock) => sock?.platform === 'telegram' ? telegramHidden() : sock?.platform === 'discord' ? discordHidden() : null

// Pendaftaran wajib kecuali dimatikan: global.daftar.wajib = false ATAU global.wajibdaftar = false
const _OFF = new Set(['false', '0', 'off', 'no', 'nonaktif', 'mati'])
const _isOff = (v) => v === false || v === 0 || (typeof v === 'string' && _OFF.has(v.trim().toLowerCase()))
export const wajibDaftarOn = () => !(_isOff(global.daftar) || _isOff(global.daftar?.wajib) || _isOff(global.wajibdaftar))

export function isTelegramHidden(plugin, hidden = telegramHidden()) {
    if (!plugin) return false
    if (wajibDaftarOn() && isRegisterFree(plugin)) return false
    if (hidden.has(folderOf(plugin).toLowerCase())) return true
    const tags = Array.isArray(plugin.tags) ? plugin.tags : plugin.tags ? [plugin.tags] : []
    return tags.some(t => hidden.has(String(t).toLowerCase()))
}

export const menuCmds = h => [...new Set(
    [
        ...(Array.isArray(h.command) ? h.command : [h.command]),
        ...(Array.isArray(h.subs) ? h.subs : [])
    ]
        .map(String)
        .filter(c => c && !c.includes('_'))
)]

// global.modeCategory bisa 'all', satu kategori ('store'), atau banyak (["store", "group", "owner"]).
// Return: array kategori (lowercase) atau null kalau mode 'all'.
export function botModeOn() {
    const raw = global.modeCategory
    const list = (Array.isArray(raw) ? raw : String(raw ?? 'all').split(/[,\s]+/))
        .map(v => String(v).trim().toLowerCase())
        .filter(Boolean)
    if (!list.length || list.includes('all')) return null
    return [...new Set(list)]
}

const BOTMODE_ALWAYS = new Set(['menu', 'help', 'daftar', 'unreg', 'unregister', 'ping'])

export function isBotModeAllowed(plugin, mode = botModeOn()) {
    if (!plugin || !mode) return true
    const modes = (Array.isArray(mode) ? mode : [mode]).map(v => String(v).toLowerCase())
    if (!modes.length) return true
    if (plugin.owner) return true
    if (menuCmds(plugin).some(c => BOTMODE_ALWAYS.has(String(c).toLowerCase()))) return true
    if (modes.includes(folderOf(plugin).toLowerCase())) return true
    const tags = Array.isArray(plugin.tags) ? plugin.tags : plugin.tags ? [plugin.tags] : []
    return tags.some(t => modes.includes(String(t).toLowerCase()))
}

export function countCommands() {
    let command = 0
    for (const h of expandPlugins()) {
        if (!h || !h.command || h.command instanceof RegExp || h.disabled || h.platform) continue
        command += menuCmds(h).length
    }
    return command
}
export function matchPlugin(plugin, command) {
    if (!plugin?.command) return false
    if (Array.isArray(plugin.command)) return plugin.command.includes(command)
    if (plugin.command instanceof RegExp) return plugin.command.test(command)
    return plugin.command === command
}

export function routeSub(plugin, command, text) {
    const subs = Array.isArray(plugin?.command) ? plugin.command.slice(1).map(c => String(c).toLowerCase()) : []
    const t = String(text || '').trim()
    if (subs.length && subs.includes(command)) return { command, text }
    const first = (t.split(/\s+/)[0] || '').toLowerCase()
    if (subs.length && first && subs.includes(first)) return { command: first, text: t.slice(first.length).trim() }
    if (plugin?.as) return { command: String(plugin.as).toLowerCase(), text: t }
    return { command, text }
}

export function oneCommand(plugin, name, opts = {}) {
    const main = String(name).toLowerCase()
    const old = plugin.command instanceof RegExp ? [] : [...new Set([].concat(plugin.command || []).map(c => String(c).toLowerCase()))]
    const subs = opts.subs === false ? [] : old.filter(c => c !== main)
    const merged = Array.isArray(plugin.commandGroups) || opts.menu === true

    const wrapped = async (m, ctx) => {
        if (merged && subs.length && ctx.command === main) {
            const p = ctx.prefix || primaryPrefix() || '.'
            return ctx.reply(`*${p}${main}* punya beberapa fitur, tambahkan nama fiturnya:\n\n${subs.map(s => `• ${p}${main} ${s}`).join('\n')}`)
        }
        return plugin(m, ctx)
    }
    Object.assign(wrapped, plugin)
    wrapped.command = [main, ...subs]
    if (opts.as) wrapped.as = String(opts.as).toLowerCase()
    wrapped.help = [main]
    delete wrapped.commandGroups
    return wrapped
}

const EMPTY_TOKENS = new Set(['""', "''", '“”', '‘’', '``', 'kosong', 'none', 'tanpa', 'empty'])
const MAX_PREFIX_LENGTH = 5

export function getPrefixes() {
    return Array.isArray(global.prefix) ? global.prefix.filter(p => typeof p === 'string') : ['.']
}

export function primaryPrefix() {
    return getPrefixes().find(p => p !== '') ?? ''
}

export function describePrefix(prefix) {
    return prefix === '' ? '(kosong)' : prefix
}

export function normalizePrefixToken(raw) {
    const token = String(raw ?? '').trim()
    if (!token) return null
    if (EMPTY_TOKENS.has(token.toLowerCase())) return ''

    const unquoted = token.replace(/^["'“‘`]+|["'”’`]+$/g, '')
    const value = unquoted || token

    if (/\s/.test(value) || value.length > MAX_PREFIX_LENGTH) return null
    return value
}

export function matchSub(plugin, command) {
    return Array.isArray(plugin?.subs) && plugin.subs.includes(command)
}

function isKnownCommand(name) {
    return Object.values(global.plugins || {}).some(plugin => matchPlugin(plugin, name) || matchSub(plugin, name))
}

function build(body, prefix) {
    const rest = body.slice(prefix.length).trimStart()
    const command = (rest.split(/\s+/)[0] || '').toLowerCase()
    const text = rest.slice(command.length).trim()
    return { isCmd: command !== '', prefix, command, text }
}

export function parseCommand(body) {
    const input = body || ''
    const configured = getPrefixes()
    const candidates = [...new Set(configured)]

    const explicit = candidates
        .filter(p => p !== '')
        .sort((a, b) => b.length - a.length)
        .find(p => input.startsWith(p))

    if (explicit !== undefined) {
        const parsed = build(input, explicit)
        if (parsed.isCmd) return parsed
    }

    if (candidates.includes('')) {
        const first = (input.trim().split(/\s+/)[0] || '').toLowerCase()
        if (first && isKnownCommand(first)) return build(input.trimStart(), '')
    }

    return { isCmd: false, prefix: undefined, command: '', text: input.trim() }
}

export async function sendCard(sock, m, { body, footer, imageFile, imageUrl, buttons = [] }) {
    const links = buttons.filter(b => b.url).map(b => `${b.text}: ${b.url}`)
    const text = [body, footer, links.join('\n')].filter(Boolean).join('\n\n')

    const images = []
    if (imageFile && fs.existsSync(imageFile)) images.push(fs.readFileSync(imageFile))
    if (imageUrl) images.push({ url: imageUrl })

    for (const image of images) {
        try {
            return await sock.sendMessage(m.chat, { image, caption: text }, { quoted: m })
        } catch (e) {
            console.error('[CARD]', e.message)
        }
    }

    return sock.sendMessage(m.chat, { text }, { quoted: m })
}

export async function sendExample(sock, m, { prefix, command, usage }) {
    await sock.sendMessage(m.chat, {
        text: `• *Contoh:* ${prefix}${command} ${usage}`,
        mentions: [m.sender]
    }, { quoted: m })
}

const responseTracker = new AsyncLocalStorage()

function trackResponses(sock) {
    if (sock.__tracked) return
    sock.__tracked = true
    const original = sock.sendMessage.bind(sock)
    sock.sendMessage = (...args) => {
        const store = responseTracker.getStore()
        if (store) store.responded = true
        return original(...args)
    }
}

export async function runPassivePlugins(sock, m, ctx) {
    const text = m.text || ctx.body || ''
    if (!text) return false

    const tgHidden = platformHidden(sock)
    const candidates = [...new Set(Object.values(global.plugins).filter(p =>
        p?.customPrefix instanceof RegExp && !p.disabled && !(tgHidden && isTelegramHidden(p, tgHidden))
    ))]
    const matched = [
        ...candidates.filter(p => p.customPrefix.source.startsWith('^') && p.customPrefix.test(text)),
        ...candidates.filter(p => !p.customPrefix.source.startsWith('^') && p.customPrefix.test(text))
    ]
    if (!matched.length) return false

    trackResponses(sock)

    if (wajibDaftarOn() && !ctx.isOwner && !(await isRegisteredUser(sock, m))) return false

    for (const plugin of matched) {
        if (plugin.owner && !ctx.isOwner) continue
        if (plugin.premium && !ctx.isPremium) continue
        if (plugin.group && !m.isGroup) continue
        if (plugin.private && m.isGroup) continue

        const store = { responded: false }
        try {
            const result = await responseTracker.run(store, () => plugin(m, { ...ctx, args: [], text, command: '', prefix: '' }))
            if (result === false || (result === undefined && !store.responded)) continue
            return true
        } catch (e) {
            console.error(e)
            if (store.responded) return true
        }
    }

    return false
}

ffmpeg.setFfmpegPath(ffmpegBin)
