/**
 * Read View-Once (terintegrasi di koneksi utama bot)
 * Base     : @whiskeysockets/baileys (cantarelllaa)
 * modified : hamm
 *
 * Follow   : https://whatsapp.com/channel/0029VbBhZWdGJP8HlbGaE63Q
 * Note     : jangan hapus wm plis hargai, aku juga pengen terkenal 🥺
 * Author   : Nimzz
 */

'use strict'

import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const baileys = require('@whiskeysockets/baileys')

const {
  downloadMediaMessage,
  downloadContentFromMessage,
  getUrlFromDirectPath,
  normalizeMessageContent,
  jidNormalizedUser
} = baileys

const PLUGIN_NAME = 'RVO'

const SNAPSHOT_LIMIT = 600
const SNAPSHOT_TTL = 30 * 60 * 1000 // 30 menit
const RECENT_FALLBACK_WINDOW = 5 * 60 * 1000 // 5 menit

const VIEW_ONCE_KEYS = [
  'viewOnceMessage',
  'viewOnceMessageV2',
  'viewOnceMessageV2Extension'
]

const TRANSPARENT_KEYS = [
  'ephemeralMessage',
  'deviceSentMessage',
  'documentWithCaptionMessage',
  'editedMessage',
  'associatedChildMessage',
  'botForwardedMessage'
]

const MEDIA_KEYS = [
  'imageMessage',
  'videoMessage',
  'audioMessage',
  'documentMessage',
  'stickerMessage'
]

const silentLogger = {
  level: 'silent',
  trace() {},
  debug() {},
  info() {},
  warn() {},
  error() {},
  fatal() {},
  child() { return this }
}

// State global aman berbasis Symbol.for agar tidak bertabrakan & tetap konsisten saat plugin reload
const stateKey = Symbol.for('xeryuu.rvo.main.connection')
const state = globalThis[stateKey] || (globalThis[stateKey] = {
  sock: null,
  active: false,
  connectionState: 'idle', // 'idle' | 'connecting' | 'open' | 'close'
  attachedSockets: new WeakSet(),
  cleanupInterval: null,
  byMessageId: new Map(), // composite key: `${chat}::${id}` -> entry
  byIdIndex: new Map(),   // id -> Set<compositeKey>
  recentMedia: []
})

// =============================================================================
// INTEGRASI LIFECYCLE DENGAN KONEKSI UTAMA (TANPA SOCKET KEDUA)
// =============================================================================

function attachToMainSocket(sock) {
  if (!sock || typeof sock !== 'object') return false
  if (state.attachedSockets.has(sock)) {
    state.sock = sock
    return false
  }
  state.attachedSockets.add(sock)
  state.sock = sock
  state.connectionState = 'connecting'
  state.active = false
  return true
}

function setMainConnectionState(status, sock = null) {
  if (sock) {
    state.sock = sock
  }

  if (status === 'connecting') {
    state.connectionState = 'connecting'
    state.active = false
    return
  }

  if (status === 'open') {
    const wasActive = state.active
    state.connectionState = 'open'
    state.active = true
    if (!wasActive) {
      console.log(`[${PLUGIN_NAME}] RVO aktif menggunakan koneksi utama.`)
    }
    return
  }

  if (status === 'close') {
    state.connectionState = 'close'
    state.active = false
    if (!sock || state.sock === sock) {
      state.sock = null
    }
  }
}

function onIncomingMessage(msg) {
  // Ikuti lifecycle koneksi utama: hanya proses saat koneksi utama aktif ('open')
  if (!state.active || state.connectionState !== 'open') return false
  try {
    return cacheIncomingViewOnce(msg)
  } catch {
    return false
  }
}

// =============================================================================
// UTILITAS JID & BUFFER
// =============================================================================

function normalizeChatJid(jid) {
  if (!jid) return ''
  const str = String(jid).trim()
  try {
    if (typeof jidNormalizedUser === 'function') {
      return jidNormalizedUser(str)
    }
  } catch {}
  return str.replace(/:\d+@/, '@')
}

