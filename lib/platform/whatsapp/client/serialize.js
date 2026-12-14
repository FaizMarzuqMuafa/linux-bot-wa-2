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

import * as baileysLib from '@whiskeysockets/baileys'
import { getContentType, downloadContentFromMessage } from '@whiskeysockets/baileys'
import { sleep, buildContextInfo } from '../../../core/runtime.js'
import pino from 'pino'
import { toJidSync } from '../../../utils/jid.js'
import chalk from 'chalk'
import { sendReplyCard, deniedThumb, isDenyMessage } from './reply-rich.js'
import { rememberName } from './socket-group.js'
import { layersOf } from './group-guard.js'


export const WRAPPER_TYPES = ['documentWithCaptionMessage', 'viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension', 'ephemeralMessage', 'editedMessage', 'botInvokeMessage', 'associatedChildMessage', 'groupMentionedMessage']

function unwrap(message) {
    if (!message) return { mtype: undefined, msg: undefined }

    let mtype = getContentType(message)
    let depth = 0

    while (mtype && WRAPPER_TYPES.includes(mtype) && depth < 5) {
        message = message[mtype]?.message
        mtype = message ? getContentType(message) : undefined
        depth++
    }

    return { mtype, msg: mtype ? message[mtype] : undefined }
}

const mediaTypeOf = (mtype = '') => {
    if (!mtype) return 'document'
    let type = mtype.replace(/Message$/, '').toLowerCase()
    if (!['image', 'video', 'audio', 'sticker'].includes(type)) return 'document'
    return type
}

async function downloadNode(node, tries = 2) {
    if (!node) return null
    const type = mediaTypeOf(node.mtype)
    let lastErr
    for (let i = 0; i < tries; i++) {
        try {
            const stream = await downloadContentFromMessage(node, type)
            const chunks = []
            for await (const chunk of stream) chunks.push(chunk)
            const buf = Buffer.concat(chunks)
            if (buf.length) return buf
            lastErr = new Error('media kosong')
        } catch (e) {
            lastErr = e
        }
        if (i < tries - 1) await sleep(700)
    }
    throw lastErr
}

const VO_TTL = 2 * 60 * 60_000
const VO_MAX_FILE = 25 * 1024 * 1024
const VO_MAX_TOTAL = 64 * 1024 * 1024
const VO_MAX_ITEMS = 40
const voStatus = new Map()
const voNote = (id, t) => { if (!id) return; voStatus.set(id, t); while (voStatus.size > 150) voStatus.delete(voStatus.keys().next().value) }
export const viewOnceStatus = (id) => voStatus.get(id) || null
const voCache = new Map()
const silentLog = pino({ level: 'silent' })

const VIEWONCE_KEYS = ['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension']
export const isViewOnce = (m, layers) => !!m.msg?.viewOnce || layers.some(l => VIEWONCE_KEYS.some(k => l[k]))
let voTotal = 0

function voDrop(id) {
    const e = voCache.get(id)
    if (!e) return
    voTotal -= e.size || 0
    voCache.delete(id)
}

function voPrune() {
    const now = Date.now()
    for (const [id, e] of voCache) if (now - e.at > VO_TTL) voDrop(id)
    while ((voCache.size > VO_MAX_ITEMS || voTotal > VO_MAX_TOTAL) && voCache.size > 1) voDrop(voCache.keys().next().value)
}

async function fetchMedia(sock, node, full) {
    try {
        return await downloadNode(node)
    } catch (e) {
        if (full) {
            try {
                const buf = await baileysLib.downloadMediaMessage(full, 'buffer', {}, { logger: silentLog, reuploadRequest: sock?.updateMediaMessage })
                if (buf?.length) return buf
            } catch {}
        }
        throw e
    }
}

export async function viewOnceGet(id) {
    const e = id && voCache.get(id)
    if (!e) return null
    if (Date.now() - e.at > VO_TTL) { voDrop(id); return null }
    const buf = await e.p
    return buf ? { buf, meta: e.meta } : null
}

async function downloadSmart(sock, id, node, full) {
    const hit = await viewOnceGet(id)
    if (hit) return hit.buf
    return fetchMedia(sock, node, full)
}

