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

import luna from '@ryuu-reinzz/luna-lib'
import * as baileysLib from '@whiskeysockets/baileys'
import { jidDecode, fetchLatestBaileysVersion, makeWASocket, makeCacheableSignalKeyStore } from '@whiskeysockets/baileys'
import chalk from 'chalk'
import { installLidListeners, installMentionFix, toJidSync } from '../../../utils/jid.js'
import { TTLCache, registerCleaner, recallMessage, saveDB, sleep } from '../../../core/runtime.js'
import pino from 'pino'
import { installRich } from './reply-rich.js'
import { getMeta, groupMetaFromCache } from './group-guard.js'
import { captureAudioStickerFromMessage } from '../../../utils/audio-sticker-registry.js'


export function attachHelpers(sock) {
    try {
        luna.addProperty(sock, baileysLib)
    } catch (e) {
        console.log(chalk.hex('#FFB3D1')('[ WARNING ] luna-lib gagal di-inject, fitur previewThumbnail mungkin tidak bekerja optimal.'))
    }

    sock.decodeJid = (jid) => {
        if (!jid) return jid
        if (/:\d+@/.test(jid)) {
            let decoded = jidDecode(jid) || {}
            return (decoded.user && decoded.server && `${decoded.user}@${decoded.server}`) || jid
        }
        return jid
    }

    const onContacts = (list) => { for (const c of list || []) { const nm = c?.name || c?.notify || c?.verifiedName; if (nm) rememberName(nm, c?.id, c?.lid, c?.phoneNumber, c?.jid) } }
    sock.ev.on('contacts.upsert', onContacts)
    sock.ev.on('contacts.update', onContacts)
    sock.ev.on('messaging-history.set', ({ contacts } = {}) => onContacts(contacts))
    installLidListeners(sock)
    installMentionFix(sock, (jid) => getMeta(sock, jid))
    installRich(sock)
    sock.ev.on('messages.upsert', ({ messages } = {}) => {
        for (const mm of messages || []) captureAudioStickerFromMessage(mm?.message, mm?.key?.id)
    })

    return sock
}

export const shouldSyncHistoryMessage = ({ syncType } = {}) => syncType !== baileysLib.proto?.HistorySync?.HistorySyncType?.FULL

export const msgRetryCounterCache = new TTLCache({ max: 2000, ttl: 10 * 60_000 })
registerCleaner('msgRetryCounterCache', (level) => level === 'hard' ? msgRetryCounterCache.flushAll() : msgRetryCounterCache.prune())

export async function createSocket(state) {
    let version
    try { ({ version } = await fetchLatestBaileysVersion()) } catch {}
    const silent = pino({ level: 'silent' })

    const sock = makeWASocket({
        ...(version ? { version } : {}),
        logger: silent,
        printQRInTerminal: false,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, silent)
        },
        browser: baileysLib.Browsers?.ubuntu?.('Chrome') || ['Ubuntu', 'Chrome', '22.04.4'],
        // elaina-baileys punya auto-follow newsletter tersembunyi; dimatikan (sama seperti Elysia)
        autoFollowNewsletterOnConnect: false,
        markOnlineOnConnect: false,

        keepAliveIntervalMs: 25_000,
        connectTimeoutMs: 60_000,
        defaultQueryTimeoutMs: 60_000,
        retryRequestDelayMs: 500,
        maxMsgRetryCount: 2,
        msgRetryCounterCache,

        syncFullHistory: false,
        shouldSyncHistoryMessage,
        generateHighQualityLinkPreview: false,
        emitOwnEvents: true,

        cachedGroupMetadata: async (jid) => groupMetaFromCache(jid),
        getMessage: async (key) => recallMessage(key?.id)
    })

    attachHelpers(sock)

    return sock
}

export const GROUP_DEFAULT_TEXT = {
    welcome: 'Halo @user 👋\nSelamat datang di *@group*!\nSemoga betah ya, kamu member ke-@count.',
    goodbye: 'Selamat tinggal @user 👋\nTerima kasih sudah pernah jadi bagian dari *@group*.',
    promote: '👑 *PROMOTE ADMIN*\n\n@user sekarang menjadi admin di *@group*.\nDijadikan admin oleh @author.',
    demote: '📉 *DEMOTE ADMIN*\n\n@user tidak lagi menjadi admin di *@group*.\nDiturunkan oleh @author.'
}