function makeCacheKey(chat, msgId) {
  return `${normalizeChatJid(chat)}::${String(msgId || '')}`
}

function toBuffer(value) {
  if (!value) return null
  if (Buffer.isBuffer(value)) return value
  if (value instanceof Uint8Array) return Buffer.from(value)
  if (ArrayBuffer.isView(value)) return Buffer.from(value.buffer, value.byteOffset, value.byteLength)
  if (value instanceof ArrayBuffer) return Buffer.from(value)
  if (typeof value === 'object') {
    if (value.type === 'Buffer' && Array.isArray(value.data)) {
      return Buffer.from(value.data)
    }
    const keys = Object.keys(value)
    if (keys.length > 0 && keys.every(k => /^\d+$/.test(k))) {
      const arr = new Uint8Array(keys.length)
      for (let i = 0; i < keys.length; i++) arr[i] = value[i]
      return Buffer.from(arr)
    }
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    try {
      const buf = Buffer.from(trimmed, 'base64')
      return buf.length > 0 ? buf : null
    } catch {}
  }
  return null
}

// =============================================================================
// DETEKSI MEDIA & VIEW ONCE
// =============================================================================

function getMediaNode(content) {
  if (!content || typeof content !== 'object') return null
  for (const key of MEDIA_KEYS) {
    const media = content[key]
    if (media && typeof media === 'object') return { type: key, media }
  }
  return null
}

function findAnyMedia(input, depth = 0) {
  if (!input || typeof input !== 'object' || depth > 12) return null
  const direct = getMediaNode(input)
  if (direct) return direct
  for (const value of Object.values(input)) {
    if (!value || typeof value !== 'object') continue
    const next = value.message && typeof value.message === 'object' ? value.message : value
    const found = findAnyMedia(next, depth + 1)
    if (found) return found
  }
  return null
}

function findViewOnce(input, depth = 0, trail = []) {
  if (!input || typeof input !== 'object' || depth > 12) return null

  for (const key of VIEW_ONCE_KEYS) {
    const wrapper = input[key]
    if (wrapper?.message && typeof wrapper.message === 'object') {
      const inner = wrapper.message
      return {
        viewOnce: true,
        content: inner,
        path: [...trail, key],
        media: getMediaNode(inner) || findAnyMedia(inner)
      }
    }
  }

  if (input.viewOnce === true) {
    return {
      viewOnce: true,
      content: input,
      path: trail,
      media: getMediaNode(input) || findAnyMedia(input)
    }
  }

  for (const key of MEDIA_KEYS) {
    const media = input[key]
    if (media && typeof media === 'object' && media.viewOnce === true) {
      return {
        viewOnce: true,
        content: input,
        path: [...trail, key],
        media: { type: key, media }
      }
    }
  }

  for (const key of TRANSPARENT_KEYS) {
    const wrapper = input[key]
    if (wrapper?.message && typeof wrapper.message === 'object') {
      const found = findViewOnce(wrapper.message, depth + 1, [...trail, key])
      if (found) return found
    }
  }

  for (const [key, value] of Object.entries(input)) {
    if (!value || typeof value !== 'object' || VIEW_ONCE_KEYS.includes(key)) continue
    if (key.endsWith('Message') && value.message && typeof value.message === 'object') {
      const found = findViewOnce(value.message, depth + 1, [...trail, key])
      if (found) return found
    }
  }

  return null
}

function hasDownloadableMediaInfo(mediaNode) {
  const media = mediaNode?.media
  if (!media || typeof media !== 'object') return false
  const hasKey = Boolean(toBuffer(media.mediaKey)?.length)
  const hasLocation = Boolean(
    (typeof media.directPath === 'string' && media.directPath.trim().length > 0) ||
    (typeof media.url === 'string' && media.url.trim().length > 0)
  )
  return hasKey || hasLocation
}

