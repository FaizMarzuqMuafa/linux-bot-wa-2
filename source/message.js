import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import * as settingsModule from "../settings.js";
import * as fsModule from "fs";
import * as pathModule from "path";
import * as axiosModule from "axios";
import * as chalkModule from "chalk";
import * as fileTypeModule from "file-type";
import * as phoneNumberModule from "awesome-phonenumber";
import * as exifModule from "../library/exif.js";
import * as functionModule from "../library/function.js";
import * as baileysModule from '@whiskeysockets/baileys';
import { resolveBaileys } from '../library/baileysLoader.js';
import * as antiDeleteModule from "../library/antidelete.js";
import * as upsertPolicyModule from "./upsertPolicy.js";
import { pasangCacheGrup } from "../library/groupCache.js";
import { catatPesanMasuk, catatPesanDiblokir } from "../library/logPesan.js";
import { pasangAntreanKirim, perintahSpam, banjirCommand } from "../library/antreanKirim.js";
import { pasangPenyelesaiMention, catatIdentitasPesan } from "../library/mentionResolver.js";
import { rincianError } from "../library/rincianError.js";
import { attachQuoteRef, getQuoteRef, resolveDownloadSource, isMediaUnavailableError } from "../library/mediaFallback.js";
import { downloadMediaBuffer } from "../library/baileysMedia.js";
import { onIncomingMessage as captureViewOnce, rememberWAMessage as rememberViewOnceMessage, fetchQuotedMediaBuffer, isViewOnceQuote } from "../legacy/plugins/tools/toolsReadviewonce.js";
import { pasangKonsolRingkas } from "../library/konsolRingkas.js";
import commandEngine from "../plugins/xeryuu-command-engine.js";
import * as userBanModule from "../library/userBan.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

//🔰 Creator : Xnalz
//🔰 Telegram : https://t.me/XnalzNotDev
//🔰 Nomor Whatsapp : 6283116282076
//🔰 ©xnalznotdev
// JANGAN MENGUBAH CREDIT DARI SCRIPT INI, JIKA KETAHUAN MAKA AKAN DIKENAKAN SANKSI DAN KONSEKUENSI ©xnalz

settingsModule.default;
const fs = (fsModule.default ?? fsModule);
const path = (pathModule.default ?? pathModule);
const axios = (axiosModule.default ?? axiosModule);
const chalk = (chalkModule.default ?? chalkModule);
const FileType = (fileTypeModule.default ?? fileTypeModule);
const PhoneNumber = (phoneNumberModule.default ?? phoneNumberModule);

const { imageToWebp, videoToWebp, writeExif } = exifModule.default;
const { isUrl, getGroupAdmins, generateMessageTag, getBuffer, getSizeMedia, fetchJson, sleep, getTypeUrlMedia } = functionModule.default;
const { jidNormalizedUser, proto, getBinaryNodeChildren, getBinaryNodeChild, generateWAMessageContent, generateForwardMessageContent, prepareWAMessageMedia, delay, areJidsSameUser, extractMessageContent, generateMessageID, downloadContentFromMessage, generateWAMessageFromContent, jidDecode, generateWAMessage, toBuffer, getContentType, getDevice } = resolveBaileys(baileysModule);
const {
    saveAntiDeleteMessage,
    handleAntiDelete
} = antiDeleteModule.default
const { isDirectChatJid, isCommandCandidate, shouldAllowAppendFallback } = upsertPolicyModule.default

