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

import path from 'path'
import { SESSION_DIR, recallMessage, syncPlatformCache, sleep, backoffDelay, docStore } from '../../../core/runtime.js'
import chalk from 'chalk'
import * as baileysLib from '@whiskeysockets/baileys'
import { jidDecode, useMultiFileAuthState, fetchLatestBaileysVersion, makeWASocket, makeCacheableSignalKeyStore, DisconnectReason, downloadContentFromMessage } from '@whiskeysockets/baileys'
import fs from 'fs'
import { randomBytes } from 'crypto'
import pino from 'pino'
import { cuteContent } from '../../../security/access-control.js'
import { applyButtonMode } from '../../../core/button-mode.js'
import { warmLid } from '../../../utils/jid.js'
import QRCode from 'qrcode'
import { createRequire as _createRequire } from 'module'
import { execFile as _execFile } from 'child_process'
import { captureViewOnceRaw, serialize } from './serialize.js'
import { replyCardFor, sendReplyCard } from './reply-rich.js'
import { attachHelpers, msgRetryCounterCache, shouldSyncHistoryMessage } from './socket-group.js'
import { getMeta } from './group-guard.js'


const SESSION_ROOT = path.join(SESSION_DIR, 'jadibot')
const RECONNECT_DELAY = 3000
const MAX_RETRY = 20
const PAIRING_TIMEOUT = 90000
const QR_TIMEOUT = 150000
const QR_MAX_IMAGES = 6

const red = (t) => chalk.red(t)
const green = (t) => chalk.hex('#38B6FF')(t)
const blue = (t) => chalk.hex('#B3E0FF')(t)

export const clones = new Map()

function decodeJid(jid) {
    if (!jid) return jid

    if (/:\d+@/.test(jid)) {
        const decoded = jidDecode(jid) || {}
        return (
            (decoded.user &&
                decoded.server &&
                `${decoded.user}@${decoded.server}`) ||
            jid
        )
    }

    return jid
}

function sessionDir(number) {
    return path.join(SESSION_ROOT, String(number))
}

function removeSession(number) {
    try {
        fs.rmSync(sessionDir(number), {
            recursive: true,
            force: true
        })
    } catch {}
}

function isRegistered(number) {
    try {
        const creds = JSON.parse(
            fs.readFileSync(
                path.join(sessionDir(number), 'creds.json'),
                'utf8'
            )
        )

        return !!creds?.registered
    } catch {
        return false
    }
}