export function getGroupSetting(groupJid) {
    const saved = global.db.groups?.[groupJid] || {}
    return {
        welcome: { on: !!saved.welcome?.on, text: saved.welcome?.text || GROUP_DEFAULT_TEXT.welcome, custom: !!saved.welcome?.text },
        goodbye: { on: !!saved.goodbye?.on, text: saved.goodbye?.text || GROUP_DEFAULT_TEXT.goodbye, custom: !!saved.goodbye?.text },
        promote: { on: !!saved.promote?.on, text: saved.promote?.text || GROUP_DEFAULT_TEXT.promote, custom: !!saved.promote?.text },
        demote: { on: !!saved.demote?.on, text: saved.demote?.text || GROUP_DEFAULT_TEXT.demote, custom: !!saved.demote?.text }
    }
}

export function updateGroupSetting(groupJid, type, patch) {
    const groups = global.db.groups || (global.db.groups = {})
    groups[groupJid] = groups[groupJid] || {}
    const next = { ...(groups[groupJid][type] || {}), ...patch }
    for (const key of Object.keys(next)) if (next[key] === undefined) delete next[key]
    groups[groupJid][type] = next
    saveDB(global.db)
}

const idKey = (jid) => String(jid || '').split('@')[0].split(':')[0]

export function rememberName(name, ...ids) {
    name = String(name || '').trim()
    if (!name || name === 'Unknown') return
    const store = (global.db.pushNames ||= {})
    let changed = false
    for (const id of ids) {
        const k = idKey(id)
        if (!k || store[k] === name) continue
        store[k] = name
        changed = true
    }
    if (changed) {
        const keys = Object.keys(store)
        if (keys.length > 5000) for (const k of keys.slice(0, keys.length - 5000)) delete store[k]
        saveDB(global.db)
    }
}

export function lookupName(sock, ...ids) {
    const all = new Set()
    for (const id of ids.flat().filter(Boolean)) {
        all.add(id)
        try { all.add(toJidSync(id)) } catch {}
        try { const l = sock.toLidSync?.(id); if (l) all.add(l) } catch {}
    }
    const store = global.db?.pushNames || {}
    for (const id of all) {
        const n = store[idKey(id)] || global.db?.users?.[idKey(id)]?.name
        if (n && n !== 'Unknown') return n
    }
    return ''
}

export function formatGroupText(template, { user, group, count, desc, author }) {
    return String(template)
        .replace(/@author/gi, author || '-')
        .replace(/@user/gi, user)
        .replace(/@group/gi, group)
        .replace(/@count/gi, String(count))
        .replace(/@desc/gi, desc || '-')
}

export async function isGroupAdmin(sock, groupJid, ...senders) {
    try {
        const meta = await sock.groupMetadata(groupJid)
        const ids = senders.filter(Boolean).map(id => sock.decodeJid(id))
        return (meta.participants || []).some(p => {
            if (!p.admin) return false
            return [p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).some(id => ids.includes(sock.decodeJid(id)))
        })
    } catch {
        return false
    }
}

async function autoClear(sock, chat, pending) {
    const sent = await pending
    try { global.gpAutoClear?.(sock, chat, sent) } catch {}
    return sent
}

async function notifyAdminChange(sock, update) {
    try {
        const { id: groupJid, participants = [], action, author } = update || {}
        if (global.groupNotif === false) return
        if (!global.db?.groups?.[groupJid]) return
        const setting = getGroupSetting(groupJid)[action]
        if (!setting?.on) return

        let meta = null
        try { meta = await sock.groupMetadata(groupJid) } catch {}

        const tag = (jid) => `@${String(jid).split('@')[0].split(':')[0]}`
        const authorJid = typeof author === 'string' ? author : (author?.id || author?.phoneNumber || '')
        const botIds = [sock.user?.id, sock.user?.lid].filter(Boolean).map(id => sock.decodeJid(id))

        for (const p of participants) {
            const jid = typeof p === 'string' ? p : (p.id || p.phoneNumber)
            if (!jid) continue
            const text = formatGroupText(setting.text, {
                user: tag(jid),
                author: authorJid ? tag(authorJid) : 'admin grup',
                group: meta?.subject || 'grup ini',
                count: meta?.participants?.length || '-',
                desc: meta?.desc
            })
            const mentions = [jid, authorJid].filter(Boolean)
            await autoClear(sock, groupJid, sock.sendMessage(groupJid, { text, mentions }))
            await sleep(700)
        }
    } catch (e) {
        console.log(chalk.red(`[ ERROR ] Gagal kirim notif ${update?.action}: ${e.message}`))
    }
}

