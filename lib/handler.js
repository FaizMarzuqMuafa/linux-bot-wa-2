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

import chalk from 'chalk'
import { cekLimit, rpgStore, toPN, initPlugins, matchPlugin, matchSub, routeSub, sendExample, parseCommand, primaryPrefix, runPassivePlugins, afkCheck, telegramHidden, discordHidden, isTelegramHidden, wajibDaftarOn, isRegisterFree, isRegisteredUser, promptRegister, botModeOn, isBotModeAllowed } from './core/plugin-engine.js'
import { fiturWatch } from './core/global-features.js'
import { runDevtools, saveDB } from './core/runtime.js'
import path from 'path'
import fs from 'fs'
import { AsyncLocalStorage } from 'async_hooks'
import { fileURLToPath } from 'url'

import { isOwnerNumber } from './core/runtime.js'
import { credCtx } from './security/credentials.js'
import { runWithDevice } from './core/button-mode.js'
import { cmdStore } from './utils/format.js'
import { groupGuard, getMeta, isAdminJid, captureViewOnce } from './platform/whatsapp/client.js'
import { runCustom as runGroupCustom } from './features/group/group-social.js'
import { isPremiumUser, isChatBanned, isUserBanned, recordCommand, isGroupRented, isGroupbotOn, isGroupAllowed, autoBlockPM } from './security/access-control.js'
import { guardCommand } from './security/cmd-guard.js'
import { runSmartTriggers } from './features/owner/smart-triggers.js'
import { runMessageHooks, isCmdLocked, logModCommand, ADMIN_ONLY, OWNER_ONLY } from './features/group/admin-tools.js'
import { ownerGate, hasAkses } from './features/owner/owner-gates.js'

const PLUGINS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'plugins')

const tapStore = new AsyncLocalStorage()

const MEDIA = new Set([
    'imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage', 'documentMessage',
    'documentWithCaptionMessage', 'ptvMessage', 'viewOnceMessage', 'viewOnceMessageV2'
])

function hasInput(m, ctx) {
    if (String(ctx?.text ?? '').trim()) return true
    if (m?.quoted) return true
    if (Array.isArray(m?.mentionedJid) && m.mentionedJid.length) return true
    if (MEDIA.has(m?.mtype)) return true
    return false
}

function textOf(content) {
    if (!content || typeof content !== 'object') return ''
    return String(
        content.text ?? content.caption ?? content.conversation ??
        content.extendedTextMessage?.text ?? content.image?.caption ?? content.video?.caption ?? ''
    )
}

function deepText(msg, depth = 0) {
    if (!msg || typeof msg !== 'object' || depth > 6) return ''
    for (const k of ['text', 'caption', 'conversation']) {
        if (typeof msg[k] === 'string' && msg[k].trim()) return msg[k]
    }
    for (const k of Object.keys(msg)) {
        if (k === 'contextInfo' || k === 'jpegThumbnail') continue
        const t = deepText(msg[k], depth + 1)
        if (t) return t
    }
    return ''
}

function observe(content) {
    const st = tapStore.getStore()
    if (!st) return
    st.sent++
    if (st.usage) return
    const t = textOf(content) || deepText(content)
    if (t && isUsageText(t, st.command)) st.usage = true
}

function installTap(sock) {
    if (!sock || sock.__limitTap) return
    sock.__limitTap = true
    if (typeof sock.sendMessage === 'function') {
        const send = sock.sendMessage.bind(sock)
        sock.sendMessage = (jid, content, ...rest) => { observe(content); return send(jid, content, ...rest) }
    }
    if (typeof sock.relayMessage === 'function') {
        const relay = sock.relayMessage.bind(sock)
        sock.relayMessage = (jid, message, ...rest) => { observe(message); return relay(jid, message, ...rest) }
    }
}

const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const KEYWORD = /\b(contoh|example|usage|cara\s+(?:pakai|penggunaan|menggunakan)|penggunaan|format\s*:|masukkan|masukan)\b/i
const NEED = /\b(reply|balas|kirim|tag|sertakan|ketik|isi)\b[^\n]{0,40}\b(gambar|foto|video|audio|link|url|teks|text|pesan|pertanyaan|nama|username|id|kata|kunci|nomor|stiker|sticker|media)\b/i