// =============================================================================
// SISTEM CACHE VIEW ONCE (SNAPSHOT_LIMIT = 600, TTL = 30 MENIT)
// =============================================================================

function deleteCacheKey(cacheKey) {
  const entry = state.byMessageId.get(cacheKey)
  state.byMessageId.delete(cacheKey)
  if (entry?.id && state.byIdIndex.has(entry.id)) {
    const set = state.byIdIndex.get(entry.id)
    set.delete(cacheKey)
    if (set.size === 0) state.byIdIndex.delete(entry.id)
  }
}

function trimCache() {
  const now = Date.now()
  for (const [cacheKey, entry] of state.byMessageId.entries()) {
    if (now - entry.time >= SNAPSHOT_TTL) {
      deleteCacheKey(cacheKey)
    }
  }
  while (state.byMessageId.size > SNAPSHOT_LIMIT) {
    const oldestKey = state.byMessageId.keys().next().value
    if (oldestKey === undefined) break
    deleteCacheKey(oldestKey)
  }
  state.recentMedia = state.recentMedia.filter(item => now - item.time < SNAPSHOT_TTL)
  if (state.recentMedia.length > SNAPSHOT_LIMIT) {
    state.recentMedia.splice(0, state.recentMedia.length - SNAPSHOT_LIMIT)
  }
}

function cacheIncomingViewOnce(msg) {
  const msgId = msg?.key?.id
  if (!msgId || !msg?.message) return false

  const found = findViewOnce(msg.message)
  if (!found) return false

  const media = found.media || findAnyMedia(found.content)
  if (!hasDownloadableMediaInfo(media)) return false

  const chatJid = normalizeChatJid(msg.key?.remoteJid || msg.chat || '')
  const cacheKey = makeCacheKey(chatJid, msgId)

  const entry = {
    time: Date.now(),
    id: msgId,
    chat: chatJid,
    message: msg,
    found: { ...found, media }
  }

  if (state.byMessageId.has(cacheKey)) {
    deleteCacheKey(cacheKey)
  }
  state.byMessageId.set(cacheKey, entry)
  if (!state.byIdIndex.has(msgId)) {
    state.byIdIndex.set(msgId, new Set())
  }
  state.byIdIndex.get(msgId).add(cacheKey)

  state.recentMedia.push(entry)
  trimCache()
  return true
}

function lookupCacheByChatAndId(chatJid, targetId) {
  if (!targetId) return null
  const normalizedChat = normalizeChatJid(chatJid)

  // 1. Cocokkan persis berdasarkan Chat JID + Message ID
  if (normalizedChat) {
    const exactKey = makeCacheKey(normalizedChat, targetId)
    if (state.byMessageId.has(exactKey)) {
      return state.byMessageId.get(exactKey)
    }
  }

  // 2. Fallback lookup index dengan tetap memverifikasi Chat JID
  const keySet = state.byIdIndex.get(targetId)
  if (!keySet || keySet.size === 0) return null

  if (!normalizedChat && keySet.size === 1) {
    const onlyKey = keySet.values().next().value
    return state.byMessageId.get(onlyKey) || null
  }

  if (normalizedChat) {
    const bareTarget = normalizedChat.split('@')[0]
    for (const k of keySet) {
      const entry = state.byMessageId.get(k)
      if (!entry) continue
      const entryBare = entry.chat.split('@')[0]
      if (entry.chat === normalizedChat || (bareTarget && entryBare === bareTarget && entry.chat.endsWith('@g.us') === normalizedChat.endsWith('@g.us'))) {
        return entry
      }
    }
  }

  return null
}

if (!state.cleanupInterval) {
  state.cleanupInterval = setInterval(trimCache, 5 * 60 * 1000)
  if (typeof state.cleanupInterval.unref === 'function') {
    state.cleanupInterval.unref()
  }
}

// =============================================================================
// UNWRAP QUOTED MESSAGE (KOMPATIBEL DENGAN OBJEK PESAN BOT)
// =============================================================================

