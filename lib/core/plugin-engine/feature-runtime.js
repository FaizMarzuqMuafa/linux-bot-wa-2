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

import { AsyncLocalStorage } from 'async_hooks'
import { rbLibs, rbFeatures, saveDB } from '../runtime.js'
import fs from 'fs'
import { getMeta, isAdminJid } from '../../platform/whatsapp/client.js'
import { netguard as dioNetguard } from '../../services/scraper.js'
import { _require, primaryPrefix, wajibDaftarOn } from './plugin-loader.js'
import { compatSock, enhanceMessage } from './config-message.js'
import { ensureBotJid, ensureUser, installDbShim, installShims, persist, promptRegister, wrapMessage } from './media-tools-user.js'
import { bayarLimitDulu, limitOff } from './user-engagement.js'


const rbAls = new AsyncLocalStorage()
const rbAlbumCache = new Map()

const rbG = new Proxy({}, {
    get(_, p) {
        switch (p) {
            case 'mainSock': case 'conn': return rbAls.getStore()?.sock || global.sock
            case 'namaBot': case 'botName': return global.namebot
            case 'botCreator': return global.ownername || global.creator || global.namebot
            case 'owner': return global.owners || []
            case 'prefix': return global.prefix
            case 'albumCache': return rbAlbumCache
            case 'Button': case 'AIRich': case 'db': return undefined
            default: return global[p]
        }
    },
    set(_, p, v) { global[p] = v; return true }
})

function rbLoad(map, name, kind) {
    const rec = map.get(name)
    if (!rec) throw new Error(`${kind} tidak ditemukan: ${name}`)
    if (!rec.value) {
        rec.value = Promise.resolve(rec.factory(rbEnvFor(rec))).catch(e => { rec.value = null; throw e })
    }
    return rec.value
}

const rbEnv = { rbG, rbLib }
function rbEnvFor(rec) {
    if (!rec.libs) return rbEnv
    const cache = {}
    const rbLibLocal = (name) => {
        const f = rec.libs[name]
        if (!f) return rbLib(name)
        return cache[name] ||= Promise.resolve(f({ rbG, rbLib: rbLibLocal })).catch(e => { delete cache[name]; throw e })
    }
    return { rbG, rbLib: rbLibLocal }
}
function rbLib(name) { return rbLoad(rbLibs, name, 'lib') }
const rbFeature = (id) => rbLoad(rbFeatures, id, 'fitur')

export function rbRegister(id, factory, libs) {
    rbFeatures.set(id, { factory, value: null, libs: libs || null })
}

function rbSock(sock0, m) {
    return new Proxy(sock0, {
        get(t, p) {
            if (p === 'getFakeQuoted') return () => m
            const v = Reflect.get(t, p)
            return typeof v === 'function' ? v.bind(t) : v
        }
    })
}

function rbMessage(pm, sock, ctx, raw) {
    const enhanced = enhanceMessage(pm, sock, ctx)
    let qCache = null
    return new Proxy(enhanced, {
        get(t, p) {
            if (p === 'raw') return raw
            if (p === 'quoted') {
                const q = Reflect.get(t, 'quoted')
                if (!q) return q
                return qCache ||= new Proxy(q, {
                    get(qt, qp) {
                        if (qp === 'key') return Reflect.get(qt, 'fakeKey')
                        if (qp === 'msg') return qt
                        return Reflect.get(qt, qp)
                    }
                })
            }
            const v = Reflect.get(t, p)
            return typeof v === 'function' ? v.bind(t) : v
        }
    })
}

let rbTmpReady = false

export async function rbRun(id, m, ctx) {
    if (!rbTmpReady) {
        rbTmpReady = true
        try { fs.mkdirSync('database/tmp', { recursive: true }) } catch {}
    }
    const handler = await rbFeature(id)
    if (handler.native) return handler(m, ctx)
    const sock0 = compatSock(ctx.sock)
    const sock = rbSock(sock0, m)
    const pm = await wrapMessage(sock0, m)
    const prefix = ctx.prefix || primaryPrefix() || '.'
    const text = ctx.text || ''

    let user = null
    if (handler.register || handler.limit) {
        installDbShim()
        installShims(sock0)
        ensureBotJid(sock0)
        user = ensureUser(pm)
    }
    const cost = handler.limit === true ? 1 : Number(handler.limit) || 0
    if (wajibDaftarOn() && handler.register && !ctx.isOwner && !user.registered) {
        return promptRegister(sock, m, ctx, prefix)
    }
    if (cost && !limitOff() && !ctx.isPremium && !ctx.isOwner && user.limit < cost) {
        return ctx.reply(`Limit kamu habis, beli lewat *${prefix}buy limit* ya~`)
    }
    if (handler.noJadiBot && sock0.isJadiBot) return ctx.reply('Fitur ini tidak bisa dipakai di sesi jadibot.')

    let meta = null
    const wantsMeta = m.isGroup && (handler.botadmin || /\b(groupMetadata|participants)\b/.test(Function.prototype.toString.call(handler)))
    if (wantsMeta) meta = await getMeta(sock0, ctx.jid).catch(() => null)
    if (handler.botadmin) {
        const me = [sock0.user?.id, sock0.user?.lid].filter(Boolean)
        if (!meta || !me.some(j => isAdminJid(meta, j))) return ctx.reply('Bot harus jadi admin grup untuk menjalankan fitur ini.')
    }

    const args = text ? text.split(/\s+/).filter(Boolean) : []
    const mp = rbMessage(pm, sock, { ...ctx, prefix, text }, m)
    const extra = {
        ...ctx,
        sock, conn: sock, text, args, prefix, usedPrefix: prefix,
        isUserAdmin: !!ctx.isAdmin,
        isBotAdmin: !!meta && [sock0.user?.id, sock0.user?.lid].filter(Boolean).some(j => isAdminJid(meta, j)),
        groupMetadata: meta,
        participants: (meta?.participants || []).map(p => ({ ...p, id: p.phoneNumber || p.id })),
        reply: (t, o) => m.reply(t, o),
        react: (e) => sock.sendMessage(m.chat, { react: { text: e, key: m.key } }).catch(() => null)
    }

    const refund = (cost && !limitOff() && user && !ctx.isPremium && !ctx.isOwner) ? await bayarLimitDulu(user, cost, ctx) : null

    try {
        await rbAls.run({ sock, m }, () => handler(mp, extra))
    } catch (e) {
        refund?.()
        throw e
    } finally {
        if (user) persist()
    }
}