function isUsageText(text, command) {
    const t = String(text || '')
    if (!t.trim()) return false
    if (KEYWORD.test(t)) return true
    if (NEED.test(t)) return true
    const cmd = String(command || '').trim()
    if (cmd) {

        const line = new RegExp(
            `(?:^|\\n)[\\s>•\\-*_\`▪▫◦]*[./!#]?${esc(cmd)}[ \\t]+(?:<|\\[|@|https?:|[^\\n]*(?:→|->|=>|\\|))`, 'i')
        if (line.test(t)) return true
    }
    return false
}

const ACT = '(?:return|throw|await\\s+(?:m\\.)?reply|(?:m\\.|conn\\.|sock\\.)?reply|sock\\.sendMessage|example)'
const NM = '(?:text|input|query|q|teks|url|link|prompt|pesan|kata|keyword|name|nama|code|kode|username|lang|jumlah|amount|args\\[0\\]|args\\[1\\]|args\\.length|ctx\\.text|who|target|user|id|number|nomor|mime|quoted|msg)'
const GUARDS = [
    new RegExp(`if\\s*\\(\\s*!\\s*\\(?\\s*(?:m\\.)?${NM}\\b[^\\n]*?\\)\\s*\\{?\\s*(?:\\n\\s*)?${ACT}`),
    new RegExp(`if\\s*\\(\\s*(?:args\\.length|text\\.length|input\\.length)\\s*(?:<|===?|==)\\s*[01]\\b[^\\n]*?\\)\\s*\\{?\\s*(?:\\n\\s*)?${ACT}`),
    new RegExp(`if\\s*\\(\\s*!\\s*(?:\\/[^/]+\\/\\.test|(?:mime|mimetype)\\.(?:includes|startsWith))[^\\n]*?\\)\\s*\\{?\\s*(?:\\n\\s*)?${ACT}`),
    /\bexample\(/,
    /ctx\.example/
]
const sourceHasEmptyGuard = (src) => GUARDS.some(r => r.test(src))

const guardCache = new WeakMap()

function pluginHasEmptyGuard(plugin, pluginsDir) {
    if (!plugin || (typeof plugin !== 'function' && typeof plugin !== 'object')) return false
    if (guardCache.has(plugin)) return guardCache.get(plugin)
    let result = false
    try {
        const key = Object.keys(global.plugins || {}).find(k => global.plugins[k] === plugin)
        if (key && pluginsDir) {
            const file = path.join(pluginsDir, key.replace(/^\/+/, ''))
            if (fs.existsSync(file)) result = sourceHasEmptyGuard(fs.readFileSync(file, 'utf8'))
        }
    } catch { }
    guardCache.set(plugin, result)
    return result
}

async function beginBare({ sock, m, ctx, plugin, pluginsDir, getUser, save }) {
    installTap(sock)

    const userBefore = await getUser().catch(() => null)
    const before = userBefore && Number.isFinite(Number(userBefore.limit)) ? Number(userBefore.limit) : null

    const held = []
    const originalReply = ctx.reply
    ctx.reply = function (text, ...rest) {
        if (typeof text === 'string' && /limit terpakai/i.test(text)) {
            held.push([text, rest])
            return Promise.resolve(null)
        }
        return originalReply.call(this, text, ...rest)
    }

    const state = { usage: false, sent: 0, command: ctx.command }
    let done = false
    const restore = () => { if (!done) { done = true; ctx.reply = originalReply } }

    return {
        run: (fn) => tapStore.run(state, fn),
        async finish() {
            restore()
            const usage = state.usage || pluginHasEmptyGuard(plugin, pluginsDir)
            if (usage) {

                const u = await getUser().catch(() => null)
                if (u) {
                    const base = before ?? 20
                    if (Number(u.limit) < base) { u.limit = base; try { save() } catch { } }
                }
                return false
            }

            for (const [text, rest] of held) await originalReply.call(ctx, text, ...rest).catch(() => null)
            return true
        },
        cancel() { restore() }
    }
}

const SEWA_FREE = new Set(['sewa'])

global.isPublic = (platform) => global.public?.[platform === 'telegram' || platform === 'discord' ? platform : 'whatsapp'] === true

const green = (t) => chalk.hex('#38B6FF')(t)
const blue = (t) => chalk.hex('#B3E0FF')(t)

await initPlugins()

async function logMessage(isCmd, d) {
    if (global.features?.logMessage === false) return
    const {
        sock, m, pushName, number, chatType, jid, prefix, command, text, mtype, body,
        isOwner, isTelegram, isGroup, platformKey = isTelegram ? 'telegram' : 'whatsapp'
    } = d

    const now = new Date()
    const time = now.toLocaleTimeString('id-ID')
    const date = now.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })

    let groupName = ''
    let members = 0
    if (isGroup && platformKey === 'whatsapp') {
        try {
            const meta = await getMeta(sock, jid)
            groupName = meta?.subject || ''
            members = meta?.participants?.length || 0
        } catch {}
    }

    const access = isOwner ? 'Owner' : 'User'
    const platform = { telegram: 'Telegram', discord: 'Discord' }[platformKey] || 'WhatsApp'
    const mode = global.isPublic(platformKey) ? 'Public' : 'Self'

    const rows = [
        `┌─ [ ${isCmd ? 'COMMAND' : 'MESSAGE'} DETECTED ] ───`,
        `│ Bot      : ${global.namebot || 'Bot'} (${mode})`,
        `│ Platform : ${platform}`,
        `│ Tanggal  : ${date}`,
        `│ Waktu    : ${time}`,
        `│ User     : ${pushName || 'No Name'} (@${number})`,
        `│ Akses    : ${access}${m?.fromMe ? ' (akun bot)' : ''}`,
        `│ Room     : ${chatType} (${jid})`
    ]
    if (groupName) rows.push(`│ Grup     : ${groupName}${members ? ` (${members} member)` : ''}`)
    rows.push('┠─ [ DATA ] ───')

    if (isCmd) {
        rows.push(`│ Cmd      : ${prefix}${command}`)
        rows.push(`│ Prefix   : ${prefix || '-'}`)
        rows.push(`│ Args     : ${text || '-'}`)
    } else {
        rows.push(`│ Text     : ${body}`)
    }
    rows.push(`│ Type     : ${mtype || m?.mtype || m?.type || '-'}`)
    rows.push(`│ Msg ID   : ${m?.id || m?.key?.id || '-'}`)
    rows.push(`│ Panjang  : ${String(body || '').length} karakter`)
    rows.push('└───────────────────────────')

    let ascii = ''
    if (global.logAscii !== false && typeof global.randomAscii === 'function') {
        ascii = String(global.randomAscii()).replace(/^\n+|\n+$/g, '')
    }

    const out = [ascii, ascii ? '' : null, rows.join('\n')].filter(v => v !== null).join('\n')

    if (typeof global.randomRainbowText === 'function') {
        console.log(global.randomRainbowText(out) + '\n')
    } else if (typeof global.rainbowText === 'function') {
        console.log(global.rainbowText(out) + '\n')
    } else {
        console.log((isCmd ? green : blue)(out) + '\n')
    }
}

