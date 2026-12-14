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

import crypto from 'crypto'
import fs from 'fs'
import { generateWAMessageFromContent, jidNormalizedUser, generateWAMessage } from '@whiskeysockets/baileys'
import axios from 'axios'
import { sleep } from '../runtime.js'
import mime from 'mime-types'
import path from 'path'
import { downloadBuffer, toWebp, withExif } from './sticker-exif.js'


async function buildStickerPackMessage(sock, list, { packId, name, publisher, description, emojis, cover }) {
    const B = await import('@whiskeysockets/baileys')
    if (typeof B.encryptedStream !== 'function') throw new Error('encryptedStream tidak tersedia di versi Baileys ini')
    if (typeof sock.waUploadToServer !== 'function') throw new Error('waUploadToServer tidak tersedia')
    const hk = B.MEDIA_HKDF_KEY_MAPPING, pm = B.MEDIA_PATH_MAP
    for (const [type, key, mmsPath] of [['sticker-pack', 'Sticker Pack', '/mms/sticker-pack'], ['thumbnail-sticker-pack', 'Sticker Pack Thumbnail', '/mms/thumbnail-sticker-pack']]) {
        try {
            if (hk && !hk[type]) { hk[type] = key; console.log(`[StickerPack] tipe media ${type} didaftarkan manual`) }
            if (pm && !pm[type]) pm[type] = mmsPath
        } catch {}
    }
    const { default: JSZip } = await import('jszip')
    const sharp = (await import('sharp')).default

    const zip = new JSZip()
    const stickersMetadata = list.map((x, i) => {
        const hash = crypto.createHash('sha256').update(x.webp).digest('base64url').slice(0, 24)
        const fileName = `${String(i).padStart(2, '0')}_${hash}.webp`
        zip.file(fileName, x.webp)
        return { fileName, isAnimated: x.isAnimated, isLottie: false, mimetype: 'image/webp', emojis, accessibilityLabel: '' }
    })

    const trayIconFileName = `${packId}.png`
    const trayPng = await sharp(cover).resize(96, 96, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
    zip.file(trayIconFileName, trayPng)
    const zipBuf = await zip.generateAsync({ type: 'nodebuffer', compression: 'STORE' })

    const drop = (enc) => {
        for (const f of [enc?.encFilePath, enc?.originalFilePath]) if (f) fs.promises.unlink(f).catch(() => {})
    }
    const upload = async (enc, mediaType) => {
        try {
            const r = await sock.waUploadToServer(enc.encFilePath, {
                fileEncSha256B64: enc.fileEncSha256.toString('base64'),
                mediaType,
                timeoutMs: 60000
            })
            return { ...enc, directPath: r.directPath }
        } finally {
            drop(enc)
        }
    }

    const packEnc = await B.encryptedStream(zipBuf, 'sticker-pack', {})
    const pack = await upload(packEnc, 'sticker-pack')

    let thumb = null
    try {
        const thumbJpg = await sharp(cover).flatten({ background: '#ffffff' }).resize(252, 252, { fit: 'contain', background: '#ffffff' }).jpeg({ quality: 80 }).toBuffer()
        const tEnc = await B.encryptedStream(thumbJpg, 'thumbnail-sticker-pack', { mediaKey: pack.mediaKey })
        if (Buffer.compare(Buffer.from(tEnc.mediaKey), Buffer.from(pack.mediaKey)) === 0) thumb = await upload(tEnc, 'thumbnail-sticker-pack')
        else drop(tEnc)
    } catch (e) {
        console.log('[StickerPack] thumbnail dilewati:', e?.message || e)
    }

    return {
        stickerPackId: packId,
        name,
        publisher,
        packDescription: description || name,
        stickers: stickersMetadata,
        fileLength: pack.fileLength,
        fileSha256: pack.fileSha256,
        fileEncSha256: pack.fileEncSha256,
        mediaKey: pack.mediaKey,
        directPath: pack.directPath,
        mediaKeyTimestamp: Math.floor(Date.now() / 1000),
        stickerPackSize: pack.fileLength,
        stickerPackOrigin: 2,
        trayIconFileName,
        ...(thumb ? {
            thumbnailDirectPath: thumb.directPath,
            thumbnailSha256: thumb.fileSha256,
            thumbnailEncSha256: thumb.fileEncSha256,
            thumbnailHeight: 252,
            thumbnailWidth: 252,
            imageDataHash: Buffer.from(thumb.fileSha256).toString('base64')
        } : {})
    }
}

export async function sendStickerPack(sock, jid, stickers, quoted, options = {}) {
    if (!stickers?.length) throw new Error('Tidak ada sticker')

    const name = options.name ?? options.packname ?? 'Sticker Pack'
    const publisher = options.publisher ?? options.author ?? global.namebot ?? 'Bot'
    const emojis = options.emojis || ['🎨']

    const list = []
    for (let i = 0; i < stickers.length; i++) {
        try {
            let item = stickers[i]
            if (typeof item === 'string') {
                if (/^https?:\/\//.test(item)) item = await downloadBuffer(item)
                else if (fs.existsSync(item)) item = fs.readFileSync(item)
            }
            if (!Buffer.isBuffer(item) || item.length < 100) continue
            const webp = await toWebp(item)
            const isAnimated = webp.includes('ANIM')
            list.push({ webp, isAnimated })
        } catch (e) {
            console.log(`[StickerPack] sticker ${i + 1} dilewati:`, e.message)
        }
    }
    if (!list.length) throw new Error('Tidak ada sticker yang bisa disiapkan')

    const cover = options.cover && Buffer.isBuffer(options.cover) ? options.cover : list[0].webp

    const errors = []

    try {
        const mPackId = 'Pack_' + crypto.randomBytes(8).toString('hex')
        const content = await buildStickerPackMessage(sock, list.slice(0, 30), {
            packId: mPackId, name, publisher, description: options.description || name, emojis, cover
        })
        const msg = generateWAMessageFromContent(jid, { stickerPackMessage: content }, {
            userJid: jidNormalizedUser(sock.user.id),
            ...(quoted ? { quoted } : {})
        })
        await sock.relayMessage(jid, msg.message, { messageId: msg.key.id })
        return msg
    } catch (e) {
        errors.push(`manual: ${e?.message || e}`)
        console.log('[StickerPack] stickerPackMessage manual gagal:', e?.stack || e?.message || e)
    }

    const packId = options.id || crypto.randomUUID()
    const shapes = [
        (x) => ({ data: x.webp, emojis, accessibilityLabel: '', isAnimated: x.isAnimated, mimetype: 'image/webp' }),
        (x) => ({ sticker: x.webp, emojis, accessibilityLabel: '' }),
        (x) => ({ data: x.webp, sticker: x.webp, emojis, accessibilityLabel: '', isAnimated: x.isAnimated, mimetype: 'image/webp' })
    ]
    let lastErr
    for (const shape of shapes) {
        try {
            return await sock.sendMessage(jid, {
                stickerPack: {
                    packId,
                    name,
                    publisher,
                    description: options.description || '',
                    cover,
                    stickers: list.map(shape)
                }
            }, quoted ? { quoted } : {})
        } catch (e) {
            lastErr = e
            errors.push(`bawaan: ${e?.message || e}`)
            console.log('[StickerPack] gagal kirim pack:', e?.stack || e?.message || e)
        }
    }

    if (options.noFallback) throw lastErr
    console.log('[StickerPack] kirim satuan karena pack gagal:', lastErr?.message)
    if (global.stickerPackDebug !== false) {
        const uniq = [...new Set(errors)].slice(0, 3).join('\n')
        await sock.sendMessage(jid, { text: `⚠️ Sticker pack gagal dibuat, stiker dikirim satuan.\n\n${uniq}` }, quoted ? { quoted } : {}).catch(() => {})
    }
    let last
    for (const x of list) {
        const withMeta = await withExif(x.webp, { packname: name, author: publisher, emojis })
        last = await sock.sendMessage(jid, { sticker: withMeta }, quoted ? { quoted } : {})
    }
    return last
}

export async function sendAlbum(sock, jid, items, opts = {}) {
    const { quoted, headers, delay = 300 } = opts
    const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'

    const list = (items || []).filter(it => it && (it.url || it.buffer)).slice(0, 30)
    if (!list.length) return 0

    const fetchOne = async (it) => {
        if (Buffer.isBuffer(it.buffer)) return it.buffer
        const res = await axios.get(it.url, {
            responseType: 'arraybuffer',
            timeout: 60000,
            headers: { 'User-Agent': UA, ...(headers || {}) },
            maxContentLength: 100 * 1024 * 1024
        })
        return Buffer.from(res.data)
    }

    const bufs = new Array(list.length).fill(null)
    let next = 0
    await Promise.all(Array.from({ length: Math.min(4, list.length) }, async () => {
        while (next < list.length) {
            const i = next++
            try { bufs[i] = await fetchOne(list[i]) }
            catch (e) { console.warn(`[Album] gagal unduh item ${i + 1}:`, e.message) }
        }
    }))

    const ready = list.map((it, i) => ({ it, buf: bufs[i] })).filter(x => x.buf)
    if (!ready.length) throw new Error('Semua media gagal diunduh')

    const firstCaption = list.find(it => it.caption)?.caption || ''
    ready.forEach((x, i) => { x.it = { ...x.it, caption: i === 0 ? (x.it.caption || firstCaption) : (x.it.caption || '') } })

    const contentOf = (it, buf) => it.type === 'video'
        ? { video: buf, mimetype: 'video/mp4', caption: it.caption || '' }
        : { image: buf, caption: it.caption || '' }
    const sendOpts = quoted ? { quoted } : {}

    if (ready.length === 1) {
        await sock.sendMessage(jid, contentOf(ready[0].it, ready[0].buf), sendOpts)
        return 1
    }

    const vidCount = ready.filter(x => x.it.type === 'video').length
    let sent = 0
    try {
        const opener = generateWAMessageFromContent(jid, {
            messageContextInfo: { messageSecret: crypto.randomBytes(32) },
            albumMessage: { expectedImageCount: ready.length - vidCount, expectedVideoCount: vidCount }
        }, {
            userJid: jidNormalizedUser(sock.user.id),
            ...sendOpts,
            upload: sock.waUploadToServer
        })
        await sock.relayMessage(opener.key.remoteJid, opener.message, { messageId: opener.key.id })

        for (const { it, buf } of ready) {
            const msg = await generateWAMessage(opener.key.remoteJid, contentOf(it, buf), { upload: sock.waUploadToServer })
            msg.message.messageContextInfo = {
                messageSecret: crypto.randomBytes(32),
                messageAssociation: { associationType: 1, parentMessageKey: opener.key }
            }
            await sock.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id })
            sent++
            if (delay) await sleep(delay)
        }
    } catch (err) {
        console.warn('[Album] gagal, fallback kirim satuan:', err?.message || err)
        for (let i = sent; i < ready.length; i++) {
            try {
                await sock.sendMessage(jid, contentOf(ready[i].it, ready[i].buf), sendOpts)
                sent++
            } catch (e) { console.warn('[Album] fallback gagal:', e.message) }
        }
    }
    return sent
}

