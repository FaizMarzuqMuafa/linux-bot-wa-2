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

import { isBot, botIdN, parseBotArgs, LEVEL_LABEL } from './board-ai.js'

export { isBot, botIdN, LEVEL_LABEL }

export const BOT_MAX = 3

export function parseLobbyBotArgs(args, maxBots = BOT_MAX) {
    const { level } = parseBotArgs(args)
    let n = 1
    for (const a of args || []) {
        if (/^[1-9]$/.test(String(a).trim())) { n = Math.min(Number(a), maxBots); break }
    }
    return { level, n }
}

export const botIds = (n) => Array.from({ length: n }, (_, i) => botIdN(i + 1))

export const randOf = (list) => list[Math.floor(Math.random() * list.length)]

export function botCtx(A, id, args, cap, asHuman = false) {
    const chat = A.m.chat
    const real = A.Bot
    const Bot = Object.create(real, {
        sendMessage: {
            value: async (jid, content, opts) => {
                if (jid === chat) { cap.push(content || {}); return null }
                if (isBot(jid)) return null
                return real.sendMessage(jid, content, opts)
            }
        }
    })
    const own = {
        Bot: { value: Bot, configurable: true },
        args: { value: args, writable: true, configurable: true },
        text: { value: args.join(' '), writable: true, configurable: true },
        reply: { value: async (t) => { cap.push({ text: String(t ?? '') }); return null }, configurable: true }
    }
    if (!asHuman) {
        own.sender = { value: id, configurable: true }
        own.isOwner = { value: false, configurable: true }
        own.isAdmins = { value: false, configurable: true }
        own.m = {
            value: Object.create(A.m, {
                sender: { value: id, enumerable: true, configurable: true },
                synthetic: { value: true, enumerable: true, configurable: true },
                mentionedJid: { value: [], enumerable: true, configurable: true }
            }),
            configurable: true
        }
    }
    return Object.create(A, own)
}

const mentionsIn = (t) => [...String(t || '').matchAll(/@(\d{5,20})/g)].map(x => `${x[1]}@s.whatsapp.net`)

export function withBots(cfg, core) {
    cfg.core = core
    return async function run(A, sub) {
        const chat = A?.m?.chat
        const g0 = chat ? cfg.get(chat) : null
        if (!g0 || !g0.bot || !cfg.started(g0)) return core(A, sub)

        const humans = cfg.players(g0).filter(j => !isBot(j))
        const cap = []
        const res = await core(botCtx(A, A.sender, A.args || [], cap, true), sub)
        await drive(A, cfg, cap, humans)
        return res
    }
}

async function drive(A, cfg, cap0, humans) {
    const chat = A.m.chat
    const iters = [{ actor: 'human', line: null, texts: cap0 }]
    let stall = 0
    for (let i = 0; i < (cfg.max || 80); i++) {
        const g = cfg.get(chat)
        if (!g || !cfg.started(g)) break
        if (!cfg.players(g).some(j => !isBot(j))) {
            cfg.drop(chat, g)
            iters.push({ actor: 'sys', line: '🤖 Game dihentikan: tidak ada pemain manusia yang tersisa.', texts: [] })
            break
        }
        const id = cfg.turnId(g)
        if (!isBot(id)) break
        let plan = null
        try { plan = cfg.step(g, id) } catch (e) { console.error(`[BOT ${cfg.key}] step:`, e.message) }
        if (!plan) { iters.push({ actor: 'sys', line: '🤖 Bot kebingungan dan menyerahkan giliran. Game dihentikan.', texts: [] }); cfg.drop(chat, g); break }
        const sig = JSON.stringify(g)
        const cap = []
        try { await cfg.core(botCtx(A, id, plan.args || [], cap), plan.sub) } catch (e) { console.error(`[BOT ${cfg.key}] ${plan.sub}:`, e.message) }
        iters.push({ actor: 'bot', line: plan.line || null, texts: cap })
        const g2 = cfg.get(chat)
        if (g2 && JSON.stringify(g2) === sig) {
            if (++stall >= 2) { iters.push({ actor: 'sys', line: '🤖 Bot macet — game dihentikan.', texts: [] }); cfg.drop(chat, g2); break }
        } else stall = 0
    }
    await flush(A, cfg, iters, humans)
}

async function flush(A, cfg, iters, humans) {
    const out = []
    const last = iters.length - 1
    let image = null
    iters.forEach((it, k) => {
        if (it.line) out.push(it.line)
        for (const c of it.texts) if (c && c.image && k === last) image = c
        const T = it.texts.filter(c => c && typeof c.text === 'string' && c.text).map(c => c.text)
        if (!T.length) return
        const keepFull = k === last ? T.length - 1 : -1
        T.forEach((t, j) => {
            if (j === keepFull) { out.push(t); return }
            const c = cfg.clean ? cfg.clean(t, it.actor) : t
            if (c) out.push(c)
        })
    })
    const text = out.join('\n\n').trim()
    const chat = A.m.chat
    const quoted = A.m?.synthetic ? undefined : A.m
    if (text) await A.Bot.sendMessage(chat, { text, mentions: [...new Set([...humans, ...mentionsIn(text)])].filter(j => !isBot(j)) }, { quoted }).catch(() => {})
    if (image) await A.Bot.sendMessage(chat, image).catch(() => {})
}

export function headline(text, key) {
    const first = String(text).split('\n\n')[0]
    const re = new RegExp(`\\*\\W?${key}(-[a-z]+)?`, 'i')
    return first.split('\n').filter(l => !re.test(l)).join('\n').trim()
}

export function stripPrompts(text, key) {
    const re = new RegExp(`\\*\\W?${key}(-[a-z]+)?`, 'i')
    return String(text).split('\n').filter(l => !re.test(l)).join('\n').trim()
}