function isTelegramOwner(number) {
    const ids = [].concat(global.telegram?.owners || []).map(v => String(v).replace(/\D/g, '')).filter(Boolean)
    return ids.includes(String(number).replace(/\D/g, ''))
}

function isDiscordOwner(number) {
    const ids = [].concat(global.discord?.owners || []).map(v => String(v).replace(/\D/g, '')).filter(Boolean)
    return ids.includes(String(number).replace(/\D/g, ''))
}

const handlerImpl = async (sock, m) => {
    if (!m.message) return

    if (global.botSentIds?.has(m.id)) return

    const jid = m.chat
    if (!jid || jid === 'status@broadcast' || m.isNewsletter) return

    global.handledMsgs = global.handledMsgs || new Set()
    const selfId = String(sock.user?.id || '').split('@')[0].split(':')[0]
    const dedupeKey = `${selfId}|${jid}|${m.id}`
    if (global.handledMsgs.has(dedupeKey)) return
    global.handledMsgs.add(dedupeKey)
    if (global.handledMsgs.size > 1000) global.handledMsgs.delete(global.handledMsgs.values().next().value)

    const isGroup = m.isGroup

    const isJadi = sock.isJadiBot === true

    const fromSelf = !!m.fromMe && !isJadi

    const sender = isGroup || (m.fromMe && (isJadi || fromSelf)) ? (m.sender || m.key.participant) : (m.chatPn || jid)
    const number = sender?.split('@')[0] || '-'

    const platformKey = sock.platform === 'telegram' ? 'telegram' : sock.platform === 'discord' ? 'discord' : 'whatsapp'
    const isTelegram = platformKey === 'telegram'
    const isDiscord = platformKey === 'discord'

    const isExternal = isTelegram || isDiscord

    const isOwner = isTelegram ? isTelegramOwner(number) : isDiscord ? isDiscordOwner(number) : await isOwnerNumber(sock, number)

    const selfPriv = fromSelf && isOwner

    if (!isGroup && !isExternal && await autoBlockPM(sock, m, { isOwner })) return

    if (isGroup && !isExternal && !isOwner && global.sewa?.on === true && !isGroupRented(jid)) {
        const early = parseCommand(m.body || '')
        if (!(early.isCmd && SEWA_FREE.has(early.command))) {
            if (early.isCmd) {
                const notices = (global.sewaNotice ||= new Map())
                if (Date.now() - (notices.get(jid) || 0) > 6 * 36e5) {
                    notices.set(jid, Date.now())
                    await m.reply('⛔ Grup ini belum menyewa bot atau masa sewanya sudah habis.\nKetik *' + (early.prefix || primaryPrefix() || '.') + 'sewa* untuk melihat paket dan cara sewa.').catch(() => null)
                }
            }
            return
        }
    }

    if (!isExternal && !isOwner && await ownerGate(sock, m, { isGroup, jid, fromSelf })) return

    if (!isExternal) captureViewOnce(sock, m)
    if (!isExternal) await fiturWatch(sock, m)

    if (isGroup && !isExternal) await groupGuard(sock, m, { isOwner })

    if (isGroup && !isExternal && await runMessageHooks(sock, m, { isOwner, sender })) return

    const grupbotOn = isGroup && !isExternal && isGroupbotOn()
    const grupListed = grupbotOn && isGroupAllowed(jid)
    if (grupbotOn && !grupListed && !isOwner) return

    if (!isOwner && !grupListed && !global.isPublic(platformKey)) return

    if (!isOwner && ((global.chatOnly === 'private' && isGroup) || (global.chatOnly === 'group' && !isGroup))) return

    if (!isOwner && await isUserBanned(sock, m, sender).catch(() => false)) return

    if (isGroup && !isOwner && isChatBanned(jid)) return

    const body = m.body || ''
    const { isCmd, prefix, command, text } = parseCommand(body)

    if (await global.fiturHooks?.blacklist?.(sock, m, { sender, command: isCmd ? command : '', text, isOwner })) return

    if (!isExternal) await afkCheck(sock, m, { skip: isCmd && command === 'afk' })

    const chatType = isGroup ? 'Group' : 'Private'
    const reply = m.reply
    const example = (usage) => sendExample(sock, m, { prefix: isCmd ? prefix : primaryPrefix(), command: ctx.command, usage })

    if (isCmd) await logMessage(true, { sock, m, pushName: m.pushName, number, chatType, jid, prefix, command, text, body, isOwner, isTelegram, platformKey, isGroup })

    const ctx = { sock, text, prefix, command, reply, example, sender, jid, isOwner, isAdmin: false, isPremium: isOwner, body, isCmd }

    if (body && await runDevtools(sock, m, ctx)) return

    if (!isCmd) {
        if (body) {
            logMessage(false, { sock, m, pushName: m.pushName, number, chatType, jid, body, isOwner, isTelegram, platformKey, isGroup }).catch(() => {})
            if (await runSmartTriggers(sock, m, { body, isCmd })) return
            await runPassivePlugins(sock, m, ctx)
        }
        return
    }

    let meta = null
    if (isGroup) {
        try {
            meta = await getMeta(sock, jid)
            ctx.isAdmin = isAdminJid(meta, sender, m.key.participantAlt, m.key.participantPn)
        } catch {
            ctx.isAdmin = false
        }
    }

    ctx.isPremium = isOwner || await isPremiumUser(sock, m, sender, meta).catch(() => false)

    if (selfPriv) ctx.isAdmin = true

    const tgHidden = isTelegram ? telegramHidden() : isDiscord ? discordHidden() : null

    const botMode = isOwner ? null : botModeOn()
    const visiblePlugins = Object.values(global.plugins).filter(pl => !(tgHidden && isTelegramHidden(pl, tgHidden)))
    const allPlugins = botMode ? visiblePlugins.filter(pl => isBotModeAllowed(pl, botMode)) : visiblePlugins

    const direct = allPlugins.filter(pl => matchPlugin(pl, command))
        .sort((a, b) => (Array.isArray(b.command) && b.command[0] === command) - (Array.isArray(a.command) && a.command[0] === command))
    const candidates = direct.length ? direct : allPlugins.filter(pl => matchSub(pl, command))

    if (!candidates.length && isGroup) {
        try { if (await runGroupCustom(sock, m, ctx)) return } catch (e) { console.error('[listgc]', e) }
    }

    if (!candidates.length && botMode) {
        const blocked = visiblePlugins.some(pl => !pl.owner && (matchPlugin(pl, command) || matchSub(pl, command)))
        if (blocked) return reply(`Bot sedang dalam mode *${[].concat(botMode).join(', ')}*. Command ini sedang nonaktif.`)
    }

    for (const plugin of candidates) {

        const routed = direct.length ? routeSub(plugin, command, text) : { command, text }
        ctx.command = routed.command
        ctx.text = routed.text

        const gate = await guardCommand(sock, m, { plugin, command: ctx.command, sender, isOwner: ctx.isOwner, isPremium: ctx.isPremium })
        if (!gate.ok) {
            if (gate.msg) await reply(gate.msg).catch(() => null)
            return
        }

        if (wajibDaftarOn() && !ctx.isOwner && !selfPriv && !isRegisterFree(plugin, command, routed.command)) {
            if (!(await isRegisteredUser(sock, m))) return promptRegister(sock, m, ctx, prefix || primaryPrefix() || '.')
        }

        if (OWNER_ONLY.has(ctx.command) && !ctx.isOwner) return reply(global.mess.owner)
        if (isGroup && ADMIN_ONLY.has(ctx.command) && !ctx.isAdmin && !ctx.isOwner) return reply(global.mess.admin)
        if (plugin.owner && !ctx.isOwner) {
            const ids = [String(sender).split('@')[0], String(await toPN(sock, sender).catch(() => sender)).split('@')[0]]
            if (!hasAkses(ids, ctx.command)) return reply(global.mess.owner)
        }
        if (plugin.premium && !ctx.isPremium) return reply(global.mess.premium)

        if (plugin.admin && !ctx.isAdmin && !ctx.isOwner) return reply(global.mess.admin)
        if (isGroup && !ctx.isAdmin && !ctx.isOwner && isCmdLocked(jid, ctx.command)) return reply(global.mess.admin)
        if (isGroup && plugin.admin) logModCommand(jid, sender, ctx.command, ctx.text)
        if (plugin.group && !isGroup) return reply(global.mess.group)
        if (plugin.private && isGroup) return reply(global.mess.private)

        let bare = null
        if (!ctx.isPremium && !hasInput(m, ctx)) {
            bare = await beginBare({
                sock, m, ctx, plugin, pluginsDir: PLUGINS_DIR,
                getUser: async () => rpgStore().users?.[await toPN(sock, m.sender)] || null,
                save: () => saveDB(global.db)
            }).catch(() => null)
        }

        let refundLimit = null
        if (plugin.limit && !ctx.isPremium) {
            refundLimit = await cekLimit(sock, m, Number(plugin.limit) || 1, ctx)
            if (!refundLimit) { bare?.cancel(); return }
        }

        try {
            recordCommand(ctx.command, sender, m.pushName)
            try { if (isGroup) global.recordGroupCmd?.(jid, ctx.command) } catch { }

            Promise.resolve(global.fiturHooks?.log?.(sock, m, { command: ctx.command, text: ctx.text, sender, isOwner: ctx.isOwner })).catch(() => null)

            const runPlugin = () => cmdStore.run({ command: ctx.command }, () => credCtx.run({ sender, isOwner: ctx.isOwner }, () => plugin(m, ctx)))
            await (bare ? bare.run(runPlugin) : runPlugin())
            await bare?.finish()
        } catch (e) {
            bare?.cancel()
            refundLimit?.()
            console.error(e)
            Promise.resolve(global.reportCmdError?.(sock, m, ctx, e)).catch(() => null)
            await reply(typeof e === 'string' ? e : `🍅 Terjadi error: ${e?.message || String(e)}`).catch(() => null)
        }
        break
    }
}

export const handler = (sock, m) => runWithDevice(m, () => handlerImpl(sock, m))