export async function startJadibot(numberArg, notify, requester, mode) {
    mode = mode || (numberArg ? 'code' : 'qr')
    if (mode === 'code' && !numberArg) throw new Error('Nomor wajib diisi untuk pairing code.')

    let number = mode === 'qr' ? `qr-${randomBytes(3).toString('hex')}` : String(numberArg)
    const dirName = number

    if (clones.has(number)) {
        throw new Error('Nomor ini sudah punya sesi jadibot yang aktif.')
    }

    const dir = sessionDir(dirName)

    fs.mkdirSync(dir, {
        recursive: true
    })

    const { state, saveCreds } = await useMultiFileAuthState(dir)
    const alreadyPaired = mode === 'code' && isRegistered(number)

    let retry = 0
    let pairingHandled = mode === 'qr' || alreadyPaired
    let stopped = false
    let qrCount = 0
    let lastQrKey = null
    let qrTimer = null
    const scanned = () => !!state.creds?.me?.id

    const entry = {
        sock: null,
        number,
        dir: dirName,
        mode,
        pending: mode === 'qr',
        startedAt: Date.now(),
        requester,
        stop: () => {
            stopped = true
            if (qrTimer) clearTimeout(qrTimer)
        }
    }

    clones.set(number, entry)

    const cancelQr = async (reason) => {
        if (stopped) return
        await notify?.sock
            ?.sendMessage(notify.jid, {
                text: `Jadibot QR dibatalkan: ${reason}.\nUlangi dengan *${notify.prefix || '.'}jadibotqr*`
            })
            .catch(() => null)
        stopJadibot(number).catch(() => null)
    }

    let qrRetry = 0
    if (mode === 'qr') {
        qrTimer = setTimeout(() => {
            if (!stopped && !scanned()) cancelQr('waktu scan habis')
        }, QR_TIMEOUT)
    }

    async function connect() {
        if (stopped) return

        let version
        try { ({ version } = await fetchLatestBaileysVersion()) } catch {}

        const sock = makeWASocket({
            ...(version ? { version } : {}),
            logger: pino({
                level: 'silent'
            }),
            printQRInTerminal: false,
            auth: {
                creds: state.creds,
                keys: makeCacheableSignalKeyStore(
                    state.keys,
                    pino({
                        level: 'silent'
                    })
                )
            },
        browser: baileysLib.Browsers?.ubuntu?.('Chrome') || ['Ubuntu', 'Chrome', '22.04.4'],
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
            getMessage: async (key) => recallMessage(key?.id)
        })

        attachHelpers(sock)

        sock.isJadiBot = true
        sock.jadibotRequester = requester

        entry.sock = sock

        const botSentIds = global.botSentIds ||= new Set()
        const rawSend = sock.sendMessage.bind(sock)

        sock.sendMessage = async (...args) => {
            const card = replyCardFor(sock, args[0], args[1], args[2])
            if (card) {
                const sentCard = await sendReplyCard(sock, args[0], args[1].text, card)
                if (sentCard?.key?.id) botSentIds.add(sentCard.key.id)
                return sentCard
            }
            cuteContent(args[1])
            applyButtonMode(args[1])
            const sent = await rawSend(...args)

            if (sent?.key?.id) {
                botSentIds.add(sent.key.id)

                if (botSentIds.size > 1000) {
                    botSentIds.delete(
                        botSentIds.values().next().value
                    )
                }
            }

            return sent
        }

        sock.ev.on('creds.update', saveCreds)

        const startedAt = Date.now()
        sock.ev.on(
            'messages.upsert',
            async ({ messages, type }) => {
                try {
                    for (const raw of messages || []) captureViewOnceRaw(sock, raw)
                    if (type !== 'notify') return

                    const { handler } = await import('../../../handler.js')

                    for (const raw of messages || []) {
                        if (
                            !raw?.key ||
                            raw.key.remoteJid === 'status@broadcast'
                        ) {
                            continue
                        }

                        const _t = raw.messageTimestamp
                        const _ts = typeof _t === 'number' ? _t : _t?.toNumber ? _t.toNumber() : Number(_t) || 0
                        if (_ts && _ts < Math.floor(startedAt / 1000) - 3) continue

                        try {
                            await warmLid(sock, raw)
                            await handler(sock, serialize(sock, raw))
                        } catch (e) {
                            console.log(
                                red(
                                    `[ JADIBOT ${number} ] handler: ${e.message}`
                                )
                            )
                        }
                    }
                } catch (e) {
                    console.log(
                        red(
                            `[ JADIBOT ${number} ] messages.upsert: ${e.message}`
                        )
                    )
                }
            }
        )

        sock.ev.on(
            'connection.update',
            async (update) => {
                if (clones.get(number)?.sock !== sock) {
                    return
                }

                const {
                    connection,
                    lastDisconnect,
                    qr
                } = update

                if (qr && mode === 'qr' && !scanned() && !stopped) {
                    qrCount++
                    if (qrCount > QR_MAX_IMAGES) {
                        await cancelQr('QR sudah kedaluwarsa')
                        return
                    }

                    try {
                        const png = await QRCode.toBuffer(qr, { type: 'png', scale: 8, margin: 2 })
                        const sent = await notify?.sock?.sendMessage(notify.jid, {
                            image: png,
                            caption:
                                `*[ JADIBOT • QR CODE ]*\n\n` +
                                `Scan dari WhatsApp di nomor tujuan:\n` +
                                `*Setelan > Perangkat Tertaut > Tautkan Perangkat*\n\n` +
                                `QR ${qrCount}/${QR_MAX_IMAGES} — cepat scan, QR berganti tiap beberapa detik.`
                        })
                        if (lastQrKey) {
                            notify?.sock?.sendMessage(notify.jid, { delete: lastQrKey }).catch(() => null)
                        }
                        lastQrKey = sent?.key || null
                    } catch (e) {
                        console.log(red(`[ JADIBOT ${number} ] gagal kirim QR: ${e.message}`))
                        await cancelQr(`gagal membuat gambar QR (${e.message})`)
                        return
                    }
                }

                if (connection === 'open' && mode === 'qr') {
                    if (qrTimer) { clearTimeout(qrTimer); qrTimer = null }
                    if (lastQrKey) {
                        notify?.sock?.sendMessage(notify.jid, { delete: lastQrKey }).catch(() => null)
                        lastQrKey = null
                    }

                    if (number.startsWith('qr-')) {
                        const real = decodeJid(state.creds?.me?.id || sock.user?.id || '')
                            .split('@')[0].split(':')[0]

                        if (real) {
                            const clash = clones.get(real)
                            if (clash && clash !== entry) {
                                await notify?.sock
                                    ?.sendMessage(notify.jid, {
                                        text: `Nomor ${real} sudah punya sesi jadibot aktif, jadi sesi QR ini dibatalkan.`
                                    })
                                    .catch(() => null)
                                entry.stop()
                                try { await sock.logout() } catch {}
                                stopJadibot(number).catch(() => null)
                                return
                            }

                            clones.delete(number)
                            number = real
                            entry.number = real
                            entry.pending = false
                            clones.set(real, entry)
                        }
                    }
                }

                if (
                    !pairingHandled &&
                    !sock.authState.creds.registered
                ) {
                    pairingHandled = true

                    setTimeout(
                        async () => {
                            if (stopped) return

                            try {
                                const code =
                                    await sock.requestPairingCode(
                                        number
                                    )

                                console.log(
                                    green(
                                        `[ JADIBOT ] Kode pairing untuk ${number}: ${code}`
                                    )
                                )

                                await notify?.sock
                                    ?.sendMessage(
                                        notify.jid,
                                        {
                                            text:
                                                `*[ JADIBOT ]*\n\n` +
                                                `Kode pairing untuk *${number}*:\n` +
                                                `*${code}*\n\n` +
                                                `Buka WhatsApp di nomor itu:\n` +
                                                `*Setelan > Perangkat Tertaut > Tautkan Perangkat > Tautkan dengan nomor telepon*\n\n` +
                                                `Kode berlaku sekitar ${PAIRING_TIMEOUT / 1000} detik.`
                                        }
                                    )
                                    .catch(() => null)
                            } catch (e) {
                                await notify?.sock
                                    ?.sendMessage(
                                        notify.jid,
                                        {
                                            text:
                                                `Gagal minta kode pairing untuk ${number}: ${e.message}`
                                        }
                                    )
                                    .catch(() => null)

                                stopJadibot(number).catch(
                                    () => null
                                )
                            }
                        },
                        3000
                    )

                    setTimeout(
                        () => {
                            if (
                                !stopped &&
                                clones.has(number) &&
                                !sock.authState.creds.registered
                            ) {
                                notify?.sock
                                    ?.sendMessage(
                                        notify.jid,
                                        {
                                            text:
                                                `Jadibot ${number} dibatalkan: kode pairing tidak digunakan.`
                                        }
                                    )
                                    .catch(() => null)

                                stopJadibot(number).catch(
                                    () => null
                                )
                            }
                        },
                        PAIRING_TIMEOUT
                    )
                }

                if (connection === 'open') {
                    retry = 0

                    syncPlatformCache(sock).catch(() => {})

                    console.log(
                        green(
                            `[ JADIBOT ] ${number} tersambung`
                        )
                    )

                    await notify?.sock
                        ?.sendMessage(
                            notify.jid,
                            {
                                text:
                                    `Jadibot *${number}* berhasil tersambung.\n` +
                                    `Sekarang bot itu merespon pesan dari nomor itu sendiri, seperti self bot biasa.`
                            }
                        )
                        .catch(() => null)
                }

                if (connection === 'close') {
                    const reason =
                        lastDisconnect?.error?.output?.statusCode

                    if (stopped) return

                    if (mode === 'qr' && !scanned() && reason !== DisconnectReason.loggedOut) {
                        if (reason === DisconnectReason.timedOut || ++qrRetry > 3) {
                            await cancelQr('QR kedaluwarsa, tidak ada yang scan')
                            return
                        }
                    }

                    if (
                        reason === DisconnectReason.loggedOut
                    ) {
                        clones.delete(number)
                        removeSession(dirName)

                        console.log(
                            red(
                                `[ JADIBOT ] ${number} logout, sesi dihapus`
                            )
                        )

                        await notify?.sock
                            ?.sendMessage(
                                notify.jid,
                                {
                                    text:
                                        `Jadibot ${number} logout. Sesinya sudah dihapus.`
                                }
                            )
                            .catch(() => null)

                        return
                    }

                    if (
                        reason === DisconnectReason.connectionReplaced ||
                        reason === DisconnectReason.forbidden
                    ) {
                        clones.delete(number)

                        console.log(
                            red(
                                `[ JADIBOT ] ${number} ditolak WhatsApp (${reason}), dihentikan`
                            )
                        )

                        await notify?.sock
                            ?.sendMessage(
                                notify.jid,
                                {
                                    text:
                                        reason === DisconnectReason.connectionReplaced
                                            ? `Jadibot ${number} dihentikan: sesi dipakai di tempat lain. Matikan yang lain lalu jalankan ulang.`
                                            : `Jadibot ${number} dihentikan: WhatsApp membatasi nomor ini (403).`
                                }
                            )
                            .catch(() => null)

                        return
                    }

                    try { sock.ev.removeAllListeners('connection.update') } catch {}
                    try { sock.ev.removeAllListeners('messages.upsert') } catch {}
                    try { sock.end(undefined) } catch {}

                    const needRestart = reason === DisconnectReason.restartRequired
                    if (!needRestart) retry++

                    if (retry > MAX_RETRY) {
                        clones.delete(number)

                        console.log(
                            red(
                                `[ JADIBOT ] ${number} gagal sambung ulang ${MAX_RETRY}x, dihentikan`
                            )
                        )

                        await notify?.sock
                            ?.sendMessage(
                                notify.jid,
                                {
                                    text:
                                        `Jadibot ${number} dihentikan: gagal sambung ulang berkali-kali.`
                                }
                            )
                            .catch(() => null)

                        return
                    }

                    console.log(
                        blue(
                            `[ JADIBOT ] ${number} putus, sambung ulang (${retry}/${MAX_RETRY})...`
                        )
                    )

                    await sleep(needRestart ? 0 : backoffDelay(retry - 1))
                    if (stopped || !clones.has(number)) return

                    connect().catch(
                        e =>
                            console.log(
                                red(
                                    `[ JADIBOT ] ${number} gagal sambung ulang: ${e.message}`
                                )
                            )
                    )
                }
            }
        )
    }

    try {
        await connect()
    } catch (e) {
        clones.delete(number)
        entry.stop()
        removeSession(dirName)
        throw e
    }

    return entry
}