export async function sendMedia(sock, jid, source, caption = '', quoted, options = {}) {
    if (source && typeof source === 'object' && !Buffer.isBuffer(source) &&
        (source.image || source.video || source.audio || source.document)) {
        return sock.sendMessage(jid, source, options.quoted || quoted ? { quoted: options.quoted || quoted } : {})
    }

    let data = source
    let mimetype = options.mimetype || 'application/octet-stream'
    let fileName = options.fileName || 'file'

    if (Buffer.isBuffer(source)) {
    } else if (typeof source === 'string' && /^https?:\/\//.test(source)) {
        data = { url: source }
    } else if (typeof source === 'string' && fs.existsSync(source)) {
        mimetype = options.mimetype || mime.lookup(source) || 'application/octet-stream'
        fileName = options.fileName || path.basename(source)
        data = fs.readFileSync(source)
    } else if (source && typeof source.url === 'string') {
        data = { url: source.url }
    } else {
        throw new Error('Source harus Buffer, URL, path file, { url }, atau payload media')
    }

    const type = options.type || options.mediaType
    const { type: _t, mediaType: _mt, quoted: _q, ...rest } = options
    const captionField = caption != null && caption !== '' ? { caption } : {}
    let payload

    if (type === 'image') payload = { image: data, ...captionField, ...rest }
    else if (type === 'video') payload = { video: data, ...captionField, ...rest }
    else if (type === 'audio') {
        payload = {
            audio: data,
            mimetype: mimetype !== 'application/octet-stream' ? mimetype : 'audio/mpeg',
            ptt: rest.ptt || false,
            ...rest
        }
    } else {
        payload = { document: data, mimetype, fileName, ...captionField, ...rest }
    }

    return sock.sendMessage(jid, payload, { quoted: options.quoted || quoted })
}