function extractContextInfo(m) {
  if (!m || typeof m !== 'object') return null
  if (m.msg?.contextInfo?.stanzaId || m.msg?.contextInfo?.quotedMessage) {
    return m.msg.contextInfo
  }
  const normalized = (typeof normalizeMessageContent === 'function' && m.message)
    ? normalizeMessageContent(m.message)
    : m.message
  if (normalized && typeof normalized === 'object') {
    for (const val of Object.values(normalized)) {
      if (val && typeof val === 'object' && (val.contextInfo?.stanzaId || val.contextInfo?.quotedMessage)) {
        return val.contextInfo
      }
    }
  }
  return null
}

function getQuotedWAMessage(quoted, m) {
  if (quoted?.fakeObj?.message) return quoted.fakeObj
  if (quoted?.key && quoted?.message && !quoted?.mtype) return quoted
  if (quoted?.msg?.fakeObj?.message) return quoted.msg.fakeObj
  if (quoted?.quoted?.fakeObj?.message) return quoted.quoted.fakeObj

  const ctx = extractContextInfo(m)
  if (ctx?.quotedMessage) {
    const chatJid = m?.chat || m?.key?.remoteJid || quoted?.key?.remoteJid || ''
    return {
      key: {
        remoteJid: chatJid,
        id: ctx.stanzaId || quoted?.key?.id || quoted?.id,
        fromMe: Boolean(quoted?.key?.fromMe),
        ...(ctx.participant ? { participant: ctx.participant } : {})
      },
      message: ctx.quotedMessage
    }
  }

  if (quoted?.mtype) {
    return {
      key: quoted.key || { remoteJid: m?.chat || '', id: quoted.id },
      message: { [quoted.mtype]: quoted.msg || quoted }
    }
  }

  return null
}

function getQuotedKey(quoted, wam, m) {
  if (quoted?.key?.id) return quoted.key
  if (wam?.key?.id) return wam.key
  if (quoted?.fakeObj?.key?.id) return quoted.fakeObj.key
  const ctx = extractContextInfo(m)
  if (ctx?.stanzaId) {
    return {
      remoteJid: m?.chat || m?.key?.remoteJid || '',
      id: ctx.stanzaId,
      ...(ctx.participant ? { participant: ctx.participant } : {})
    }
  }
  return quoted?.key || wam?.key || null
}

function buildQuotedContentCandidates(quoted, wam, m) {
  const candidates = []
  const ctx = extractContextInfo(m)
  if (ctx?.quotedMessage) candidates.push(ctx.quotedMessage)
  if (wam?.message) candidates.push(wam.message)
  if (quoted?.message) candidates.push(quoted.message)
  if (quoted?.mtype && quoted?.msg) candidates.push({ [quoted.mtype]: quoted.msg })
  if (quoted?.mtype) candidates.push({ [quoted.mtype]: quoted })
  if (quoted?.msg && typeof quoted.msg === 'object') candidates.push(quoted.msg)
  if (quoted && typeof quoted === 'object') candidates.push(quoted)
  return candidates
}