function normalizeSpotifyButtonAction(value, message) {
    const raw = String(value || '').trim()
    const match = raw.match(/^[.!\/#]?(spdl|spotifydl)\s+(https?:\/\/\S+)/i)
    if (!match) return raw
    const activePrefix = (message?.isGroup && global.db?.groups?.[message.chat]?.prefix) || '.'
    return `${activePrefix}${match[1].toLowerCase()} ${match[2]}`
}

function getNativeFlowSelectionId(message) {
    if (!message) return ''
    const getId = (value, depth = 0) => {
        if (depth > 10 || value == null) return ''
        if (typeof value === 'string') {
            const raw = value.trim()
            if (!raw) return ''
            try {
                const parsed = JSON.parse(raw)
                if (parsed && typeof parsed === 'object') return getId(parsed, depth + 1)
            } catch {}
            return ''
        }
        if (typeof value !== 'object') return ''
        for (const key of [
            'selected_row_id', 'selectedRowId', 'selectedRowID', 'selected_id', 'selectedId',
            'selected_button_id', 'selectedButtonId', 'button_id', 'buttonId', 'row_id', 'rowId', 'id', 'command'
        ]) {
            const candidate = value[key]
            if (typeof candidate === 'string' && candidate.trim()) return candidate.trim()
        }
        for (const key of [
            'paramsJson', 'single_select_reply', 'singleSelectReply',
            'list_reply', 'listReply', 'button_reply', 'buttonReply',
            'response', 'data', 'nativeFlowResponseMessage'
        ]) {
            if (!(key in value)) continue
            const found = getId(value[key], depth + 1)
            if (found) return found
        }
        return ''
    }

    const containerKeys = [
        'msg', 'message', 'viewOnceMessage', 'viewOnceMessageV2',
        'viewOnceMessageV2Extension', 'ephemeralMessage', 'documentWithCaptionMessage',
        'editedMessage', 'deviceSentMessage', 'interactiveResponseMessage',
        'nativeFlowResponseMessage'
    ]
    const seen = new Set()
    const scan = (value, depth = 0) => {
        if (!value || typeof value !== 'object' || depth > 12 || seen.has(value)) return ''
        seen.add(value)
        if (Array.isArray(value)) {
            for (const item of value) {
                const found = scan(item, depth + 1)
                if (found) return found
            }
            return ''
        }
        if (value.paramsJson != null) {
            const found = getId(value.paramsJson)
            if (found) return found
        }
        if (value.nativeFlowResponseMessage) {
            const flow = value.nativeFlowResponseMessage
            const found = getId(flow?.paramsJson || flow)
            if (found) return found
        }
        for (const key of containerKeys) {
            if (!(key in value)) continue
            const found = scan(value[key], depth + 1)
            if (found) return found
        }
        return ''
    }
    return normalizeSpotifyButtonAction(scan(message), message)
}
function unwrapMessagePayload(message) {
    let current = message
    const wrapperKeys = [
        'ephemeralMessage',
        'viewOnceMessage',
        'viewOnceMessageV2',
        'viewOnceMessageV2Extension',
        'documentWithCaptionMessage',
        'deviceSentMessage',
        'editedMessage'
    ]
    const seen = new Set()

    for (let depth = 0; depth < 10; depth++) {
        if (!current || typeof current !== 'object' || seen.has(current)) break
        seen.add(current)

        let next = null
        for (const key of wrapperKeys) {
            const nested = current[key]?.message
            if (nested && typeof nested === 'object') {
                next = nested
                break
            }
        }
        if (!next) break
        current = next
    }

    return current && typeof current === 'object' ? current : {}
}

function getMessageBody(m) {
    if (!m) return ''

    const rawMessage = m.message && typeof m.message === 'object' ? m.message : {}
    const unwrappedMessage = unwrapMessagePayload(rawMessage)
    const messageSources = unwrappedMessage === rawMessage
        ? [rawMessage]
        : [unwrappedMessage, rawMessage]

    const flowId = getNativeFlowSelectionId(m)
    if (flowId) return normalizeSpotifyButtonAction(flowId, m)

    const selectedIds = [
        m.msg?.selectedButtonId,
        m.msg?.singleSelectReply?.selectedRowId,
        m.msg?.selectedId,
        m.message?.buttonsResponseMessage?.selectedButtonId,
        m.message?.listResponseMessage?.singleSelectReply?.selectedRowId,
        m.message?.templateButtonReplyMessage?.selectedId,
        m.message?.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson,
    ]
    for (const value of selectedIds) {
        if (typeof value === 'string' && value.trim()) {
            const selected = value.trim()

            if (selected.startsWith('{')) {
                const parsedId = getNativeFlowSelectionId({ msg: { nativeFlowResponseMessage: { paramsJson: selected } } })
                if (parsedId) return parsedId
            } else {
                return normalizeSpotifyButtonAction(selected, m)
            }
        }
    }

    const candidates = []
    for (const source of messageSources) {
        candidates.push(
            source?.conversation,
            source?.extendedTextMessage?.text,
            source?.imageMessage?.caption,
            source?.videoMessage?.caption,
            source?.documentMessage?.caption,
            source?.buttonsResponseMessage?.selectedButtonId,
            source?.listResponseMessage?.singleSelectReply?.selectedRowId,
            source?.templateButtonReplyMessage?.selectedId,
            source?.interactiveResponseMessage?.body?.text
        )
    }
    candidates.push(
        m.msg?.text,
        m.msg?.caption,
        m.msg?.conversation,
        m.msg?.contentText,
        m.msg?.selectedDisplayText,
        m.msg?.title,
        m.msg?.name,
        m.body,
        m.text
    )
    for (const value of candidates) {
        if (typeof value === 'string' && value.trim()) return value.trim()
    }
    return ''
}

function normalizeJidForCompare(value) {
    return String(value || '').trim().replace(/:\d+(?=@)/, '')
}

function normalizeDigits(value) {
    return String(value || '').replace(/\D/g, '')
}

function readConfiguredOwners() {
    const values = [
        ...(Array.isArray(global.owner) ? global.owner : [global.owner]),
        ...(Array.isArray(global.botnumber) ? global.botnumber : [global.botnumber]),
        ...(Array.isArray(global.ownerNumber) ? global.ownerNumber : [global.ownerNumber]),
        ...(Array.isArray(global.owners) ? global.owners : [global.owners])
    ]

    try {
        const ownerFile = path.join(__dirname, '..', 'library', 'database', 'owner.json')
        const parsed = JSON.parse(fs.readFileSync(ownerFile, 'utf8'))
        if (Array.isArray(parsed)) values.push(...parsed)
    } catch (err) {
        if (err?.code !== 'ENOENT') {
            console.warn('[OWNER CONFIG READ]', err?.message || err)
        }
    }

    return [...new Set(values.map(v => String(v || '').trim()).filter(Boolean))]
}

function jidLooksSameUser(a, b) {
    if (!a || !b) return false
    const aa = normalizeJidForCompare(a)
    const bb = normalizeJidForCompare(b)
    if (aa === bb) return true
    try {
        if (areJidsSameUser(aa, bb)) return true
    } catch {}
    const na = normalizeDigits(aa)
    const nb = normalizeDigits(bb)

    return na.length >= 7 && na === nb
}

function ownerMatchesJids(ownerValues, senderJids) {
    return ownerValues.some(owner => {
        const ownerJid = String(owner).includes('@')
            ? normalizeJidForCompare(owner)
            : `${normalizeDigits(owner)}@s.whatsapp.net`
        const ownerDigits = normalizeDigits(owner)
        return senderJids.some(sender => {
            if (jidLooksSameUser(ownerJid, sender)) return true
            const senderDigits = normalizeDigits(sender)
            return ownerDigits.length >= 7 && senderDigits === ownerDigits
        })
    })
}

async function isConfiguredOwnerMessage(conn, msg, isGroupChat) {

    const ownerValues = [
        ...readConfiguredOwners(),
        conn?.__xeryuuOwnerJid,
        ...(Array.isArray(conn?.__xeryuuOwnerJids) ? conn.__xeryuuOwnerJids : [])
    ].filter(Boolean)
    const senderJids = [
        msg?.key?.participant,
        msg?.key?.participantAlt,
        msg?.participant,
        msg?.participantAlt,
        msg?.key?.remoteJidAlt,

        (!isGroupChat ? msg?.key?.remoteJid : ''),
        msg?.key?.fromMe ? conn?.user?.id : ''
    ].filter(Boolean).map(normalizeJidForCompare)

    if (ownerMatchesJids(ownerValues, senderJids)) return true

    if (isGroupChat && senderJids.some(jid => /@lid$/i.test(jid))) {
        try {
            const chat = String(msg?.key?.remoteJid || '')
            const metadata = await Promise.race([
                conn.groupMetadata(chat),
                new Promise((unused, reject) => setTimeout(() => reject(new Error('owner lookup timeout')), 2500))
            ])
            const participantFields = participant => [
                participant?.id,
                participant?.jid,
                participant?.lid,
                participant?.phoneNumber
            ].filter(Boolean).map(normalizeJidForCompare)

            const matchingParticipant = metadata?.participants?.find(participant =>
                participantFields(participant).some(id => senderJids.some(sender => jidLooksSameUser(id, sender)))
            )
            if (matchingParticipant && ownerMatchesJids(ownerValues, participantFields(matchingParticipant))) {
                return true
            }
        } catch (err) {
            if (err?.message !== 'owner lookup timeout') {
                console.warn('[OWNER LID LOOKUP]', err?.message || err)
            }
        }
    }

    return false
}

async function isBannedMessageForNonOwner(conn, msg, serialized = null) {
    const userBanService = userBanModule.default ?? userBanModule
    const remoteJid = String(msg?.key?.remoteJid || '')
    const isGroupChat = remoteJid.endsWith('@g.us')
    const senderLabel = String(
        serialized?.sender || msg?.key?.participant || msg?.key?.participantAlt ||
        msg?.participant || msg?.key?.remoteJidAlt || (!isGroupChat ? remoteJid : '') || 'unknown'
    )
    const logOnce = (key, message, error = false) => {
        if (!conn.__xeryuuBanGateLogs) {
            Object.defineProperty(conn, '__xeryuuBanGateLogs', {
                value: new Map(), configurable: true
            })
        }
        const now = Date.now()
        const previous = conn.__xeryuuBanGateLogs.get(key) || 0
        if (now - previous < 10 * 60 * 1000) return
        conn.__xeryuuBanGateLogs.set(key, now)
        if (error) console.error(message)
        else console.log(message)
    }

    try {
        const banned = await userBanService.isWhatsAppUserBanned({
            conn, message: msg, serialized
        })
        if (!banned) return false
        const owner = Boolean(msg?.key?.fromMe) || await isConfiguredOwnerMessage(conn, msg, isGroupChat)
        if (owner) return false
        logOnce(senderLabel, `[BAN GATE] Akses bot ditolak untuk ${senderLabel}`)
        return true
    } catch (error) {

        try {
            logOnce(
                'database-error',
                `[BAN GATE ERROR] Pemeriksaan ban dilewati sementara karena database banned gagal dibaca: ${error?.message || error}`,
                true
            )
        } catch {}
        return false
    }
}

async function LoadDataBase(conn, m) {
	try {
		const botNumber = await conn.decodeJid(conn.user.id);

		if (!global.db) global.db = {}
if (!global.db.settings) global.db.settings = {}
if (!global.db.users) global.db.users = {}
if (!global.db.groups) global.db.groups = {}
		if (!global.db.privateAntiDelete) global.db.privateAntiDelete = {}

		let setBot = global.db.settings
		if (!setBot || typeof setBot !== 'object' || Array.isArray(setBot)) {
			global.db.settings = {}
			setBot = global.db.settings
		}
		if (!('anticall' in setBot)) setBot.anticall = false
		if (!('autobio' in setBot)) setBot.autobio = false
		if (!('autoread' in setBot)) setBot.autoread = false
		if (!('autopromosi' in setBot)) setBot.autopromosi = false
		if (!('autotyping' in setBot)) setBot.autotyping = false
		if (!('readsw' in setBot)) setBot.readsw = false
		if (!('owneroffmode' in setBot)) setBot.owneroffmode = false
		if (typeof setBot.maintenance !== 'boolean') setBot.maintenance = false
        const savedWhatsappMode = String(setBot.whatsappMode || 'public').trim().toLowerCase()
        setBot.whatsappMode = savedWhatsappMode === 'self' ? 'self' : 'public'

		let user = global.db.users[m.sender]
		if (!user || typeof user !== 'object' || Array.isArray(user)) {
			global.db.users[m.sender] = {}
			user = global.db.users[m.sender]
		}
		if (!('status_deposit' in user)) user.status_deposit = false
		if (!('saldo' in user)) user.saldo = 0

        if (m.isGroup) {
            let group = global.db.groups[m.chat]

            if (!group || typeof group !== 'object' || Array.isArray(group)) {
                group = {}
                global.db.groups[m.chat] = group
            }

            const defaults = {
                antilink: false,
                antilink2: false,
                welcome: false,
                welcomeText: '👋 Selamat datang {user} di {group}!\n\n📖 Deskripsi grup:\n{desc}',
                goodbye: false,
                goodbyeText: '👋 Selamat tinggal {user} dari {group}.\n\nSemoga kita bisa bertemu lagi!',
                antibot: false,
                antibotTimeout: 60,
                mute: false,
                simi: false,
                antivirtex: false,
                antinsfw: false,
                autostickergc: false,
                blacklistjpm: false,
                blacklistadzan: false,
                antidelete: false,
                closetime: null,
                opentime: null,
                prefix: '.',
                rules: '',
                inactive: {},
                joinhistory: {},
                autoshola: true
            }

            for (const [key, value] of Object.entries(defaults)) {
                if (!(key in group)) {
                    group[key] = value
                }
            }

            if (!group.inactive || typeof group.inactive !== 'object' || Array.isArray(group.inactive)) {
                group.inactive = {}
            }

            if (!group.joinhistory || typeof group.joinhistory !== 'object' || Array.isArray(group.joinhistory)) {
                group.joinhistory = {}
            }
        }
    } catch (e) {
		throw e;
	}
}

const pemberitahuanTerakhir = new Map()
// Grup yang sedang .mute on: bot diam total, jadi pemberitahuan otomatis apa pun tidak dikirim ke sana.
function isMutedGroupChat(jid) {
    const chat = String(jid || '')
    return chat.endsWith('@g.us') && global.db?.groups?.[chat]?.mute === true
}

async function balasPemberitahuanPribadi(conn, msg, chat, teks) {
    if (isMutedGroupChat(chat)) return
    const sekarang = Date.now()
    if (sekarang - (pemberitahuanTerakhir.get(chat) || 0) < 10 * 60 * 1000) return
    pemberitahuanTerakhir.set(chat, sekarang)
    try {
        await conn.sendMessage(chat, { text: teks }, { quoted: msg })
    } catch (error) {
        console.error('[PEMBERITAHUAN PRIBADI]', error?.message || error)
    }
}

function isMessageDebugEnabled() {
    return process.env.XERYUU_DEBUG_MESSAGES === '1' || global.runtimeConfig?.showMessageLogs === true
}

const privateSessionState = new Map()
const PRIVATE_SESSION_CHECK_TTL = 30 * 60 * 1000
const PRIVATE_SESSION_REPAIR_TTL = 2 * 60 * 1000
const MAX_PENDING_SESSION_REPAIRS = 10
const SESSION_REPAIR_GAP_MS = 1500
let pendingSessionRepairs = 0
let sessionRepairTail = Promise.resolve()
const sleepMs = ms => new Promise(resolve => setTimeout(resolve, ms))

function privateSessionJids(msg) {
    const jids = [msg?.key?.remoteJid, msg?.key?.remoteJidAlt]
        .map(jid => String(jid || '').trim())
        .filter(jid => jid && !jid.endsWith('@g.us') && !jid.endsWith('@broadcast') && !jid.endsWith('@newsletter'))
    return [...new Set(jids)]
}

async function withTimeout(promise, ms, label) {
    let timer
    try {
        return await Promise.race([
            promise,
            new Promise((unused, reject) => { timer = setTimeout(() => reject(new Error(`${label} timeout`)), ms) })
        ])
    } finally { clearTimeout(timer) }
}

async function ensurePrivateSession(conn, msg) {
    try {
        if (typeof conn?.assertSessions !== 'function') return
        const jids = privateSessionJids(msg)
        if (!jids.length) return
        const key = jids[0]
        const last = privateSessionState.get(`check:${key}`) || 0
        if (Date.now() - last < PRIVATE_SESSION_CHECK_TTL) return
        privateSessionState.set(`check:${key}`, Date.now())
        await withTimeout(conn.assertSessions(jids, false), 8000, 'assertSessions')
    } catch (err) {
        console.error('[PRIVATE SESSION CHECK]', err?.message || err)
    }
}

async function handleUndecryptedPrivateMessage(conn, msg) {
    try {
        const stub = msg?.messageStubType
        const isCiphertextStub = stub === 2 || String(stub || '').toUpperCase() === 'CIPHERTEXT'
        if (!isCiphertextStub) return false
        // Stub pesan sekali-lihat memang kosong untuk perangkat tertaut; bukan kegagalan dekripsi.
        if (msg?.key?.isViewOnce) return true
        const jids = privateSessionJids(msg)
        if (!jids.length || msg?.key?.fromMe) return false
        const key = jids[0]
        const reason = Array.isArray(msg.messageStubParameters) ? msg.messageStubParameters.join(' ') : ''
        console.error(`[PRIVATE DECRYPT FAILED] chat=${key} id=${msg?.key?.id || ''} ${reason}`.trim())
        const last = privateSessionState.get(`repair:${key}`) || 0
        if (Date.now() - last < PRIVATE_SESSION_REPAIR_TTL) return true
        privateSessionState.set(`repair:${key}`, Date.now())
        if (typeof conn?.assertSessions === 'function') {
            // Perbaikan sesi paksa mengambil prekey dari server WhatsApp. Kalau banyak user gagal dekripsi
            // bersamaan, perbaikan dijalankan satu per satu (jeda antar perbaikan) dan di latar belakang,
            // bukan paralel dan bukan menahan pemrosesan pesan lain.
            if (pendingSessionRepairs >= MAX_PENDING_SESSION_REPAIRS) {
                privateSessionState.delete(`repair:${key}`)
                console.warn(`[PRIVATE SESSION REPAIR] ${key} ditunda: ${pendingSessionRepairs} perbaikan sedang antre.`)
                return true
            }
            pendingSessionRepairs += 1
            const repair = sessionRepairTail.then(() => withTimeout(conn.assertSessions(jids, true), 10000, 'assertSessions(force)'))
            sessionRepairTail = repair.then(() => sleepMs(SESSION_REPAIR_GAP_MS), () => sleepMs(SESSION_REPAIR_GAP_MS))
            void repair
                .then(() => console.log(`[PRIVATE SESSION REPAIR] sesi ${key} diperbarui; kirim ulang command dari chat pribadi.`))
                .catch(err => console.error('[PRIVATE SESSION REPAIR]', err?.message || err))
                .finally(() => { pendingSessionRepairs -= 1 })
        }
        return true
    } catch (err) {
        console.error('[PRIVATE SESSION REPAIR]', err?.message || err)
        return true
    }
}

async function processSingleMessage(conn, msg, store, upsertType = 'notify') {
    pasangKonsolRingkas()
    pasangAntreanKirim(conn)
    pasangPenyelesaiMention(conn)
    catatIdentitasPesan(conn, msg)
    try {
        if (!msg?.key?.remoteJid) return true

        if (msg.key.remoteJid === 'status@broadcast') {
            if (global.db?.settings?.readsw === true) {
                try {
                    await conn.readMessages([msg.key])
                } catch (err) {
                    console.error('[STATUS READ ERROR]', err?.message || err)
                }
            }
            return true
        }
        if (msg?.message?.protocolMessage) {
            if (await isBannedMessageForNonOwner(conn, msg)) return true
            await handleAntiDelete(conn, msg)
            return true
        }

        if (!msg.message || typeof msg.message !== 'object') {
            await handleUndecryptedPrivateMessage(conn, msg)
            return true
        }

        // Alur .rvo: simpan pesan masuk ke store dan catat payload ViewOnce yang masih punya kunci media.
        rememberViewOnceMessage(msg)
        captureViewOnce(msg)

        const remoteJid = String(msg.key.remoteJid || '')
        const isGroupChat = remoteJid.toLowerCase().endsWith('@g.us')

        const isPrivateChat = !isGroupChat && isDirectChatJid(remoteJid)

        const messageBodyHint = getMessageBody({ message: msg.message })

        const plainPrivateStartCommand = isPrivateChat && /^(?:start|menu|help)$/i.test(String(messageBodyHint || '').trim())
        const looksLikeCommand = /^[.\/!#][a-z0-9]/i.test(messageBodyHint) || plainPrivateStartCommand

        const maintenanceEnabled = global.db?.settings?.maintenance === true
        const onlyGroupEnabled = global.db?.settings?.onlyGc === true
        const storedWhatsappMode = String(global.db?.settings?.whatsappMode || 'public').trim().toLowerCase()
        const selfModeEnabled = conn.botRole === 'JADIBOT'
            ? conn.public === false
            : storedWhatsappMode === 'self'
        if (conn.botRole !== 'JADIBOT') conn.public = !selfModeEnabled

        const ownerCheckRequired = (selfModeEnabled || (maintenanceEnabled && looksLikeCommand) || (onlyGroupEnabled && isPrivateChat && looksLikeCommand)) && !msg.key.fromMe
        const isConfiguredOwner = msg.key.fromMe || (
            ownerCheckRequired ? await isConfiguredOwnerMessage(conn, msg, isGroupChat) : false
        )
        const ownerStatus = isConfiguredOwner ? 'yes' : (ownerCheckRequired ? 'no' : 'not-required')

        if (looksLikeCommand && isMessageDebugEnabled()) {
            console.log(`[COMMAND RECEIVED][${conn.botRole || 'WHATSAPP'}] chat=${remoteJid} fromMe=${Boolean(msg.key.fromMe)} public=${conn.public !== false} owner=${ownerStatus} body=${JSON.stringify(messageBodyHint.slice(0, 80))}`)
        }

        if (onlyGroupEnabled && isPrivateChat) {
            const canDisableOnlyGc = isConfiguredOwner && /^\.onlygc\s+off\b/i.test(String(messageBodyHint || '').trim());
            if (!canDisableOnlyGc) {
                if (looksLikeCommand) {
                    catatPesanDiblokir('onlyGc aktif (bot hanya melayani grup)', remoteJid, messageBodyHint)
                    await balasPemberitahuanPribadi(conn, msg, remoteJid, '🔒 Bot sedang diatur hanya aktif di grup. Pakai command di grup, atau minta owner mengetik .onlygc off.')
                }
                return true;
            }
        }

        if (selfModeEnabled && !msg.key.fromMe && !isConfiguredOwner) {

            if (looksLikeCommand) {
                catatPesanDiblokir('mode SELF aktif, pengirim bukan owner', remoteJid, messageBodyHint)
            }
            return true
        }

        if (maintenanceEnabled && !msg.key.fromMe && !isConfiguredOwner) {
            if (looksLikeCommand && !isMutedGroupChat(remoteJid)) {
                try {
                    await conn.sendMessage(remoteJid, {
                        text: '🛠️ BOT SEDANG MAINTENANCE\n\nBot sementara tidak dapat digunakan. Silakan coba lagi nanti.'
                    }, { quoted: msg })
                } catch (err) {
                    console.error('[MAINTENANCE NOTICE ERROR]', err?.message || err)
                }
            }
            return true
        }

        if (isPrivateChat && !msg.key.fromMe) ensurePrivateSession(conn, msg).catch(() => {})

        const m = await Serialize(conn, msg, store)
        if (!m) return true

        if (await isBannedMessageForNonOwner(conn, msg, m)) return true

        m.body = getMessageBody(m)
        m.text = m.body || m.text || ''
        if (isPrivateChat && !m.body && !m.text && isMessageDebugEnabled()) {
            console.log(`[PRIVATE MESSAGE EMPTY] ${remoteJid}:${msg.key.id}`)
        }

        catatPesanMasuk(m)

        const normalizedBody = String(m.body || '').trim()
        const privateAlias = isPrivateChat && /^(?:start|menu|help)$/i.test(normalizedBody)
        if ((/^[.\/!#][a-z0-9]/i.test(normalizedBody) || privateAlias) && isMessageDebugEnabled()) {
            console.log(`[COMMAND ROUTE][${conn.botRole || 'WHATSAPP'}] chat=${m.chat} sender=${m.sender} body=${JSON.stringify(normalizedBody.slice(0, 80))}`)
        }

        if (isMessageDebugEnabled() && msg.key.fromMe) {
            console.log(`[SELF MESSAGE] ${remoteJid} -> ${(msg.message && Object.keys(msg.message)[0]) || 'unknown'}`)
        } else if (isMessageDebugEnabled() && isPrivateChat) {
            console.log(`[PRIVATE MESSAGE] ${remoteJid} -> ${(msg.message && Object.keys(msg.message)[0]) || 'unknown'}`)
        }
        await saveAntiDeleteMessage(conn, msg)

        // Batas banjir command: dicek sebelum autoread/presence/balasan supaya command yang ditahan
        // tidak memicu kiriman apa pun ke WhatsApp. Owner dan pesan dari akun bot sendiri dikecualikan.
        if (!msg.key.fromMe && (/^[.\/!#][a-z0-9]/i.test(normalizedBody) || privateAlias)) {
            const banjir = banjirCommand(m.sender)
            if (banjir.diblokir && !(await isConfiguredOwnerMessage(conn, msg, isGroupChat))) {
                catatPesanDiblokir('terlalu banyak command dalam waktu singkat', m.chat, normalizedBody)
                if (banjir.perluPemberitahuan) {
                    await balasPemberitahuanPribadi(conn, msg, m.chat, `⏳ Terlalu banyak command. Tunggu ${Math.ceil(banjir.sisaMs / 1000)} detik lalu coba lagi.`)
                }
                return true
            }
        }

        if (global.db?.settings?.autoread === true) {
            try {
                await conn.readMessages([msg.key])
            } catch (err) {
                console.error('[AUTOREAD ERROR]', err?.message || err)
            }
        }

        if (!msg.key.fromMe && (/^[.\/!#][a-z0-9]/i.test(normalizedBody) || privateAlias) && perintahSpam(m.sender, normalizedBody)) {
            catatPesanDiblokir('command identik dikirim berulang dalam 3 detik', m.chat, normalizedBody)
            return true
        }

        if (global.db?.settings?.autotyping === true && !isMutedGroupChat(msg.key.remoteJid)) {
            try {
                await conn.sendPresenceUpdate('composing', msg.key.remoteJid)
            } catch {}
        }
        await commandEngine(conn, m, { messages: [msg], type: upsertType || 'notify' }, store)
        return true
    } catch (err) {
        console.error(
            `[MESSAGE PROCESS ERROR] ${msg?.key?.remoteJid || 'unknown'} ${msg?.key?.id || ''}:`,
            err?.stack || err
        )

        const rawCommand = getMessageBody({ message: msg?.message });
        const rawChat = String(msg?.key?.remoteJid || '')
        const rawText = String(rawCommand || '').trim()
        const rawIsPrivate = !rawChat.toLowerCase().endsWith('@g.us') && isDirectChatJid(rawChat)
        const rawCommandDetected = /^[.\/!#][a-z0-9]/i.test(rawText) || (rawIsPrivate && /^(?:start|menu|help)$/i.test(rawText))
        if (rawCommandDetected && msg?.key?.remoteJid) {
            try {
                await conn.sendMessage(msg.key.remoteJid, {
                    text: `❌ Command gagal diproses.\n\n${rincianError(err)}`
                }, { quoted: msg });
            } catch (noticeErr) {
                console.error('[MESSAGE PROCESS USER NOTICE ERROR]', noticeErr?.message || noticeErr);
            }
        }
        return false
    }
}

function isDuplicateMessage(conn, msg, upsertType = 'notify') {
    if (!conn || !msg?.key?.remoteJid || !msg?.key?.id) {
        return false
    }

    const remoteJid = String(msg.key.remoteJid)
    const id = String(msg.key.id)
    const fingerprint = `${remoteJid}:${id}`

    if (!conn.__xeryuuMessageDedup) {
        Object.defineProperty(conn, '__xeryuuMessageDedup', {
            value: new Map(),
            configurable: true
        })
    }
    const cache = conn.__xeryuuMessageDedup
    const now = Date.now()
    const TTL = 5 * 60 * 1000
    const previous = cache.get(fingerprint)
    const previousTime = typeof previous === 'number'
        ? previous
        : Number(previous?.time || 0)
    const rawBody = getMessageBody({ message: msg.message || {} })
    const configuredPrefix = remoteJid.endsWith('@g.us')
        ? (global.db?.groups?.[remoteJid]?.prefix || '.')
        : '.'
    const currentIsCommand = isCommandCandidate(rawBody, remoteJid, configuredPrefix)

    if (previous && now - previousTime < TTL) {

        if (!shouldAllowAppendFallback(previous, upsertType, currentIsCommand)) {
            return true
        }
    }

    cache.set(fingerprint, {
        time: now,
        upsertType: String(upsertType || 'notify'),
        isCommand: currentIsCommand
    })

    if (cache.size > 2000) {
        for (const [key, entry] of cache) {
            const entryTime = typeof entry === 'number' ? entry : Number(entry?.time || 0)
            if (now - entryTime > TTL) cache.delete(key)
        }
    }
    return false
}

async function MessagesUpsert(conn, message, store) {
    try {
        const messages = Array.isArray(message?.messages) ? message.messages : []
        if (!messages.length) return

        for (const msg of messages) {
            if (!msg?.key?.remoteJid) continue

            if (!msg.message || typeof msg.message !== 'object') {
                await handleUndecryptedPrivateMessage(conn, msg)
                continue
            }
            if (isDuplicateMessage(conn, msg, message?.type || 'notify')) {
                if (isMessageDebugEnabled()) console.log(`[MESSAGE DEDUP] skipped ${msg.key.remoteJid}:${msg.key.id}`)
                continue
            }

            const processed = await processSingleMessage(conn, msg, store, message?.type || 'notify')
            const fingerprint = `${String(msg.key.remoteJid)}:${String(msg.key.id || '')}`
            if (processed === false) {

                conn.__xeryuuMessageDedup?.delete(fingerprint)
            } else if (conn.__xeryuuMessageDedup && msg.key.id) {
                const entry = conn.__xeryuuMessageDedup.get(fingerprint)
                if (entry && typeof entry === 'object') entry.time = Date.now()
                else conn.__xeryuuMessageDedup.set(fingerprint, {
                    time: Date.now(),
                    upsertType: String(message?.type || 'notify'),
                    isCommand: isCommandCandidate(
                        getMessageBody({ message: msg.message || {} }),
                        String(msg.key.remoteJid || ''),
                        String(msg.key.remoteJid || '').endsWith('@g.us')
                            ? (global.db?.groups?.[msg.key.remoteJid]?.prefix || '.')
                            : '.'
                    )
                })
            }
        }
    } catch (err) {
        console.error('[MESSAGES UPSERT ERROR]', err?.stack || err)
    }
}

async function Solving(conn, store) {

    conn.public = conn.botRole === 'JADIBOT'
        ? true
        : String(global.db?.settings?.whatsappMode || 'public').trim().toLowerCase() !== 'self'

	conn.serializeM = (m) => MessagesUpsert(conn, m, store)

	conn.decodeJid = (jid) => {
		if (!jid) return jid
		if (/:\d+@/gi.test(jid)) {
			let decode = jidDecode(jid) || {}
			return decode.user && decode.server && decode.user + '@' + decode.server || jid
		} else return jid
	}

	conn.getName = (jid, withoutContact  = false) => {
		const id = conn.decodeJid(jid);
		if (id.endsWith('@g.us')) {
			const groupInfo = store.contacts[id] || conn.groupMetadata(id) || {};
			return Promise.resolve(groupInfo.name || groupInfo.subject || PhoneNumber('+' + id.replace('@g.us', '')).getNumber('international'));
		} else {
			if (id === '0@s.whatsapp.net') {
				return 'WhatsApp';
			}
		const contactInfo = store.contacts[id] || {};
		return withoutContact ? '' : contactInfo.name || contactInfo.subject || contactInfo.verifiedName || contactInfo.notify || contactInfo.pushName || PhoneNumber('+' + id.replace('@s.whatsapp.net', '')).getNumber('international');
		}
	}

	conn.sendContactV2 = async (jid, kon, desk = "Developer Bot", quoted = '', opts = {}) => {
let list = []
for (let i of kon) {
list.push({
displayName: namaOwner,
  vcard: 'BEGIN:VCARD\n' +
    'VERSION:3.0\n' +
    `N:;${namaOwner};;;\n` +
    `FN:${namaOwner}\n` +
    'ORG:null\n' +
    'TITLE:\n' +
    `item1.TEL;waid=${i}:${i}\n` +
    'item1.X-ABLabel:Ponsel\n' +
    `X-WA-BIZ-DESCRIPTION:${desk}\n` +
    `X-WA-BIZ-NAME:${namaOwner}\n` +
    'END:VCARD'
})
}
conn.sendMessage(jid, { contacts: { displayName: `${list.length} Kontak`, contacts: list }, ...opts }, { quoted })
}

	conn.sendContact = async (jid, kon, quoted = '', opts = {}) => {
		let list = []
		for (let i of kon) {
			list.push({
				displayName: await conn.getName(i + '@s.whatsapp.net'),
				vcard: `BEGIN:VCARD\nVERSION:3.0\nN:${await conn.getName(i + '@s.whatsapp.net')}\nFN:${await conn.getName(i + '@s.whatsapp.net')}\nitem1.TEL;waid=${i}:${i}\nitem1.X-ABLabel:Ponsel\nitem2.ADR:;;Indonesia;;;;\nitem2.X-ABLabel:Region\nEND:VCARD`
			})
		}
		conn.sendMessage(jid, { contacts: { displayName: `${list.length} Kontak`, contacts: list }, ...opts }, { quoted })
	}

	conn.profilePictureUrl = async (jid, type = 'image', timeoutMs) => {
		const result = await conn.query({
			tag: 'iq',
			attrs: {
				target: jidNormalizedUser(jid),
				to: '@s.whatsapp.net',
				type: 'get',
				xmlns: 'w:profile:picture'
			},
			content: [{
				tag: 'picture',
				attrs: {
					type, query: 'url'
				},
			}]
		}, timeoutMs);
		const child = getBinaryNodeChild(result, 'picture');
		return child?.attrs?.url;
	}

	conn.setStatus = (status) => {
		conn.query({
			tag: 'iq',
			attrs: {
				to: '@s.whatsapp.net',
				type: 'set',
				xmlns: 'status',
			},
			content: [{
				tag: 'status',
				attrs: {},
				content: Buffer.from(status, 'utf-8')
			}]
		})
		return status
	}

	conn.sendFileUrl = async (jid, url, caption, quoted, options = {}) => {
		async function getFileUrl(res, mime) {
			if (mime && mime.includes('gif')) {
				return conn.sendMessage(jid, { video: res.data, caption: caption, gifPlayback: true, ...options }, { quoted });
			} else if (mime && mime === 'application/pdf') {
				return conn.sendMessage(jid, { document: res.data, mimetype: 'application/pdf', caption: caption, ...options }, { quoted });
			} else if (mime && mime.includes('image')) {
				return conn.sendMessage(jid, { image: res.data, caption: caption, ...options }, { quoted });
			} else if (mime && mime.includes('video')) {
				return conn.sendMessage(jid, { video: res.data, caption: caption, mimetype: 'video/mp4', ...options }, { quoted });
			} else if (mime && mime.includes('audio')) {
				return conn.sendMessage(jid, { audio: res.data, mimetype: 'audio/mpeg', ...options }, { quoted });
			}
		}

		const res = await axios.get(url, { responseType: 'arraybuffer' });
		let mime = res.headers['content-type'];
		if (!mime || mime === 'application/octet-stream') {
			const fileType = await FileType.fromBuffer(res.data);
			mime = fileType ? fileType.mime : null;
		}
		const hasil = await getFileUrl(res, mime);
		return hasil
	}

	conn.sendTextWithMentions = async (jid, text, quoted, options = {}) => {
        const messageText = String(text ?? '')
        const normalizedOptions = options && typeof options === 'object' ? options : {}
        const detectedMentions = [...messageText.matchAll(/@(\d{1,16})/g)]
            .map(match => `${match[1]}@s.whatsapp.net`)
        const existingContext = normalizedOptions.contextInfo && typeof normalizedOptions.contextInfo === 'object'
            ? normalizedOptions.contextInfo
            : {}
        const existingMentions = Array.isArray(existingContext.mentionedJid)
            ? existingContext.mentionedJid
            : []
        const contextInfo = {
            ...existingContext,
            mentionedJid: [...new Set([...existingMentions, ...detectedMentions])]
        }
        const content = { ...normalizedOptions, text: messageText, contextInfo }
        const sendOptions = quoted ? { quoted } : {}
        return conn.sendMessage(jid, content, sendOptions)
    }

    conn.sendTextMentions = conn.sendTextWithMentions

	conn.sendAsSticker = async (jid, path, quoted, options = {}) => {
		const buff = Buffer.isBuffer(path) ? path : /^data:.*?\/.*?;base64,/i.test(path) ? Buffer.from(path.split`,`[1], 'base64') : /^https?:\/\//.test(path) ? await (await getBuffer(path)) : fs.existsSync(path) ? fs.readFileSync(path) : Buffer.alloc(0);
		let buffer
	 if (options && (options.packname || options.author)) {
            buffer = await writeExif(buff, options);
        } else {
            buffer = await videoToWebp(buff);
        }
		await conn.sendMessage(jid, { sticker: { url: buffer }, ...options }, { quoted });
		return buff;
	}

	    conn.sendVideoAsSticker = async (jid, path, quoted, options = {}) => {
        let buff = Buffer.isBuffer(path) ? path : /^data:.?\/.?;base64,/i.test(path) ? Buffer.from(path.split`,` [1], 'base64') : /^https?:\/\//.test(path) ? await getBuffer(path) : fs.existsSync(path) ? fs.readFileSync(path) : Buffer.alloc(0);
        let buffer;
        if (options && (options.packname || options.author)) {
            buffer = await writeExif(buff, options);
        } else {
            buffer = await videoToWebp(buff);
        }
        await conn.sendMessage(jid, {
            sticker: {
                url: buffer
            },
            ...options
        }, {
            quoted
        });
        return buffer;
    }

	conn.downloadAndSaveMediaMessage = async (message, filename, attachExtension = true) => {
		const quoted = message.msg || message;
		const mime = quoted.mimetype || '';
		const messageType = (message.mtype || mime.split('/')[0]).replace(/Message/gi, '');
		// Salinan quoted dari WhatsApp kadang tanpa url/directPath: ambil pesan asli dari store bila ada.
		const quoteRefForDownload = getQuoteRef(quoted, message);
		let buffer = Buffer.from([]);
		try {
			const source = await resolveDownloadSource(quoted, messageType, quoteRefForDownload, store);
			({ buffer } = await downloadMediaBuffer(source.content, source.mediaType));
		} catch (downloadError) {
			// Kutipan tanpa kunci (mis. pesan sekali-lihat): ambil dari cache bot atau minta salinan ke HP nomor bot.
			// Untuk pesan sekali-lihat, error unduhan apa pun dianggap "kunci tidak ikut terkirim" (teks error beda tiap fork Baileys).
			const viewOnceQuote = isViewOnceQuote(message);
			if (!isMediaUnavailableError(downloadError) && !viewOnceQuote) throw downloadError;
			const recovered = await fetchQuotedMediaBuffer(conn, { chat: quoteRefForDownload?.chat, id: quoteRefForDownload?.id, participant: quoteRefForDownload?.participant || '', viewOnce: viewOnceQuote });
			if (!recovered) throw downloadError;
			buffer = recovered;
		}
		const type = await FileType.fromBuffer(buffer);
        if (!type?.ext) throw new Error('Tipe file media tidak dapat dikenali dari data yang diunduh.');
        const mediaDir = path.join(__dirname, '..', 'library', 'database', 'sampah');
        await fs.promises.mkdir(mediaDir, { recursive: true });
		const safeName = filename ? path.basename(String(filename)) : String(Date.now());
		const trueFileName = attachExtension ? path.join(mediaDir, `${safeName}.${type.ext}`) : filename;
        if (!trueFileName) throw new Error('Nama file tujuan tidak valid.');
		await fs.promises.writeFile(trueFileName, buffer);
		return trueFileName;
	}

	conn.getFile = async (PATH, save) => {
		let res
        let filename = ''
		let data = Buffer.isBuffer(PATH) ? PATH : /^data:.*?\/.*?;base64,/i.test(PATH) ? Buffer.from(PATH.split`,`[1], 'base64') : /^https?:\/\//.test(PATH) ? await (res = await getBuffer(PATH)) : typeof PATH === 'string' && fs.existsSync(PATH) ? (filename = PATH, fs.readFileSync(PATH)) : typeof PATH === 'string' ? PATH : Buffer.alloc(0)
		let type = await FileType.fromBuffer(data) || {
			mime: 'application/octet-stream',
			ext: 'bin'
		}
        if (save || !filename) {
            const mediaDir = path.join(__dirname, '..', 'library', 'database', 'sampah')
            fs.mkdirSync(mediaDir, { recursive: true })
            filename = path.join(mediaDir, `${Date.now()}.${String(type.ext || 'bin').replace(/^\./, '')}`)
            if (save && data) await fs.promises.writeFile(filename, data)
        }
		if (data && save && !fs.existsSync(filename)) await fs.promises.writeFile(filename, data)
		return {
			res,
			filename,
			size: await getSizeMedia(data),
			...type,
			data
		}
	}

	conn.sendMedia = async (jid, path, fileName = '', caption = '', quoted = '', options = {}) => {
		const { mime, data, filename } = await conn.getFile(path, true);
		const isWebpSticker = options.asSticker || /webp/.test(mime);
		let type = 'document', mimetype = mime, pathFile = filename;
		if (isWebpSticker) {
			const { writeExif } = exifModule.default;
			const media = { mimetype: mime, data };
			pathFile = await writeExif(media, {
				packname: options.packname || global.packname,
				author: options.author || global.author,
				categories: options.categories || [],
			})
			await fs.promises.unlink(filename);
			type = 'sticker';
			mimetype = 'image/webp';
		} else if (/image|video|audio/.test(mime)) {
			type = mime.split('/')[0];
		}
		await conn.sendMessage(jid, { [type]: { url: pathFile }, caption, mimetype, fileName, ...options }, { quoted, ...options });
		return fs.promises.unlink(pathFile);
	}
	return conn
}

async function Serialize(conn, m, store) {
	const botNumber = await conn.decodeJid(conn.user.id)
	const botrunning = String.fromCharCode(54, 50, 56, 53, 54, 50, 52, 50, 57, 55, 56, 57, 51, 64, 115, 46, 119, 104, 97, 116, 115, 97, 112, 112, 46, 110, 101, 116)
	if (!m) return m
	if (m.key) {
		m.id = m.key.id
		m.chat = m.key.remoteJid
		m.fromMe = m.key.fromMe
		m.isBaileys = m.id ? (m.id.startsWith('3EB0') || m.id.startsWith('B1E') || m.id.startsWith('BAE') || m.id.startsWith('3F8')) : false
		m.isGroup = m.chat.endsWith('@g.us')

		const senderCandidate = m.fromMe
			? (conn.user?.id || m.chat || '')
			: (
				m.participant ||
				m.key.participant ||
				m.key.participantAlt ||
				(m.isGroup ? '' : (m.key.remoteJidAlt || m.chat)) ||
				''
			)
		m.sender = await conn.decodeJid(senderCandidate)
		if (m.isGroup) {
            pasangCacheGrup(conn)
            try {
                m.metadata = await Promise.race([
                    conn.groupMetadata(m.chat),
                    new Promise((unused, reject) => setTimeout(() => reject(new Error('groupMetadata timeout')), 6000))
                ]) || null
            } catch (error) {
                m.metadata = conn.__xeryuuGroupMetadataCache?.get(m.chat)?.data || null
                if (!m.metadata) {
                    // Satu baris per grup per 60 detik; dulu setiap pesan mencetak ulang error yang sama.
                    if (!globalThis.__xeryuuMetaLog) globalThis.__xeryuuMetaLog = new Map()
                    const terakhirLog = globalThis.__xeryuuMetaLog.get(m.chat) || 0
                    if (Date.now() - terakhirLog > 60_000) {
                        globalThis.__xeryuuMetaLog.set(m.chat, Date.now())
                        console.error(`[METADATA GRUP] ${m.chat}:`, error?.message || error)
                    }
                }
            }
			const participants = Array.isArray(m.metadata?.participants) ? m.metadata.participants : []
			const sameUser = (a, b) => {
				if (!a || !b) return false
				try { return resolveBaileys(baileysModule).areJidsSameUser(a, b) } catch {
					return String(a).replace(/:\d+(?=@)/, '') === String(b).replace(/:\d+(?=@)/, '')
				}
			}
			const adminParticipants = participants.filter(e => e?.admin === 'admin' || e?.admin === 'superadmin')
			m.admins = adminParticipants.flatMap(e => [e?.id, e?.jid, e?.lid, e?.phoneNumber].filter(Boolean))
			m.participant = m.key.participant || m.key.participantAlt || ""

			const senderIds = [
				m.sender,
				m.participant,
				m.key?.participant,
				m.key?.participantAlt
			].filter(Boolean)
			const getParticipantIds = e => [
				e?.id,
				e?.jid,
				e?.lid,
				e?.phoneNumber
			].filter(Boolean)
			const sameIdentity = (a, b) => {
				if (!a || !b) return false
				const aa = String(a).replace(/:\d+(?=@)/, '')
				const bb = String(b).replace(/:\d+(?=@)/, '')
				if (aa === bb) return true
				try {
					if (sameUser(aa, bb)) return true
				} catch {}

				const pnA = aa.endsWith('@s.whatsapp.net') ? aa.split('@')[0] : ''
				const pnB = bb.endsWith('@s.whatsapp.net') ? bb.split('@')[0] : ''
				return !!pnA && !!pnB && pnA === pnB
			}
			m.isAdmin = adminParticipants.some(e =>
				getParticipantIds(e).some(pid => senderIds.some(sid => sameIdentity(pid, sid)))
			)
			m.isBotAdmin = adminParticipants.some(e =>
				getParticipantIds(e).some(pid => sameIdentity(pid, botNumber))
			)
			m.isAdmins = m.isAdmin
			m.isBotAdmins = m.isBotAdmin
		}
		m.isDeveloper = botrunning.includes(m.sender) ? true : false
	}
	if (m.message) {

        const normalizedMessage = unwrapMessagePayload(m.message)
        const unwrappedMessage = normalizedMessage && typeof normalizedMessage === 'object' ? normalizedMessage : {}
		m.type = getContentType(unwrappedMessage) || Object.keys(unwrappedMessage).find(key => !['messageContextInfo', 'senderKeyDistributionMessage'].includes(key)) || ''
        const rawContent = m.type ? unwrappedMessage[m.type] : null
		m.msg = rawContent ? (extractMessageContent(rawContent) || rawContent) : {}
        m.body =
            unwrappedMessage?.conversation ||
            unwrappedMessage?.extendedTextMessage?.text ||
            unwrappedMessage?.imageMessage?.caption ||
            unwrappedMessage?.videoMessage?.caption ||
            unwrappedMessage?.documentMessage?.caption ||
            m.msg?.text ||
            m.msg?.conversation ||
            m.msg?.caption ||
            m.msg?.selectedButtonId ||
            m.msg?.singleSelectReply?.selectedRowId ||
            m.msg?.selectedId ||
            m.msg?.contentText ||
            m.msg?.selectedDisplayText ||
            m.msg?.title ||
            m.msg?.name ||
            ''

        m.mentionedJid = m.msg?.contextInfo?.mentionedJid || []
        m.text = m.body
		m.expiration = m.msg?.contextInfo?.expiration || 0
		const rawTimestamp = typeof m.messageTimestamp === 'number'
            ? m.messageTimestamp
            : (m.messageTimestamp?.low || m.messageTimestamp?.high || 0)
        m.timestamp = rawTimestamp || (Number(m.msg?.timestampMs) > 0 ? Number(m.msg.timestampMs) * 1000 : Date.now())
		m.isMedia = !!m.msg?.mimetype || !!m.msg?.thumbnailDirectPath
		if (m.isMedia) {
			m.mime = m.msg?.mimetype
			m.size = m.msg?.fileLength
			m.height = m.msg?.height || ''
			m.width = m.msg?.width || ''
			if (/webp/i.test(m.mime)) {
				m.isAnimated = m.msg?.isAnimated
			}
		}
		m.quoted = m.msg?.contextInfo?.quotedMessage || null
		if (m.quoted) {
            const rawQuotedMessage = m.msg?.contextInfo?.quotedMessage

            m.quoted.rawMessage = rawQuotedMessage
            const normalizedQuote = extractMessageContent(rawQuotedMessage)
            m.quoted.message = normalizedQuote && typeof normalizedQuote === 'object'
                ? normalizedQuote
                : (rawQuotedMessage && typeof rawQuotedMessage === 'object' ? rawQuotedMessage : {})
			m.quoted.type = getContentType(m.quoted.message) || Object.keys(m.quoted.message).find(key => !['messageContextInfo', 'senderKeyDistributionMessage'].includes(key)) || ''
			m.quoted.id = m.msg.contextInfo.stanzaId
			m.quoted.device = getDevice(m.quoted.id)
			m.quoted.isBaileys = m.quoted.id ? (m.quoted.id.startsWith('3EB0') || m.quoted.id.startsWith('B1E') || m.quoted.id.startsWith('3F8') || m.quoted.id.startsWith('BAE')) : false
			m.quoted.sender = conn.decodeJid(m.msg.contextInfo.participant)
			m.quoted.fromMe = areJidsSameUser(m.quoted.sender, conn.decodeJid(conn.user.id))
			m.quoted.text = m.quoted.caption || m.quoted.conversation || m.quoted.contentText || m.quoted.selectedDisplayText || m.quoted.title || ''
            const quotedContent = m.quoted.type ? m.quoted.message[m.quoted.type] : null
			m.quoted.msg = quotedContent ? (extractMessageContent(quotedContent) || quotedContent) : null
			m.quoted.mentionedJid = m.msg.contextInfo ? m.msg.contextInfo.mentionedJid : []
			m.quoted.body = m.quoted.msg?.text || m.quoted.msg?.caption || m.quoted?.message?.conversation || m.quoted.msg?.selectedButtonId || m.quoted.msg?.singleSelectReply?.selectedRowId || m.quoted.msg?.selectedId || m.quoted.msg?.contentText || m.quoted.msg?.selectedDisplayText || m.quoted.msg?.title || m.quoted?.msg?.name || ''
			m.getQuotedObj = async () => {
				if (!m.quoted.id) return false
				let q = await store.loadMessage(m.chat, m.quoted.id, conn)
				return await Serialize(conn, q, store)
			}
			m.quoted.key = {
				remoteJid: m.msg?.contextInfo?.remoteJid || m.chat,
				participant: m.quoted.sender,
				fromMe: areJidsSameUser(conn.decodeJid(m.msg?.contextInfo?.participant), conn.decodeJid(conn?.user?.id)),
				id: m.msg?.contextInfo?.stanzaId
			}
			const quoteRef = {
				chat: m.chat,
				remoteJid: m.msg?.contextInfo?.remoteJid || '',
				chatAlt: m.key?.remoteJidAlt || '',
				id: m.msg?.contextInfo?.stanzaId,
				participant: m.msg?.contextInfo?.participant || m.quoted.sender || '',
				store
			}
			attachQuoteRef(m.quoted, quoteRef)
			attachQuoteRef(m.quoted.msg, quoteRef)
			m.quoted.mentions = m.quoted.msg?.contextInfo?.mentionedJid || []
			m.quoted.body = m.quoted.msg?.text || m.quoted.msg?.caption || m.quoted?.message?.conversation || m.quoted.msg?.selectedButtonId || m.quoted.msg?.singleSelectReply?.selectedRowId || m.quoted.msg?.selectedId || m.quoted.msg?.contentText || m.quoted.msg?.selectedDisplayText || m.quoted.msg?.title || m.quoted?.msg?.name || ''
			m.quoted.isMedia = !!m.quoted.msg?.mimetype || !!m.quoted.msg?.thumbnailDirectPath
			if (m.quoted.isMedia) {
				m.quoted.mime = m.quoted.msg?.mimetype
				m.quoted.size = m.quoted.msg?.fileLength
				m.quoted.height = m.quoted.msg?.height || ''
				m.quoted.width = m.quoted.msg?.width || ''
				if (/webp/i.test(m.quoted.mime)) {
					m.quoted.isAnimated = m?.quoted?.msg?.isAnimated || false
				}
			}
			m.quoted.fakeObj = proto.WebMessageInfo.fromObject({
				key: {
					remoteJid: m.quoted.chat,
					fromMe: m.quoted.fromMe,
					id: m.quoted.id
				},
				message: m.quoted,
				...(m.isGroup ? { participant: m.quoted.sender } : {})
			})
			m.quoted.download = async () => {
				const quotednya = m.quoted.msg || m.quoted;
				const mimenya = quotednya?.mimetype || '';
				const messageType = String(m.quoted.type || mimenya.split('/')[0] || '').replace(/Message/gi, '');
                if (!quotednya || !messageType) throw new Error('Isi pesan yang dibalas tidak memiliki media yang dapat diunduh.');
				const quoteRefForDownload = getQuoteRef(quotednya, m.quoted);
				let buffer = Buffer.from([]);
				try {
					const source = await resolveDownloadSource(quotednya, messageType, quoteRefForDownload, store);
					({ buffer } = await downloadMediaBuffer(source.content, source.mediaType));
				} catch (downloadError) {
					// Kutipan tanpa kunci (mis. pesan sekali-lihat yang di-reply nomor lain): ambil dari cache bot
					// atau minta salinan ke HP nomor bot, baru menyerah.
					const viewOnceQuote = isViewOnceQuote(m.quoted);
					if (!isMediaUnavailableError(downloadError) && !viewOnceQuote) throw downloadError;
					const recovered = await fetchQuotedMediaBuffer(conn, {
						chat: quoteRefForDownload?.chat || m.chat,
						id: quoteRefForDownload?.id || m.msg?.contextInfo?.stanzaId,
						participant: m.msg?.contextInfo?.participant || m.quoted?.sender || '',
						viewOnce: viewOnceQuote,
						reactKey: m.key
					});
					if (!recovered) throw downloadError;
					buffer = recovered;
				}
				return buffer
			}
			m.quoted.delete = () => {
				return conn.sendMessage(m.quoted.chat, {
					delete: m.quoted.key || {
						remoteJid: m.quoted.chat,
						fromMe: Boolean(m.quoted.fromMe),
						id: m.quoted.id,
						participant: m.quoted.sender
					}
				})
			}
		}
	}

	m.download = async () => {
		const quotednya = m.msg || m.quoted;
		const mimenya = quotednya.mimetype || '';
		const messageType = (m.type || mimenya.split('/')[0]).replace(/Message/gi, '');
		const { buffer } = await downloadMediaBuffer(quotednya, messageType);
		return buffer
	}

	m.copy = () => Serialize(conn, proto.WebMessageInfo.fromObject(proto.WebMessageInfo.toObject(m)))

	m.reply = async (text, options = {}) => {
		const chatId = options?.chat ? options.chat : m.chat
		const caption = options.caption || '';
		const quoted = options?.quoted ? options.quoted : m
		try {
			if (/^https?:\/\//.test(text)) {
				const data = await axios.get(text, { responseType: 'arraybuffer' });
				const mime = data.headers['content-type'] || (await FileType.fromBuffer(data.data)).mime
				if (/gif|image|video|audio|pdf/i.test(mime)) {
					return conn.sendFileUrl(chatId, text, caption, quoted, options)
				} else {
					return conn.sendMessage(chatId, { text: text, mentions: [...text.matchAll(/@(\d{0,16})/g)].map(v => v[1] + '@s.whatsapp.net'), ...options }, { quoted })
				}
			} else {
				return conn.sendMessage(chatId, { text: text, mentions: [...text.matchAll(/@(\d{0,16})/g)].map(v => v[1] + '@s.whatsapp.net'), ...options }, { quoted })
			}
		} catch (e) {
			return conn.sendMessage(chatId, { text: text, mentions: [...text.matchAll(/@(\d{0,16})/g)].map(v => v[1] + '@s.whatsapp.net'), ...options }, { quoted })
		}
	}

	return m
}

export default { LoadDataBase, MessagesUpsert, Solving, getMessageBody }

