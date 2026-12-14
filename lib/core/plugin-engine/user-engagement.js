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

import { jidNumber, sleep, saveDB } from '../runtime.js'
import { sendReplyCard, getMeta } from '../../platform/whatsapp/client.js'
import { primaryPrefix, wajibDaftarOn } from './plugin-loader.js'
import { ensureBotJid, ensureUser, installDbShim, installShims, makeConn, persist, promptRegister, toPN, wrapMessage } from './media-tools-user.js'
import { MS, WIB, deliver, expandRegex, findBirthday, fmt, funStore, milestoneLabel, newRecord, pairKey, pickMilestone, rpgUser, tag } from './couple-helpers.js'


async function remindOnce(getSock) {
    const sock = getSock()
    if (!sock?.user || !global.db?.fun?.pacar) return
    const fun = funStore()
    const now = Date.now()
    const wib = new Date(now + WIB)
    const hour = wib.getUTCHours()
    const today = { d: wib.getUTCDate(), mo: wib.getUTCMonth() + 1, y: wib.getUTCFullYear() }
    const tmr = new Date(now + WIB + MS.DAY)
    const tomorrow = { d: tmr.getUTCDate(), mo: tmr.getUTCMonth() + 1 }

    const seen = new Set()
    let changed = false

    for (const [numA, entry] of Object.entries({ ...fun.pacar })) {
        const numB = jidNumber(entry.with)
        const back = fun.pacar[numB]
        if (!back || jidNumber(back.with) !== numA) continue
        const key = pairKey(numA, numB)
        if (seen.has(key)) continue
        seen.add(key)

        let rec = fun.couple[key]
        if (!rec || rec.since !== entry.since) { rec = fun.couple[key] = newRecord(entry.since); changed = true }

        const jid = { [numA]: back.with, [numB]: entry.with }
        const dm = { [numA]: rec.acct[numA] || jid[numA], [numB]: rec.acct[numB] || jid[numB] }
        const both = [jid[numA], jid[numB]]

        const days = Math.floor((now - rec.since) / MS.DAY)
        const ms = pickMilestone(days, rec.annivSent)
        if (ms) {
            const bonus = Math.min(ms * 20, 20_000)
            const text =
                `🎉 *ANNIVERSARY* 🎉\n\n${tag(jid[numA])} ${tag(jid[numB])}\n` +
                `Hari ini kalian genap *${milestoneLabel(ms)}* bersama!\n\n` +
                `🎁 Hadiah: +${fmt(bonus)} 💰 untuk masing-masing & +${ms >= 365 ? 100 : 50} Love Point`
            if (await deliver(sock, rec, [dm[numA], dm[numB]], text, both)) {
                rec.annivSent[ms] = true
                rec.love += ms >= 365 ? 100 : 50
                rpgUser(dm[numA]).money += bonus
                rpgUser(dm[numB]).money += bonus
                changed = true
                await sleep(3000)
            }
        }

        for (const num of [numA, numB]) {
            const other = num === numA ? numB : numA
            const bd = findBirthday(rec, num)
            if (!bd) continue

            if (bd.d === tomorrow.d && bd.mo === tomorrow.mo && hour >= 8 && hour <= 22 && rec.bday[`${num}:h1`] !== today.y) {
                const text =
                    `⏰ *PENGINGAT ULTAH*\n\n${tag(jid[other])}, besok ${tag(jid[num])} ulang tahun!\n` +
                    `Siapkan kejutan 🎁 — coba .kasih boneka atau .kasih cincin`
                if (await deliver(sock, rec, [dm[other]], text, [jid[other], jid[num]])) {
                    rec.bday[`${num}:h1`] = today.y
                    changed = true
                    await sleep(3000)
                }
            }

            if (bd.d === today.d && bd.mo === today.mo && hour >= 6 && rec.bday[`${num}:h0`] !== today.y) {
                const text =
                    `🎂 *HAPPY BIRTHDAY* 🎂\n\nHari ini ${tag(jid[num])} berulang tahun!\n` +
                    `${tag(jid[other])}, jangan lupa ucapkan selamat ya\n\n+25 Love Point untuk kalian berdua`
                if (await deliver(sock, rec, [dm[num], dm[other]], text, both)) {
                    rec.bday[`${num}:h0`] = today.y
                    rec.love += 25
                    changed = true
                    await sleep(3000)
                }
            }
        }
    }

    if (changed) saveDB(global.db)
}