export function captureViewOnce(sock, m) {
    try {
        if (!m?.isMedia || m.fromMe || !m.id || voCache.has(m.id)) return
        if (!['imageMessage', 'videoMessage', 'audioMessage'].includes(m.mtype)) return
        if (!isViewOnce(m, layersOf(m.message))) return
        console.log(`[VIEWONCE] masuk ${m.mtype} ${m.id} dari ${m.sender}, mengunduh...`)
        voNote(m.id, 'diterima, sedang/pernah diunduh')
        const len = Number(m.msg?.fileLength?.toString?.() ?? m.msg?.fileLength ?? 0)
        if (len > VO_MAX_FILE) { voNote(m.id, `dilewati: file terlalu besar (${len} byte)`); return }

        const entry = {
            at: Date.now(), size: 0, p: null,
            meta: { mtype: m.mtype, mimetype: m.msg?.mimetype, caption: m.msg?.caption || '', ptt: !!m.msg?.ptt, sender: m.sender }
        }
        entry.p = fetchMedia(sock, { ...m.msg, mtype: m.mtype }, { key: m.key, message: m.message })
            .then(buf => { entry.size = buf.length; voTotal += buf.length; voPrune(); console.log(`[VIEWONCE] tersimpan ${m.id} (${buf.length} byte)`); voNote(m.id, 'tersimpan'); return buf })
            .catch(e => { console.error(`[VIEWONCE] gagal mengunduh saat masuk (${m.id}):`, e?.message || e); voNote(m.id, `unduhan saat masuk GAGAL: ${String(e?.message || e).slice(0, 100)}`); voDrop(m.id); return null })
        voCache.set(m.id, entry)
    } catch (e) {
        console.error('[VIEWONCE] capture error:', e?.message || e)
    }
}

export function captureViewOnceRaw(sock, raw) {
    try {
        if (!raw?.key || !raw.message || raw.key.fromMe || raw.key.remoteJid === 'status@broadcast') return
        const layers = layersOf(raw.message)
        if (!layers.some(l => VIEWONCE_KEYS.some(k => l[k]) || ['imageMessage', 'videoMessage', 'audioMessage'].some(t => l[t]?.viewOnce))) return
        captureViewOnce(sock, serialize(sock, raw))
    } catch (e) {
        console.error('[VIEWONCE] capture raw error:', e?.message || e)
    }
}

function buildQuoted(sock, m, contextInfo) {
    let quotedMessage = contextInfo?.quotedMessage
    if (!quotedMessage) return null

    let { mtype, msg } = unwrap(quotedMessage)
    if (typeof msg === 'string') msg = { text: msg }

    const senderRaw = sock.decodeJid(contextInfo.participant || (m.isGroup ? undefined : (contextInfo.remoteJid || m.chat)))
    let quoted = {
        ...msg,
        mtype,
        id: contextInfo.stanzaId,
        chat: contextInfo.remoteJid || m.chat,
        sender: toJidSync(senderRaw),
        senderRaw,
        mentionedJid: (contextInfo.mentionedJid || []).map(j => toJidSync(j)),
        mentionedRaw: contextInfo.mentionedJid || []
    }
    const selfIds = [sock.user?.id, sock.user?.lid].filter(Boolean).map(j => sock.decodeJid(j))
    quoted.fromMe = selfIds.includes(senderRaw) || selfIds.includes(quoted.sender)
    quoted.isBaileys = quoted.id ? quoted.id.startsWith('BAE5') && quoted.id.length === 16 : false
    quoted.text = msg?.text || msg?.caption || msg?.conversation || msg?.selectedDisplayText || ''
    quoted.isMedia = !!msg?.mimetype
    quoted.raw = quotedMessage
    quoted.download = () => downloadSmart(sock, quoted.id, { ...msg, mtype }, { key: quoted.fakeKey, message: quotedMessage })
    quoted.fakeKey = {
        remoteJid: quoted.chat,
        fromMe: quoted.fromMe,
        id: quoted.id,
        participant: quoted.senderRaw
    }
    quoted.delete = () => sock.sendMessage(quoted.chat, { delete: quoted.fakeKey })

    return quoted
}

const BUTTON_RESPONSE_TYPES = new Set(['interactiveResponseMessage', 'buttonsResponseMessage', 'listResponseMessage', 'templateButtonReplyMessage'])

export function safeJson(v) {
    if (v && typeof v === 'object') return v
    try {
        let out = JSON.parse(v)
        if (typeof out === 'string') out = JSON.parse(out)
        return out && typeof out === 'object' ? out : {}
    } catch { return {} }
}