export async function sendFileClassic(sock, jid, input, filename = '', caption = '', quoted, ptt = false, options = {}) {
    let buffer
    if (Buffer.isBuffer(input)) buffer = input
    else if (typeof input === 'string' && /^https?:\/\//.test(input)) buffer = await downloadBuffer(input)
    else if (typeof input === 'string' && fs.existsSync(input)) buffer = fs.readFileSync(input)
    else if (typeof input === 'string' && /^data:.*?\/.*?;base64,/i.test(input)) buffer = Buffer.from(input.split(',')[1], 'base64')
    else throw new Error('Input sendFile tidak valid')

    let mimetype = options.mimetype || mime.lookup(filename) || ''
    if (!mimetype) {
        const { fileTypeFromBuffer } = await import('file-type')
        mimetype = (await fileTypeFromBuffer(buffer))?.mime || 'application/octet-stream'
    }

    const { mimetype: _m, asDocument, ...rest } = options
    let payload
    if (asDocument) payload = { document: buffer, mimetype, fileName: filename || 'file', caption }
    else if (mimetype === 'image/webp') payload = { sticker: buffer }
    else if (mimetype.startsWith('image/')) payload = { image: buffer, caption }
    else if (mimetype.startsWith('video/')) payload = { video: buffer, mimetype, caption }
    else if (mimetype.startsWith('audio/')) payload = { audio: buffer, mimetype: ptt ? 'audio/ogg; codecs=opus' : mimetype, ptt: !!ptt }
    else payload = { document: buffer, mimetype, fileName: filename || 'file', caption }

    return sock.sendMessage(jid, { ...payload, ...rest }, { quoted })
}