export const dioStore = () => (global.db.dio ||= { praktis: {}, profile: {} })
export const dioSave = () => { try { saveDB(global.db) } catch {} }
const dioRegistry = new Map()

export function dioRegister(id, fn, libs) {
    dioRegistry.set(id, { fn, libs: libs || null, mod: null, cache: new Map() })
}

function dioRequireFor(owner) {
    const req = (name) => {
        const key = String(name).replace(/^(\.\.?\/)+(lib\/)?/, '')
        if (key === 'netguard') return dioNetguard
        if (key.startsWith('live/') && dioRegistry.has(key)) return dioModule(key)
        const local = owner?.libs?.[key]
        if (local) {
            if (!owner.cache.has(key)) {
                const mod = { exports: {} }
                owner.cache.set(key, mod)
                local(mod, mod.exports, req)
            }
            return owner.cache.get(key).exports
        }
        return _require(name)
    }
    return req
}

function dioModule(id) {
    const rec = dioRegistry.get(id)
    if (!rec) throw new Error(`fitur tidak ditemukan: ${id}`)
    if (!rec.mod) {
        rec.mod = { exports: {} }
        rec.fn(rec.mod, rec.mod.exports, dioRequireFor(rec))
    }
    return rec.mod.exports
}

export const dioWib = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

async function dioContext(m, ctx, { withMeta = true } = {}) {
    const sock0 = compatSock(ctx.sock)
    const sock = rbSock(sock0, m)
    const pm = await wrapMessage(sock0, m)
    const prefix = ctx.prefix || primaryPrefix() || '.'
    const text = ctx.text || ''
    const body = ctx.body || m.text || m.body || text
    let meta = null
    if (withMeta && m.isGroup) meta = await getMeta(sock0, ctx.jid || m.chat).catch(() => null)
    const mp = rbMessage(pm, sock, { ...ctx, prefix, text }, m)
    const botIds = [sock0.user?.id, sock0.user?.lid].filter(Boolean)
    const pushname = m.pushName && m.pushName !== 'Unknown' ? m.pushName : ''
    return {
        sock, m: mp, body, budy: body, text, q: text, args: text ? text.split(/\s+/).filter(Boolean) : [],
        command: ctx.command || '', prefix, usedPrefix: prefix, pushname, pushName: pushname,
        reply: (t, o) => m.reply(t, o), from: m.chat, isGroup: !!m.isGroup,
        isCreator: !!ctx.isOwner, isOwner: !!ctx.isOwner, isDev: !!ctx.isOwner, isPremium: !!ctx.isPremium,
        isAdmins: !!ctx.isAdmin, isBotAdmins: !!meta && botIds.some(j => isAdminJid(meta, j)),
        groupMetadata: meta && { ...meta, participants: (meta.participants || []).map(p => ({ ...p, id: p.phoneNumber || p.id })) },
        groupAdmins: meta ? (meta.participants || []).filter(p => p.admin).map(p => p.phoneNumber || p.id) : []
    }
}

export async function dioRun(id, m, ctx) {
    const mod = dioModule(id)
    return mod.run(await dioContext(m, ctx))
}

const DIO_BEFORE = ['fun/tebak', 'fun/cepatketik', 'fun/hilo', 'fun/hitungbenda', 'fun/icebreaker', 'fun/mastermind']
export async function dioBefore(m, ctx) {
    if (!(ctx.body || m.text)) return false
    let dctx = null
    for (const id of DIO_BEFORE) {
        const mod = dioModule(id)
        if (typeof mod.before !== 'function') continue
        dctx ||= await dioContext(m, ctx, { withMeta: false })
        try { if (await mod.before(dctx)) return true } catch (e) { console.error('[DIO before]', id, e?.message || e) }
    }
    return false
}