function buttonReplyInfo(msg, mtype) {
    if (!msg) return { id: '', label: '' }
    try {
        switch (mtype) {
            case 'interactiveResponseMessage': {
                const nf = msg.nativeFlowResponseMessage
                const parsed = safeJson(nf?.paramsJson)
                const label = String(parsed.display_text ?? parsed.title ?? msg.body?.text ?? '')
                const id = parsed.id ?? parsed.selectedId ?? parsed.selected_id ?? parsed.row_id ?? parsed.rowId
                return { id: id != null ? String(id) : '', label }
            }
            case 'buttonsResponseMessage':
                return { id: msg.selectedButtonId || '', label: msg.selectedDisplayText || '' }
            case 'listResponseMessage':
                return { id: msg.singleSelectReply?.selectedRowId || '', label: msg.title || '' }
            case 'templateButtonReplyMessage':
                return { id: msg.selectedId || '', label: msg.selectedDisplayText || '' }
            default:
                return { id: '', label: '' }
        }
    } catch {
        return { id: '', label: '' }
    }
}

const buttonReplyId = (msg, mtype) => {
    const { id, label } = buttonReplyInfo(msg, mtype)
    return id || label
}

const normLabel = (t) => String(t || '').replace(/\s+/g, ' ').trim().toLowerCase()

function quotedButtons(quotedMessage) {
    const list = []
    if (!quotedMessage) return list
    const { mtype, msg } = unwrap(quotedMessage)
    if (!msg) return list
    try {
        if (mtype === 'interactiveMessage') {
            for (const b of msg.nativeFlowMessage?.buttons || []) {
                const p = safeJson(b.buttonParamsJson)
                if (b.name === 'single_select') {
                    for (const sec of p.sections || []) for (const r of sec.rows || []) list.push({ label: r.title, id: r.id || r.title })
                } else if (p.id || p.display_text) {
                    list.push({ label: p.display_text || p.title, id: p.id })
                }
            }
        } else if (mtype === 'buttonsMessage') {
            for (const b of msg.buttons || []) list.push({ label: b.buttonText?.displayText, id: b.buttonId })
        } else if (mtype === 'templateMessage') {
            const t = msg.hydratedTemplate || msg.hydratedFourRowTemplate || msg.fourRowTemplate
            for (const b of t?.hydratedButtons || []) {
                const q = b.quickReplyButton
                if (q) list.push({ label: q.displayText, id: q.id })
            }
        } else if (mtype === 'listMessage') {
            for (const sec of msg.sections || []) for (const r of sec.rows || []) list.push({ label: r.title, id: r.rowId })
        }
    } catch {}
    return list.filter(b => b.label && b.id)
}

const sentButtonStore = new Map()
export function rememberButtons(messageId, buttons) {
    if (!messageId) return
    sentButtonStore.set(messageId, buttons)
    if (sentButtonStore.size > 500) sentButtonStore.delete(sentButtonStore.keys().next().value)
}

function resolveButtonFromQuote(contextInfo, label) {
    const want = normLabel(label)
    if (!want || !contextInfo) return ''
    const pools = [quotedButtons(contextInfo.quotedMessage), sentButtonStore.get(contextInfo.stanzaId) || []]
    for (const pool of pools) {
        const hit = pool.find(b => normLabel(b.label) === want || String(b.id) === String(label))
        if (hit) return String(hit.id)
    }
    return ''
}

export const isIosId = (id) => /^3A.{18}$/.test(String(id || ''))
const iosChats = new Map()
export const chatIsIos = (jid) => iosChats.get(jid) === true

export const _rcEnabled = () => global.replyCardOn !== false && process.env.REPLY_CARD !== 'off'