export async function onGroupParticipants(sock, update) {
    try {
        const { id: groupJid, participants = [], action } = update || {}
        if (!groupJid || !groupJid.endsWith('@g.us')) return
        for (const hook of [...(global.xGroupHooks?.participants?.values?.() || [])]) {
            Promise.resolve().then(() => hook(sock, update)).catch(e => console.error('[GROUP HOOK]', e?.message))
        }
        if (action === 'promote' || action === 'demote') {
            global.onGuardPlusAdmin?.(sock, update)
            return notifyAdminChange(sock, update)
        }
        if (action !== 'add' && action !== 'remove') return
        if (action === 'add') global.onCaptchaJoin?.(sock, update)
        if (action === 'add') global.onGuardPlusJoin?.(sock, update)
        if (!global.db?.groups?.[groupJid]) return

        const type = action === 'add' ? 'welcome' : 'goodbye'
        if (global.groupNotif === false) return
        const setting = getGroupSetting(groupJid)[type]
        if (!setting.on) return

        let meta = null
        try { meta = await sock.groupMetadata(groupJid) } catch {}

        const botIds = [sock.user?.id, sock.user?.lid].filter(Boolean).map(id => sock.decodeJid(id))

        for (const p of participants) {
            const jid = typeof p === 'string' ? p : (p.id || p.phoneNumber)
            if (!jid || botIds.includes(sock.decodeJid(jid))) continue

            const text = formatGroupText(setting.text, {
                user: `@${jid.split('@')[0]}`,
                group: meta?.subject || 'grup ini',
                count: meta?.participants?.length || '-',
                desc: meta?.desc
            })

            let sent = false
            let url = null
            try { url = await sock.profilePictureUrl(jid, 'image') } catch {}

            try {
                const { buildWelcomeCard } = await import('../../../features/group/welcome-card.js')
                const member = (meta?.participants || []).find(x => [x.id, x.lid, x.phoneNumber, x.jid].filter(Boolean).includes(jid))
                const ids = [jid, member?.id, member?.lid, member?.phoneNumber, member?.jid, p?.phoneNumber, p?.lid]
                let name = member?.name || member?.notify || lookupName(sock, ids)
                if (!name) {
                    for (let i = 0; i < 4 && !name; i++) { await sleep(500); name = lookupName(sock, ids) }
                }
                if (!name) {
                    const pn = [member?.phoneNumber, member?.jid, p?.phoneNumber, jid].filter(Boolean).find(x => String(x).endsWith('@s.whatsapp.net'))
                    name = pn ? `+${pn.split('@')[0].split(':')[0]}` : 'Member'
                }
                const card = await buildWelcomeCard({
                    ppUrl: url,
                    name,
                    count: meta?.participants?.length || '-',
                    group: meta?.subject || 'grup ini',
                    type
                })
                if (card) {
                    await autoClear(sock, groupJid, sock.sendMessage(groupJid, { image: card, caption: text, mentions: [jid] }))
                    sent = true
                }
            } catch (e) {
                console.log(chalk.hex('#FFB3D1')(`[ WARN ] Kartu welcome gagal, pakai fallback: ${e.message}`))
            }

            if (!sent && url) {
                try {
                    await autoClear(sock, groupJid, sock.sendMessage(groupJid, { image: { url }, caption: text, mentions: [jid] }))
                    sent = true
                } catch {}
            }

            if (!sent) await autoClear(sock, groupJid, sock.sendMessage(groupJid, { text, mentions: [jid] }))
            await sleep(700)
        }
    } catch (e) {
        console.log(chalk.red(`[ ERROR ] Gagal kirim welcome/goodbye: ${e.message}`))
    }
}