function unwrapQuoted(quoted, wam, m = null) {
  trimCache()
  const key = getQuotedKey(quoted, wam, m)
  const targetId = key?.id || quoted?.id || extractContextInfo(m)?.stanzaId
  const chatJid = normalizeChatJid(key?.remoteJid || m?.chat || m?.key?.remoteJid || quoted?.chat || '')

  // 1. Cari di cache utama berdasarkan Chat JID & Message ID
  if (targetId) {
    const cached = lookupCacheByChatAndId(chatJid, targetId)
    if (cached) {
      return { message: cached.message, found: cached.found, source: 'main-socket-cache' }
    }
  }

  const candidates = buildQuotedContentCandidates(quoted, wam, m)
  let directFound = null
  let directContent = null

  for (const cand of candidates) {
    const found = findViewOnce(cand)
    if (found) {
      directFound = found
      directContent = cand
      break
    }
  }

  // 2. Jika payload quoted adalah ViewOnce yang lengkap, gunakan langsung
  if (directFound && hasDownloadableMediaInfo(directFound.media)) {
    return {
      message: wam || { key: key || {}, message: directContent },
      found: directFound,
      source: 'quoted'
    }
  }

  // 3. Fallback ke recentMedia jika quoted adalah stub ViewOnce atau payload tidak lengkap
  const isStubOrIncomplete = Boolean(
    directFound ||
    (quoted?.mtype && VIEW_ONCE_KEYS.includes(quoted.mtype)) ||
    (quoted && !directFound && !findAnyMedia(directContent || wam?.message || quoted))
  )

  if (isStubOrIncomplete && state.recentMedia.length > 0) {
    const cutoff = Date.now() - RECENT_FALLBACK_WINDOW
    for (let i = state.recentMedia.length - 1; i >= 0; i--) {
      const item = state.recentMedia[i]
      if (item.time < cutoff) break
      if (!chatJid || item.chat === chatJid) {
        return { message: item.message, found: item.found, source: 'main-recent' }
      }
    }
  }

  // 4. Jika directFound ada meski tanpa mediaKey/path (akan ditangani error handling mediaKey kosong)
  if (directFound) {
    return {
      message: wam || { key: key || {}, message: directContent },
      found: directFound,
      source: 'quoted'
    }
  }

  return null
}

// =============================================================================
// DOWNLOAD & NORMALISASI MEDIA
// =============================================================================

function inferMediaType(type) {
  return String(type || '').replace(/Message$/, '')
}

function normalizeMediaForDownload(media) {
  const cloned = { ...media }
  for (const field of ['mediaKey', 'fileSha256', 'fileEncSha256', 'jpegThumbnail']) {
    if (cloned[field]) {
      const buf = toBuffer(cloned[field])
      if (buf) cloned[field] = buf
    }
  }
  // downloadMediaMessage pada Baileys ini mensyaratkan field `url`; turunkan dari directPath bila kosong
  if (!cloned.url && typeof cloned.directPath === 'string' && cloned.directPath.trim()) {
    cloned.url = typeof getUrlFromDirectPath === 'function'
      ? getUrlFromDirectPath(cloned.directPath)
      : `https://mmg.whatsapp.net${cloned.directPath.startsWith('/') ? '' : '/'}${cloned.directPath}`
  }
  return cloned
}

