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

import { getMeta, isAdminJid, findMember } from '../../platform/whatsapp/client.js'
import { isOwnerNumber } from '../../core/runtime.js'
import { addWarn, resetWarn } from '../../security/access-control.js'
import { userOf, isCreator } from './admin-tools.js'

const noticeAt = new Map()

export const senderIds = (m, sender) => [...new Set([sender || m.sender, m.key?.participant, m.key?.participantAlt, m.key?.participantPn].filter(Boolean))]

export const botKeys = (sock) => [sock.user?.id, sock.user?.lid].filter(Boolean).map(id => userOf(sock.decodeJid ? sock.decodeJid(id) : id))

export const isBot = (sock, jid) => botKeys(sock).includes(userOf(jid))

export async function isExempt(sock, jid, m, ctx = {}) {
    if (m.key?.fromMe || ctx.isOwner) return true
    const meta = await getMeta(sock, jid).catch(() => null)
    if (!meta) return true
    return isAdminJid(meta, ...senderIds(m, ctx.sender))
}

export async function canManage(sock, meta, m, ctx = {}) {
    if (ctx.isOwner) return true
    return isCreator(meta, senderIds(m, ctx.sender))
}

export async function ownerOf(jids = []) {
    for (const j of jids) if (await isOwnerNumber(global.sock || {}, userOf(j))) return true
    return false
}

export async function say(sock, jid, text, mentions = [], key = '', gapMs = 0) {
    if (key && gapMs) {
        const last = noticeAt.get(key) || 0
        if (Date.now() - last < gapMs) return
        noticeAt.set(key, Date.now())
        if (noticeAt.size > 500) noticeAt.delete(noticeAt.keys().next().value)
    }
    await sock.sendMessage(jid, { text, mentions }).catch(() => null)
}

export async function punish(sock, m, jid, reason, opts = {}, sender) {
    const who = sender || m.sender
    const ids = senderIds(m, sender)
    await sock.sendMessage(jid, { delete: m.key }).catch(() => null)
    if (opts.kick) {
        await sock.groupParticipantsUpdate(jid, [who], 'remove').catch(() => null)
        return say(sock, jid, `🚫 @${userOf(who)} dikeluarkan: ${reason}`, [who])
    }
    if (opts.warn) {
        const res = addWarn(jid, ids, reason, who)
        if (res.count >= res.limit) {
            await sock.groupParticipantsUpdate(jid, [who], 'remove').catch(() => null)
            resetWarn(jid, ids)
            return say(sock, jid, `🚫 @${userOf(who)} dikeluarkan karena mencapai batas warn (${res.limit}).\nTerakhir: ${reason}`, [who])
        }
        return say(sock, jid, `⚠️ @${userOf(who)} ${reason}\nWarn ${res.count}/${res.limit}.`, [who], `w:${jid}:${userOf(who)}`, 8000)
    }
    return say(sock, jid, `⚠️ @${userOf(who)} ${reason}`, [who], `n:${jid}:${userOf(who)}`, 15000)
}

export { findMember }