let reminderTimer = null

export function startCoupleReminder(getSock) {
    if (reminderTimer) return
    setTimeout(() => remindOnce(getSock).catch(() => {}), 45_000)
    reminderTimer = setInterval(() => remindOnce(getSock).catch(() => {}), MS.HOUR)
    reminderTimer.unref?.()
}

export function cardReply(sock, jid, text, quoted, options) {
    const opts = options || {}
    const q = quoted?.key ? quoted : undefined
    const cardOff = global.replyCardOn === false || process.env.REPLY_CARD === 'off' ||
        sock.platform === 'telegram' || sock.platform === 'discord' || String(jid).endsWith('@newsletter') ||
        typeof sock.relayMessage !== 'function' || (text && typeof text === 'object')
    if (cardOff) return sock.sendMessage(jid, { text: String(text ?? ''), ...opts }, q ? { quoted: q } : {})
    return sendReplyCard(sock, jid, text, {
        quoted: q,
        mentions: opts.mentions,
        contextInfo: opts.contextInfo,
        title: opts.title,
        description: opts.description,
        sourceUrl: opts.sourceUrl,
        thumbnail: opts.thumbnail
    })
}

export function adapt(handler, opts = {}) {
    const limitCost = handler.limit === true ? 1 : Number(handler.limit) || 0
    const needRegister = handler.register === true
    const expGain = 'exp' in handler ? parseInt(handler.exp) || 0 : 17
    const wantsGroup = /\b(groupMetadata|participants)\b/.test(Function.prototype.toString.call(handler))

    const plugin = async (m, ctx) => {
        const { sock } = ctx
        installDbShim()
        installShims(sock)
        ensureBotJid(sock)

        const pm = await wrapMessage(sock, m)
        const prefix = ctx.prefix || primaryPrefix() || '.'
        const text = ctx.text || ''
        const extra = {
            ...ctx,
            conn: makeConn(sock, pm),
            usedPrefix: prefix,
            args: text ? text.split(/\s+/) : [],
            text,
            sender: pm.sender,
            isPrems: !!ctx.isPremium,
            isROwner: !!ctx.isOwner,
            isOwner: !!ctx.isOwner
        }

        if (wantsGroup) {
            const meta = m.isGroup ? await getMeta(sock, ctx.jid).catch(() => null) : null
            extra.groupMetadata = meta || { id: ctx.jid, participants: [] }
            extra.participants = (extra.groupMetadata.participants || []).map(p => ({ ...p, id: p.phoneNumber || p.id }))
        }

        if (!ctx.command) {
            if (typeof handler.before !== 'function') return false
            ensureUser(pm)
            try {
                const result = await handler.before.call(sock, pm, extra)
                return result === true
            } finally {
                persist()
            }
        }

        const user = ensureUser(pm)

        if (wajibDaftarOn() && needRegister && !user.registered) {
            return promptRegister(sock, m, ctx, prefix)
        }
        if (limitCost && !limitOff() && !ctx.isPremium && user.limit < limitCost) {
            return ctx.reply(`Limit kamu habis, beli lewat *${prefix}buy limit* ya~`)
        }

        const refund = (limitCost && !ctx.isPremium) ? await bayarLimitDulu(user, limitCost, ctx) : null

        try {
            await handler.call(sock, pm, extra)
            user.exp = (Number(user.exp) || 0) + (expGain > 0 && expGain <= 200 ? expGain : 0)
            await notifyLevelUp(sock, pm, user, ctx.jid).catch(() => null)
        } catch (e) {
            refund?.()
            throw e
        } finally {
            persist()
        }
    }

    for (const key of ['help', 'group', 'owner', 'premium', 'admin', 'private', 'disabled', 'subs', 'as']) {
        if (key in handler) plugin[key] = handler[key]
    }
    plugin.tags = [opts.category || (Array.isArray(handler.tags) ? handler.tags[0] : handler.tags) || 'rpg']
    plugin.command = expandRegex(handler.command) || handler.command
    if (opts.customPrefix) plugin.customPrefix = opts.customPrefix

    return plugin
}