export async function stopJadibot(number) {
    const entry = clones.get(number)

    if (!entry) {
        throw new Error(
            'Tidak ada sesi jadibot aktif untuk nomor itu.'
        )
    }

    entry.stop()
    clones.delete(number)

    try {
        entry.sock?.ev.removeAllListeners(
            'connection.update'
        )
    } catch {}

    try {
        entry.sock?.ev.removeAllListeners(
            'messages.upsert'
        )
    } catch {}

    try {
        entry.sock?.end(undefined)
    } catch {}

    removeSession(entry.dir || number)

    return true
}

export function listJadibot() {
    return [...clones.values()].map(
        ({
            number,
            startedAt,
            requester,
            mode,
            pending
        }) => ({
            number,
            startedAt,
            requester,
            mode,
            pending: !!pending
        })
    )
}

export const bantu = (() => {

  const _bantuRequire = _createRequire(import.meta.url)
  let FFMPEG = 'ffmpeg'
  try { FFMPEG = _bantuRequire('@ffmpeg-installer/ffmpeg').path || 'ffmpeg' } catch {}
  const TMP = path.join(process.cwd(), 'database', 'tmp')
  const tmpFile = (ext) => { fs.mkdirSync(TMP, { recursive: true }); return path.join(TMP, `tmp_${Date.now()}_${randomBytes(4).toString('hex')}.${ext}`) }
  const rm = (...a) => { for (const f of a) try { fs.unlinkSync(f) } catch {} }

  function kindOf(node, mtype) {
    const mime = String(node.mimetype || '')
    if (mtype === 'documentMessage' || mtype === 'documentWithCaptionMessage') return 'document'
    if (mtype === 'audioMessage' || mime.startsWith('audio/')) return 'audio'
    if (mtype === 'videoMessage' || mime.startsWith('video/')) return 'video'
    if (mtype === 'imageMessage' || mime.startsWith('image/')) return mime === 'image/webp' ? 'sticker' : 'image'
    return null
  }
  function pickNode(m, kinds) {
    const tryNode = (node, mtype) => {
      if (mtype === 'documentWithCaptionMessage') { node = node && node.message && node.message.documentMessage; mtype = 'documentMessage' }
      if (!node || typeof node !== 'object' || !node.mimetype) return null
      const kind = kindOf(node, mtype); if (!kind || !kinds.includes(kind)) return null
      return { kind, node, mime: String(node.mimetype) }
    }
    const qm = m.msg && m.msg.contextInfo && m.msg.contextInfo.quotedMessage
    if (qm) {
      const qt = Object.keys(qm).find(k => k !== 'messageContextInfo' && k !== 'senderKeyDistributionMessage')
      const r = qt && tryNode(qm[qt], qt); if (r) return r
    }
    return tryNode(m.msg, m.mtype)
  }
  async function download(media) {
      const stream = await downloadContentFromMessage(media.node, media.kind === 'sticker' ? 'sticker' : media.kind)
    const chunks = []; for await (const c of stream) chunks.push(c)
    return Buffer.concat(chunks)
  }

  const ff = (args, timeout = 120000) => new Promise((res, rej) => _execFile(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', ...args], { maxBuffer: 1 << 26, timeout }, (e, _o, se) => e ? rej(new Error(String(se || e.message).split('\n').slice(-3).join(' ').trim())) : res()))
  async function runFF(buf, inExt, outExt, args, pre = []) {
    const a = tmpFile(inExt), b = tmpFile(outExt)
    try { fs.writeFileSync(a, buf); await ff([...pre, '-i', a, ...args, b]); return fs.readFileSync(b) } finally { rm(a, b) }
  }

  function hash32(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19) } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0 } }
  function rng(seedStr) { const s = hash32(String(seedStr)); let a = s(), b = s(), c = s(), d = s(); return () => { a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0; let t = (a + b) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0; return (t >>> 0) / 4294967296 } }

  function store(file, fallback) {
    return docStore(String(file).replace(/\.json$/i, ''), fallback)
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

  return { FFMPEG, tmpFile, rm, pickNode, download, ff, runFF, hash32, rng, store, esc }
})()

export function fromSpec(spec) {
    const names = [...new Set([...(spec.cmds || []), ...(spec.alias || [])].map(s => String(s).toLowerCase()))]
    const wantsMeta = /groupMetadata/.test(String(spec.run))

    const handler = async (m, ctx) => {
        const text = ctx.text || ''
        const args = text.split(/\s+/).filter(Boolean)
        const groupMetadata = wantsMeta && m.isGroup ? await getMeta(ctx.sock, m.chat).catch(() => null) : null
        return spec.run({ ...ctx, m, text, args, isGroup: !!m.isGroup, groupMetadata })
    }

    handler.command = names
    handler.tags = [spec.category || 'misc']
    handler.help = spec.cmds || names.slice(0, 1)
    handler.description = spec.desc
    if (spec.as) handler.as = String(spec.as).toLowerCase()
    if (spec.owner) handler.owner = true
    return handler
}