async function streamToBuffer(stream) {
  const chunks = []
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

async function downloadMedia(client, message, mediaNode, deps = {}) {
  const dlMediaMsg = deps.downloadMediaMessage || downloadMediaMessage
  const dlContent = deps.downloadContentFromMessage || downloadContentFromMessage
  const mediaType = inferMediaType(mediaNode.type)
  const cleanMedia = normalizeMediaForDownload(mediaNode.media)

  if (!cleanMedia.mediaKey || !Buffer.isBuffer(cleanMedia.mediaKey) || cleanMedia.mediaKey.length === 0) {
    throw new Error('MediaKey kosong atau tidak valid untuk mendekripsi media.')
  }

  const synthetic = {
    key: message?.key || {},
    message: { [mediaNode.type]: cleanMedia }
  }

  const activeSock = client || state.sock
  let firstError = null

  if (typeof dlMediaMsg === 'function') {
    try {
      const buf = await dlMediaMsg(
        synthetic,
        'buffer',
        {},
        {
          logger: activeSock?.logger || silentLogger,
          reuploadRequest: typeof activeSock?.updateMediaMessage === 'function'
            ? activeSock.updateMediaMessage.bind(activeSock)
            : undefined
        }
      )
      if (Buffer.isBuffer(buf) && buf.length > 0) return buf
      throw new Error('Hasil downloadMediaMessage kosong.')
    } catch (err) {
      firstError = err
    }
  }

  if (typeof dlContent === 'function') {
    try {
      const stream = await dlContent(cleanMedia, mediaType)
      const buf = await streamToBuffer(stream)
      if (Buffer.isBuffer(buf) && buf.length > 0) return buf
      throw new Error('Hasil downloadContentFromMessage kosong.')
    } catch (secondError) {
      if (firstError) secondError.cause = firstError
      throw secondError
    }
  }

  throw firstError || new Error('API download media tidak tersedia pada package Baileys.')
}

// =============================================================================
// PENGIRIMAN ULANG MEDIA HASIL RECOVERY (VIA KONEKSI UTAMA)
// =============================================================================

function getFileName(media, type) {
  if (media?.fileName) return media.fileName
  const ext = {
    imageMessage: 'jpg',
    videoMessage: 'mp4',
    audioMessage: 'mp3',
    documentMessage: 'bin',
    stickerMessage: 'webp'
  }[type] || 'bin'
  return `view-once.${ext}`
}

async function sendRecovered(client, chat, mediaNode, buffer, quotedMessage, m, replyFn) {
  const { type, media } = mediaNode
  const caption = media?.caption || ''
  const mimetype = media?.mimetype || ({
    imageMessage: 'image/jpeg',
    videoMessage: 'video/mp4',
    audioMessage: 'audio/mpeg',
    stickerMessage: 'image/webp'
  }[type] || 'application/octet-stream')

  const targetQuote = quotedMessage?.key?.id ? quotedMessage : (m?.key ? m : null)
  const options = targetQuote ? { quoted: targetQuote } : {}

  if (type === 'imageMessage') {
    return client.sendMessage(chat, { image: buffer, caption, mimetype }, options)
  }
  if (type === 'videoMessage') {
    return client.sendMessage(chat, { video: buffer, caption, mimetype }, options)
  }
  if (type === 'audioMessage') {
    return client.sendMessage(chat, {
      audio: buffer,
      mimetype,
      ptt: Boolean(media?.ptt)
    }, options)
  }
  if (type === 'stickerMessage') {
    return client.sendMessage(chat, { sticker: buffer }, options)
  }
  if (type === 'documentMessage') {
    return client.sendMessage(chat, {
      document: buffer,
      mimetype,
      fileName: getFileName(media, type),
      caption
    }, options)
  }

  return replyFn('🚩 Tipe media ViewOnce ini belum didukung.')
}

function getMainRvoStatusText() {
  if (state.active && state.connectionState === 'open') return 'aktif (koneksi utama)'
  if (state.connectionState === 'connecting') return 'menunggu koneksi utama terbuka'
  if (state.connectionState === 'close') return 'terjeda (koneksi utama terputus)'
  return 'siap (menunggu pesan ViewOnce baru)'
}

// =============================================================================
// STORE PESAN & FALLBACK PENCARIAN PESAN ASLI
// =============================================================================

const MESSAGE_STORE_LIMIT = 2000
const messageStore = new Map() // id -> { message, key, raw, jids:Set }

const jidAliases = (list) => {
  const set = new Set()
  for (const j of list || []) {
    if (!j) continue
    const s = String(j)
    set.add(s)
    set.add(s.split(':')[0].split('@')[0])
  }
  return set
}

function rememberWAMessage(message) {
  try {
    const id = message?.key?.id
    if (!id || !message.message) return
    messageStore.delete(id)
    messageStore.set(id, {
      message: message.message,
      key: message.key,
      raw: message,
      jids: jidAliases([message.key.remoteJid, message.key.remoteJidAlt, message.key.participant])
    })
    while (messageStore.size > MESSAGE_STORE_LIMIT) {
      messageStore.delete(messageStore.keys().next().value)
    }
  } catch {}
}

// Cari pesan asli dari store lokal, store bawaan socket, lalu getMessage socket.
async function findOriginalMessage(stanzaId, chat, sock) {
  if (!stanzaId) return null

  const fromMem = messageStore.get(stanzaId)
  if (fromMem) return fromMem.message || fromMem.raw?.message || fromMem

  const sockStore = sock?.store || globalThis.store
  if (sockStore) {
    try {
      if (chat && typeof sockStore.loadMessage === 'function') {
        const loaded = await sockStore.loadMessage(chat, stanzaId)
        if (loaded?.message) return loaded.message
      }
      if (chat && sockStore.messages?.[chat]?.get) {
        const direct = sockStore.messages[chat].get(stanzaId)
        if (direct?.message) return direct.message
      }
      if (sockStore.messages) {
        for (const chatEntry of Object.values(sockStore.messages)) {
          let found = null
          if (typeof chatEntry?.get === 'function') {
            found = chatEntry.get(stanzaId)
          } else if (Array.isArray(chatEntry)) {
            found = chatEntry.find((m) => m?.key?.id === stanzaId)
          }
          if (found?.message) return found.message
        }
      }
    } catch {}
  }

  if (typeof sock?.getMessage === 'function') {
    try {
      const sockMsg = await sock.getMessage({ remoteJid: chat, id: stanzaId })
      if (sockMsg) return sockMsg
    } catch {}
  }

  return null
}

async function lookupStoreFallback(stanzaId, chatId, client) {
  if (!stanzaId) return null
  try {
    const rawMsg = await findOriginalMessage(stanzaId, chatId, client)
    if (!rawMsg || typeof rawMsg !== 'object') return null
    const content = rawMsg.message && typeof rawMsg.message === 'object' ? rawMsg.message : rawMsg
    const found = findViewOnce(content)
    if (!found) return null
    const media = found.media || findAnyMedia(found.content)
    if (!hasDownloadableMediaInfo(media)) return null
    return {
      message: rawMsg.key ? rawMsg : { key: { remoteJid: chatId, id: stanzaId }, message: content },
      found: { ...found, media },
      source: 'store'
    }
  } catch {
    return null
  }
}

// =============================================================================
// HANDLER COMMAND
// =============================================================================

async function handler(m, extra = {}) {
  const client = extra.conn || extra.sock || state.sock
  const chatId = (m && m.chat) || extra.from || m?.key?.remoteJid || ''
  const usedPrefix = extra.usedPrefix || extra.prefix || '.'
  const cmdName = extra.command || 'rvo'
  const reply = extra.reply

  const sendReply = async (text) => {
    if (typeof reply === 'function') return reply(text)
    if (m && typeof m.reply === 'function') return m.reply(text)
    return client.sendMessage(chatId, { text }, m?.key ? { quoted: m } : {})
  }

  try {
    const ctxInfo = extractContextInfo(m)
    const quoted = m?.quoted || (ctxInfo?.quotedMessage ? {
      key: {
        remoteJid: chatId,
        id: ctxInfo.stanzaId,
        ...(ctxInfo.participant ? { participant: ctxInfo.participant } : {})
      },
      message: ctxInfo.quotedMessage
    } : null)

    if (!quoted && !ctxInfo?.stanzaId) {
      return await sendReply(`Reply pesan ViewOnce yang ingin dibaca.\n\nContoh: ${usedPrefix}${cmdName}`)
    }

    const wam = getQuotedWAMessage(quoted, m)
    const quotedKey = getQuotedKey(quoted, wam, m)
    const targetId = quotedKey?.id || quoted?.id || ctxInfo?.stanzaId

    let recovered = unwrapQuoted(quoted, wam, m)

    // Fallback ke store pesan utama jika belum ada di cache RVO atau mediaKey kosong
    if ((!recovered || !toBuffer(recovered?.found?.media?.media?.mediaKey)?.length) && targetId) {
      const fromStore = await lookupStoreFallback(targetId, chatId, client)
      if (fromStore) {
        recovered = fromStore
      }
    }

    if (!recovered) {
      const statusText = getMainRvoStatusText()
      return await sendReply(
        `🚩 Pesan bukan ViewOnce atau belum tertangkap cache.\n` +
        `Status RVO: *${statusText}*`
      )
    }

    const mediaNode = recovered.found.media || getMediaNode(recovered.found.content) || findAnyMedia(recovered.found.content)
    if (!mediaNode) {
      const textContent = recovered.found.content?.conversation ||
        recovered.found.content?.extendedTextMessage?.text
      if (textContent) return await sendReply(String(textContent))
      return await sendReply('🚩 Payload ViewOnce ditemukan, tetapi tipe medianya tidak dikenali.')
    }

    const hasKey = Boolean(toBuffer(mediaNode.media?.mediaKey)?.length)
    if (!hasKey) {
      const statusText = getMainRvoStatusText()
      return await sendReply(
        `🚩 MediaKey kosong. Status RVO: *${statusText}*.\n` +
        `Pastikan pesan ViewOnce dikirim saat bot sudah online agar payload aslinya terekam di cache.`
      )
    }

    if (!mediaNode.media?.directPath && !mediaNode.media?.url) {
      return await sendReply('🚩 DirectPath dan URL media tidak tersedia. Media kemungkinan sudah kedaluwarsa.')
    }

    await sendReply('✨ _Sedang mengambil pesan ViewOnce..._')

    const buffer = await downloadMedia(client, recovered.message, mediaNode)
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new Error('Hasil download media kosong.')
    }

    await sendRecovered(client, chatId, mediaNode, buffer, wam, m, sendReply)
  } catch (error) {
    console.error(`[${PLUGIN_NAME}]`, error)
    return await sendReply(`🚩 Gagal membaca ViewOnce!\n\n${error?.message || error}`)
  }
}