export const limitOff = () => global.features?.useLimit === false

export async function bayarLimitDulu(user, biaya, ctx) {
    if (limitOff()) return () => {}
    user.limit = Math.max(0, user.limit - biaya)
    persist()
    await ctx.reply(`🎟️ *${biaya} limit terpakai*\n📊 Sisa limit : *${user.limit}*`).catch(() => null)
    return () => {
        user.limit += biaya
        persist()
    }
}

export async function cekLimit(sock, m, biaya, ctx) {
    if (limitOff()) return () => {}
    const user = ensureUser(await wrapMessage(sock, m))
    if (user.limit < biaya) {
        await ctx.reply(`Limit kamu habis!\n\n Sisa limit : ${user.limit}\n Dibutuhkan : ${biaya}\n\n Beli lewat *${ctx.prefix}buy limit* atau tunggu limit direset ya~`).catch(() => null)
        return null
    }
    return bayarLimitDulu(user, biaya, ctx)
}

export function clockString(ms) {
    const total = Number(ms)
    if (!Number.isFinite(total) || total <= 0) return '0 detik'
    const sec = Math.ceil(total / 1000)
    const d = Math.floor(sec / 86400), h = Math.floor(sec / 3600) % 24, m = Math.floor(sec / 60) % 60, c = sec % 60
    return [d && `${d} hari`, h && `${h} jam`, m && `${m} menit`, c && `${c} detik`].filter(Boolean).join(' ')
}

export const growth = Math.pow(Math.PI / Math.E, 1.618) * Math.E * 0.75;
export function xpRange(level, multiplier = global.multiplier || 1) {
	if (level < 0) throw new TypeError('level cannot be negative value');
	level = Math.floor(level);
	let min = level === 0 ? 0 : Math.round(Math.pow(level, growth) * multiplier) + 1;
	let max = Math.round(Math.pow(++level, growth) * multiplier);
	return {
		min,
		max,
		xp: max - min,
	};
}
export function findLevel(xp, multiplier = global.multiplier || 1) {
	if (xp === Infinity) return Infinity;
	if (isNaN(xp)) return NaN;
	if (xp <= 0) return -1;
	let level = 0;
	do level++;
	while (xpRange(level, multiplier).min <= xp);
	return --level;
}
export function canLevelUp(level, xp, multiplier = global.multiplier || 1) {
	if (level < 0) return false;
	if (xp === Infinity) return true;
	if (isNaN(xp)) return false;
	if (xp <= 0) return false;
	return level < findLevel(xp, multiplier);
}

export async function notifyLevelUp(sock, pm, user, chat) {
    if (!chat || !String(chat).endsWith('@g.us')) return false
    if (!global.db?.groups?.[chat]?.notiflevel?.on) return false

    const before = Math.max(0, Math.floor(Number(user.level) || 0))
    user.level = before
    while (canLevelUp(user.level, user.exp, global.multiplier)) user.level++
    if (user.level === before) return false

    const jid = pm.sender
    const tag = String(jid).split('@')[0]
    const { min, xp } = xpRange(user.level, global.multiplier)
    const text = `╭─▣「 *LEVEL UP!* 」▣─╮\n` +
        `┃ 🎉 Selamat @${tag}!\n` +
        `┃ ⭐ Level : ${before} ➜ *${user.level}*\n` +
        `┃ EXP   : ${Math.max(0, user.exp - min)}/${xp}\n` +
        `╰─────────────➤`
    await sock.sendMessage(chat, { text, mentions: [jid] }, { quoted: pm }).catch(() => null)
    return true
}