export function serialize(sock, rawMsg) {
    let m = rawMsg
    if (!m || !m.key) return m

    m.id = m.key.id
    m.isBaileys = m.id?.startsWith('BAE5') && m.id.length === 16
    m.chat = m.key.remoteJid
    m.fromMe = m.key.fromMe
    m.isGroup = m.chat?.endsWith('@g.us')
    m.isNewsletter = m.chat?.endsWith('@newsletter')
    m.senderRaw = sock.decodeJid(m.fromMe ? sock.user.id : (m.key.participant || m.chat))
    m.sender = toJidSync(m.senderRaw, m.isGroup ? m.key.participantAlt : m.key.remoteJidAlt)
    m.senderLid = m.senderRaw !== m.sender ? m.senderRaw : null
    m.chatPn = (!m.isGroup && !m.isNewsletter) ? toJidSync(m.chat, m.key.remoteJidAlt) : m.chat
    if (m.pushName && !m.fromMe) rememberName(m.pushName, m.senderRaw, m.sender, m.key?.participantAlt, m.key?.remoteJidAlt)
    m.pushName = m.pushName || 'Unknown'

    if (m.chat && !m.isGroup && !m.isNewsletter && m.chat !== 'status@broadcast' && !m.isBaileys) {
        iosChats.set(m.chat, isIosId(m.id))
        if (iosChats.size > 2000) iosChats.delete(iosChats.keys().next().value)
    }

    if (!m.message) return m

    const unwrapped = unwrap(m.message)
    m.mtype = unwrapped.mtype
    m.msg = unwrapped.msg

    let contextInfo =
        m.msg?.contextInfo ||
        m.message?.extendedTextMessage?.contextInfo ||
        m.message?.imageMessage?.contextInfo ||
        m.message?.videoMessage?.contextInfo ||
        null

    m.mentionedRaw = contextInfo?.mentionedJid || []
    m.mentionedJid = m.mentionedRaw.map(j => toJidSync(j))
    m.quoted = buildQuoted(sock, m, contextInfo)
    if (m.quoted) {
        m.quoted.forwardable = {
            key: { remoteJid: m.quoted.chat, id: m.quoted.id, participant: m.quoted.sender },
            message: contextInfo.quotedMessage
        }
    }

    m.body =
        m.message.conversation ||
        m.msg?.text ||
        m.msg?.caption ||
        buttonReplyId(m.msg, m.mtype) ||
        ''

    if (!m.fromMe && contextInfo?.quotedMessage) {
        const isBtnType = BUTTON_RESPONSE_TYPES.has(m.mtype)
        const info = isBtnType ? buttonReplyInfo(m.msg, m.mtype) : { id: '', label: m.body }
        if (!info.id) {
            const id = resolveButtonFromQuote(contextInfo, info.label || m.body)
            if (id) { m.body = id; m.isButtonReply = true }
        } else {
            m.isButtonReply = true
        }
    }
    if (!m.body && !m.fromMe && BUTTON_RESPONSE_TYPES.has(m.mtype)) {
        console.log(chalk.hex('#FFB3D1')(`[ BUTTON ] balasan tombol tidak terbaca (${m.mtype}): ${JSON.stringify(m.msg || {}).slice(0, 300)}`))
    }

    m.text = m.body
    m.isMedia = !!m.msg?.mimetype
    m.download = m.isMedia ? () => downloadSmart(sock, m.id, { ...m.msg, mtype: m.mtype }, { key: m.key, message: m.message }) : null

    m.reply = (text, options = {}, extraOptions = {}) => {
        options = { ...(options || {}), ...(extraOptions || {}) }
        let { thumbnail, title, description, sourceUrl, largerThumbnail, forward, ...content } = options

        if (!thumbnail && isDenyMessage(text)) thumbnail = deniedThumb() || undefined

        if (Buffer.isBuffer(text)) {
            const contextInfo = buildContextInfo({ forward, thumbnail, title, description, sourceUrl, largerThumbnail })
            const payload = Object.keys(contextInfo).length
                ? { ...content, contextInfo: { ...content.contextInfo, ...contextInfo } }
                : content
            return sock.sendMessage(m.chat, { document: text, ...payload }, { quoted: m })
        }

        if (_rcEnabled() && !m.isNewsletter && !m.isTelegram && text !== null && typeof text !== 'object') {
            return sendReplyCard(sock, m.chat, text, {
                quoted: m,
                mentions: content.mentions,
                contextInfo: content.contextInfo,
                title,
                description,
                sourceUrl,
                thumbnail,
            })
        }

        const contextInfo = buildContextInfo({ forward, thumbnail, title, description, sourceUrl, largerThumbnail })
        const payload = Object.keys(contextInfo).length
            ? { ...content, contextInfo: { ...content.contextInfo, ...contextInfo } }
            : content
        return sock.sendMessage(m.chat, { text, ...payload }, { quoted: m })
    }

    return m
}