Object.defineProperty(handler, 'name', { value: 'RVO - Read View Once', configurable: true })
handler.command = /^(?:rvo|rvo2|readviewonce|readviewonce2|readvo|bukavo|lihatvo|viewonce|vv|vo|read)$/i
handler.help = ['rvo', 'rvo2', 'vv', 'vo', 'readviewonce']
handler.tags = ['tools']
handler.category = 'tools'
handler.desc = 'Membaca kembali media ViewOnce (gambar, video, audio, dokumen, stiker) melalui koneksi utama'
handler.usage = '(reply pesan ViewOnce)'

// Apakah pesan yang di-reply berisi payload ViewOnce (dipakai jalur unduh kutipan di source/message.js).
function isViewOnceQuote(quoted) {
  if (!quoted || typeof quoted !== 'object') return false
  try {
    const raw = quoted.rawMessage || quoted._rawMessage || {}
    if (VIEW_ONCE_KEYS.some(key => raw[key] || quoted[key])) return true
    if (quoted.msg?.viewOnce === true) return true
    if (/viewonce/i.test(String(quoted.type || quoted.mtype || ''))) return true
    return Boolean(findViewOnce(quoted.message || raw))
  } catch {
    return false
  }
}

// Ambil buffer media dari pesan ViewOnce yang di-reply: cache koneksi utama dulu, lalu store pesan.
async function fetchQuotedMediaBuffer(sock, { chat, id } = {}) {
  try {
    if (!id) return null
    const chatJid = normalizeChatJid(chat)
    const recovered = lookupCacheByChatAndId(chatJid, id) || await lookupStoreFallback(id, chatJid, sock)
    if (!recovered) return null
    const mediaNode = recovered.found.media || findAnyMedia(recovered.found.content)
    if (!mediaNode || !toBuffer(mediaNode.media?.mediaKey)?.length) return null
    if (!mediaNode.media?.directPath && !mediaNode.media?.url) return null
    const buffer = await downloadMedia(sock, recovered.message, mediaNode)
    return Buffer.isBuffer(buffer) && buffer.length ? buffer : null
  } catch {
    return null
  }
}

export {
  attachToMainSocket,
  setMainConnectionState,
  onIncomingMessage,
  rememberWAMessage,
  fetchQuotedMediaBuffer,
  isViewOnceQuote
}

export default handler