const AFK_IGNORED = new Set(['protocolMessage', 'reactionMessage', 'senderKeyDistributionMessage'])
const AFK_NOTICE_COOLDOWN = 20_000
const afkNoticed = new Map()

const afkStore = (chat, create = false) => {
    if (!String(chat || '').endsWith('@g.us')) return null
    if (global.db.afk && Object.keys(global.db.afk).length) delete global.db.afk
    const g = create ? ((global.db.groups ||= {})[chat] ||= {}) : global.db.groups?.[chat]
    if (!g) return null
    return create ? (g.afk ||= {}) : (g.afk || null)
}
const afkTag = (jid) => String(jid || '').split('@')[0].split(':')[0]

function afkDuration(ms) {
    const total = Math.max(0, Math.floor(ms / 1000))
    const d = Math.floor(total / 86400)
    const h = Math.floor((total % 86400) / 3600)
    const m = Math.floor((total % 3600) / 60)
    const s = total % 60
    const parts = []
    if (d) parts.push(`${d} hari`)
    if (h) parts.push(`${h} jam`)
    if (m) parts.push(`${m} menit`)
    if (s || !parts.length) parts.push(`${s} detik`)
    return parts.join(' ')
}

export const afkCleanReason = (text) => String(text || '').replace(/\s+/g, ' ').trim().slice(0, 100)

export async function setAfk(sock, m, reason) {
    const store = afkStore(m.chat, true)
    if (!store) return false
    const key = await toPN(sock, m.sender)
    store[key] = { since: Date.now(), reason: afkCleanReason(reason) }
    saveDB(global.db)
    return true
}

export async function afkCheck(sock, m, { skip = false } = {}) {
    try {
        const data = afkStore(m.chat)
        if (!data || !Object.keys(data).length) return
        if (AFK_IGNORED.has(m.mtype)) return

        const senderKey = await toPN(sock, m.sender)

        const mine = data[senderKey]
        if (mine && !skip) {
            delete data[senderKey]
            if (!Object.keys(data).length) delete global.db.groups[m.chat].afk
            saveDB(global.db)
            await sock.sendMessage(m.chat, {
                text: `╭─▣「 *KEMBALI DARI AFK* 」▣─╮\n` +
                    `┃ 👤 @${afkTag(m.sender)}\n` +
                    `┃ ⏱️ Lama AFK : ${afkDuration(Date.now() - mine.since)}\n` +
                    `┃ 📝 Alasan   : ${mine.reason || 'Tanpa alasan'}\n` +
                    `╰─────────────➤`,
                mentions: [m.sender]
            }, { quoted: m })
        }

        if (!m.isGroup) return
        const targets = [...new Set([...(m.mentionedJid || []), m.quoted?.sender].filter(Boolean))]
        for (const jid of targets) {
            const key = await toPN(sock, jid)
            const info = data[key]
            if (!info || key === senderKey) continue

            const cdKey = `${m.chat}|${key}`
            if (Date.now() - (afkNoticed.get(cdKey) || 0) < AFK_NOTICE_COOLDOWN) continue
            afkNoticed.set(cdKey, Date.now())
            if (afkNoticed.size > 500) afkNoticed.delete(afkNoticed.keys().next().value)

            await sock.sendMessage(m.chat, {
                text: `💤 @${afkTag(jid)} sedang AFK\n` +
                    `⏱️ Sudah : ${afkDuration(Date.now() - info.since)}\n` +
                    `📝 Alasan : ${info.reason || 'Tanpa alasan'}`,
                mentions: [jid]
            }, { quoted: m })
        }
    } catch (e) {
        console.error('[AFK]', e.message)
    }
}
