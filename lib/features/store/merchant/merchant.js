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

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import QRCode from 'qrcode'
import { saveDB } from '../../../core/runtime.js'
import { logIncoming } from '../payment/ledger.js'
import { renderStruk, qrisCity } from '../receipt/receipt.js'
import { fetchScriptZip } from './url-file.js'
import { thumbImage } from '../../../utils/thumb-source.js'

export const cfg = () => {
    const c = global.toko?.gateway || {}
    return {
        url: String(c.url || '').trim().replace(/\/+$/, ''),
        token: String(c.token || '').trim(),
        ttlMin: Number(c.ttlMin) > 0 ? Number(c.ttlMin) : 15,
        graceMin: Number(c.graceMin) >= 0 ? Number(c.graceMin) : 45,
        pollSec: Number(c.pollSec) >= 3 ? Number(c.pollSec) : 8,
        idlePollSec: Number(c.idlePollSec) >= 10 ? Number(c.idlePollSec) : 30,
        notifyIncoming: c.notifyIncoming !== false,
        donateMax: Number(c.donateMax) > 0 ? Number(c.donateMax) : 10_000_000,
        donateChannel: String(c.donateChannel || global.saluran?.id || '').trim(),
        storeName: c.storeName || 'Toko Digital Store Iyan',
        storeAddress: String(c.storeAddress || '').trim(),
        storeCity: String(c.storeCity || '').trim(),
        storePhone: String(c.storePhone || '').trim()
    }
}
export const gwReady = () => { const c = cfg(); return !!(c.url && c.token) }

const GW_RETRY_MS = 60_000
const GW_NOTIFY_MS = 10 * 60_000
const gwFail = (global.__merchantGwFail ||= { at: 0, msg: '', notifiedAt: 0 })
export const gwDown = () => Date.now() - gwFail.at < GW_RETRY_MS
export const gwUsable = () => gwReady() && !gwDown()
export const gwMarkOk = () => { gwFail.at = 0; gwFail.msg = '' }
export function gwMarkFail(e) {
    gwFail.at = Date.now()
    gwFail.msg = scrub(e?.message || String(e))
    if (Date.now() - gwFail.notifiedAt > GW_NOTIFY_MS) {
        gwFail.notifiedAt = Date.now()
        Promise.resolve(notifyOwners({
            text: `⚠️ *Gateway QRIS otomatis bermasalah*\n\n${gwFail.msg}\n\nSementara bot memakai *mode manual* (QRIS statis + bukti bayar). Cek url/token di global.toko.gateway (config.js), lalu ketik .merchantcek.`,
            buttons: [quick('🩺 Cek Gateway', '.merchantcek')]
        })).catch(() => null)
    }
}
export const gwLastError = () => gwFail.msg

export function scrub(text) {
    let out = String(text ?? '')
    const { url, token } = cfg()
    const secrets = new Set()
    if (token) secrets.add(token)
    if (url) {
        secrets.add(url)
        try { secrets.add(new URL(url).host) } catch {  }
    }
    for (const x of [...secrets].filter(Boolean).sort((a, b) => b.length - a.length)) out = out.split(x).join('[disembunyikan]')
    return out
}

export const ACTIVE = new Set(['pending', 'waiting'])
export const STATUS = {
    pending: '⏳ Menunggu pembayaran',
    waiting: '🕐 Menunggu konfirmasi owner',
    done: '✅ Selesai',
    rejected: '❌ Ditolak',
    cancelled: '🚫 Dibatalkan',
    expired: '⌛ Kedaluwarsa'
}
const SETTLED = new Set(['SETTLEMENT', 'CAPTURE'])
const SKEW_MS = 90_000
const UNIQUE_MAX = 99

export const rp = (n) => `Rp ${Number(n).toLocaleString('id-ID')}`
export const tagOf = (jid) => String(jid || '').split('@')[0].split(':')[0]
export const wib = (ts) => new Date(ts).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
export const isTg = (jid) => /@telegram$/.test(String(jid || ''))
export const isDc = (jid) => /@discord$/.test(String(jid || ''))
const waSockNow = () => (global.sock && global.sock !== global.tgSock && global.sock !== global.dcSock ? global.sock : null)
export const sockFor = (jid) => (isTg(jid) ? global.tgSock : isDc(jid) ? global.dcSock : waSockNow())

export const quick = (text, id) => ({ type: 'reply', text, id })
export const pick = (text, sections) => ({ type: 'list', text, sections })
export const row = (title, id, description = '') => ({ title, id, description })
export const copyBtn = (text, code) => ({ type: 'copy', text, code: String(code) })

function buttonsAsText(buttons = []) {
    const lines = []
    for (const b of buttons) {
        if (b.type === 'list') for (const s of b.sections || []) for (const r of s.rows || []) lines.push(`▢ ${r.id} — ${r.title}`)
        else if (b.type === 'reply') lines.push(`▢ ${b.id} — ${b.text}`)
        else if (b.type === 'copy') lines.push(`📋 ${b.text}: ${b.code}`)
        else if (b.type === 'url') lines.push(`🔗 ${b.text}: ${b.url}`)
    }
    return lines.join('\n')
}

export const storeThumb = () => thumbImage('store')

const CAPTION_LIMIT = 3000

export function thumbify(content) {
    const img = storeThumb()
    if (!img || !content || typeof content.text !== 'string') return content
    if (content.image || content.video || content.audio || content.document || content.sticker) return content
    if (content.text.length > CAPTION_LIMIT) return content
    const { text, ...rest } = content
    return { ...rest, image: img, caption: text }
}

export async function sendThumb(sock, jid, content, options) {
    if (content && content.image && typeof content.text === 'string' && content.caption === undefined) {
        const { text, ...rest } = content
        content = { ...rest, caption: text }
    }
    const withImg = thumbify(content)
    if (withImg === content) return sock.sendMessage(jid, content, options)
    try {
        return await sock.sendMessage(jid, withImg, options)
    } catch {
        return sock.sendMessage(jid, content, options)
    }
}

export const storeReply = (sock, m, fallback) => (text, options = {}) =>
    sendThumb(sock, m.chat, { text: String(text), ...options }, { quoted: m })
        .catch(() => (fallback ? fallback(text, options) : null))

export async function sendBtn(sock, jid, o, quoted) {
    sock = sock || sockFor(jid)
    if (!sock) return false
    const opt = quoted ? { quoted } : {}
    if (o && o.image === null) { const { image, ...rest } = o; o = rest }
    else if (o && o.image === undefined && storeThumb()) o = { ...o, image: storeThumb() }
    try {
        await sock.sendButtons(jid, { footer: cfg().storeName, ...o }, opt)
        return true
    } catch {
        try {
            const text = `${o.text || ''}\n\n${buttonsAsText(o.buttons)}`.trim()
            await sock.sendMessage(jid, o.image ? { image: o.image, caption: text, mentions: o.mentions } : { text, mentions: o.mentions }, opt)
            return true
        } catch {
            return false
        }
    }
}

export const publicNote = (t) => String(t ?? '')
    .replace(/(https?:\/\/|www\.)\S+/gi, '[link]')
    .replace(/@\s*\d{5,}/g, '')
    .replace(/\+?\d[\d\s-]{8,}\d/g, '')
    .replace(/\s+/g, ' ')
    .trim()

export function receiptData(kind, o, { via, forChannel = false } = {}) {
    const c = cfg()
    const paidVia = via || o.paidVia || (o.gw ? 'gopay-auto' : 'qris-manual')
    const unique = Math.max(0, Number(o.unique) || 0)
    const total = Number(o.total) || Number(o.price) || 0
    const harga = Math.max(0, total - unique)
    const buyer = tagOf(o.buyer)
    const nama = kind === 'sewa' ? `Sewa Bot - ${o.planName || o.plan || ''}`.replace(/\s*-\s*$/, '')
        : kind === 'donate' ? 'Donasi'
        : (o.name || 'Pesanan')
    return {
        toko: { nama: c.storeName, alamat: c.storeAddress, kota: c.storeCity || qrisCity(), telp: c.storePhone },
        kasir: paidVia === 'gopay-auto' ? 'Otomatis (GoPay QRIS)' : 'Konfirmasi Owner',
        pelanggan: forChannel ? (o.name || 'Donatur') : (kind === 'donate' && o.name ? o.name : (buyer ? `+${buyer}` : '')),
        catatan: kind === 'donate' ? (forChannel ? publicNote(o.note) : String(o.note || '')) : '',
        alamatPelanggan: kind === 'sewa' ? (o.groupName || '') : '',
        nomorStruk: String(o.id || Date.now()),
        items: [{ nama, qty: 1, harga }],
        uniqueCode: unique,
        bayar: total,
        metodeBayar: 'QRIS',
        paid: true
    }
}

export async function makeReceipt(kind, o, opts = {}) {
    try {
        return await renderStruk(receiptData(kind, o, opts), (path, init) => gateway(path, init))
    } catch (e) {
        console.warn(`[merchant] struk ${o?.id || ''} gagal dibuat:`, scrub(e?.message || String(e)))
        return null
    }
}

export const waOwnerJids = () => (global.owners || []).map(n => `${String(n).replace(/\D/g, '')}@s.whatsapp.net`)
export const tgOwnerJids = () => [].concat(global.telegram?.owners || []).filter(Boolean).map(id => `${String(id).replace(/\D/g, '')}@telegram`)
export const dcOwnerJids = () => [].concat(global.discord?.owners || []).filter(Boolean).map(id => `${String(id).replace(/\D/g, '')}@discord`)

export async function notifyOwners(o) {
    const jobs = []
    if (waSockNow()) {
        for (const j of waOwnerJids()) jobs.push(sendBtn(waSockNow(), j, o))
    }
    if (global.tgSock) {
        for (const j of tgOwnerJids()) jobs.push(sendBtn(global.tgSock, j, { ...o, mentions: undefined }))
    }
    if (global.dcSock) {
        for (const j of dcOwnerJids()) jobs.push(sendBtn(global.dcSock, j, { ...o, mentions: undefined }))
    }
    return Promise.allSettled(jobs)
}

const CH_ROLE_TTL_OK = 10 * 60_000
const CH_ROLE_TTL_NO = 2 * 60_000
const chRole = (global.__donateChannelRole ||= { jid: '', admin: false, at: 0 })

export function channelJid() {
    const raw = cfg().donateChannel.replace(/\s/g, '')
    if (!raw) return ''
    const jid = /^\d{8,25}$/.test(raw) ? `${raw}@newsletter` : raw
    return /^\d{8,25}@newsletter$/.test(jid) ? jid : ''
}

async function canPostChannel(sock, jid) {
    const fresh = chRole.jid === jid && Date.now() - chRole.at < (chRole.admin ? CH_ROLE_TTL_OK : CH_ROLE_TTL_NO)
    if (fresh) return chRole.admin
    let admin = false
    chRole.reason = ''
    try {
        if (typeof sock.newsletterMetadata !== 'function') throw new Error('newsletterMetadata tidak tersedia')
        const md = await sock.newsletterMetadata('jid', jid)
        const vm = md?.viewer_metadata || {}
        const role = String(vm.role || vm.view_role || md?.role || '').toUpperCase()
        if (!role) {
            admin = true
        } else {
            admin = role === 'OWNER' || role === 'ADMIN'
            if (!admin) chRole.reason = `bot bukan admin saluran (peran: ${role.toLowerCase()})`
        }
    } catch (e) {
        admin = true
        console.log('[donate] gagal cek saluran, tetap dicoba kirim:', e?.message || e)
    }
    if (!admin) console.log(`[donate] notif saluran dilewati: ${chRole.reason}`)
    chRole.jid = jid
    chRole.admin = admin
    chRole.at = Date.now()
    return admin
}

export const channelReason = () => chRole.reason || ''

async function postToChannel(sock, jid, text, image = null) {
    const { prepareWAMessageMedia, generateMessageIDV2, proto } = await import('@whiskeysockets/baileys')
    const node = (contenttype, msg) => ({
        tag: 'message',
        attrs: { to: jid, id: generateMessageIDV2(), type: 'media' },
        content: [
            { tag: 'meta', attrs: { contenttype } },
            { tag: 'plaintext', attrs: { mediatype: contenttype }, content: proto.Message.encode(msg).finish() }
        ]
    })
    if (image) {
        const msg = await prepareWAMessageMedia({ image, caption: text }, { upload: sock.waUploadToServer, jid: '@newsletter' })
        return sock.query(node('image', msg))
    }
    return sock.query(node('text', { extendedTextMessage: { text } }))
}

export async function notifyChannel(text, image = null) {
    try {
        const jid = channelJid()
        if (!jid) { chRole.reason = 'global.saluran.id di config.js kosong atau formatnya salah (harus angka@newsletter)'; return false }
        const sock = waSockNow()
        if (!sock) { chRole.reason = 'bot WhatsApp belum tersambung'; return false }
        if (!(await canPostChannel(sock, jid))) return false
        if (image) {
            try {
                await postToChannel(sock, jid, String(text), image)
                return true
            } catch (e) {
                console.warn('[donate] kirim struk ke saluran gagal, kirim teks saja:', e?.message || e)
            }
        }
        await postToChannel(sock, jid, String(text))
        return true
    } catch (e) {
        chRole.at = 0
        chRole.reason = String(e?.message || e)
        console.error('[donate] kirim ke saluran gagal:', e?.message || e)
        return false
    }
}

export const storeDB = () => {
    const d = (global.db.store ||= {})
    d.products ||= {}
    d.orders ||= {}
    d.seq ||= 0
    return d
}
export const merchantDB = () => {
    const d = (global.db.merchant ||= {})
    d.seq ||= 0
    d.donations ||= {}
    d.seen ||= {}
    return d
}
export const activeOrdersOf = (code) => Object.values(storeDB().orders).filter(o => o.code === code && ACTIVE.has(o.status))
export const available = (p) => (Array.isArray(p.stock) ? Math.max(0, p.stock.length - activeOrdersOf(p.code).length) : Infinity)
export const stockLabel = (p) => (!Array.isArray(p.stock) ? 'ready' : (available(p) > 0 ? String(available(p)) : 'habis'))

export async function gateway(path, { method = 'GET', body, query, timeout = 25_000 } = {}) {
    const c = cfg()
    if (!c.url || !c.token) throw new Error('Gateway belum dikonfigurasi. Isi global.toko.gateway (url & token) di config.js.')
    const url = new URL(c.url + path)
    for (const [k, v] of Object.entries(query || {})) if (v !== undefined && v !== null) url.searchParams.set(k, String(v))
    let res
    try {
        res = await fetch(url, {
            method,
            headers: { 'x-internal-token': c.token, 'Content-Type': 'application/json' },
            body: body ? JSON.stringify(body) : undefined,
            signal: AbortSignal.timeout(timeout)
        })
    } catch (e) {
        throw new Error(`Tidak bisa menghubungi gateway (${scrub(e?.cause?.code || e?.name || 'network error')}).`)
    }
    const data = await res.json().catch(() => null)
    if (!data) {
        const hint = res.status === 404 ? ` Endpoint ${path} tidak ditemukan. Cek url di global.toko.gateway (config.js) dan isi folder api/ di project Vercel, lalu redeploy.` : ''
        throw Object.assign(new Error(`Gateway membalas HTTP ${res.status} tanpa JSON.${hint}`), { httpStatus: res.status, noJson: true })
    }
    return { ok: res.ok, httpStatus: res.status, data }
}

export async function createGatewayInvoice(total) {
    try {
        const r = await gateway('/api/gopay/create', { method: 'POST', body: { amount: total }, timeout: 12_000 })
        if (!r.ok || !r.data?.qr_content) throw new Error(scrub(r.data?.error || `HTTP ${r.httpStatus}`))
        const image = await QRCode.toBuffer(r.data.qr_content, { width: 600, margin: 3, errorCorrectionLevel: 'M' })
        gwMarkOk()
        return { gw: { ref: r.data.ref_no, createdAt: r.data.created_at }, image }
    } catch (e) {
        gwMarkFail(e)
        throw e
    }
}

const kinds = (global.__merchantKinds ||= new Map())
export const registerKind = (name, def) => kinds.set(name, def)
const itemsOf = (k) => { try { return k.items() || [] } catch { return [] } }

export function allocTotal(price) {
    const c = cfg()
    const now = Date.now()
    const windowMs = (c.ttlMin + c.graceMin) * 60_000
    const used = new Set()
    for (const k of kinds.values()) {
        for (const it of itemsOf(k)) {
            if (it.gw && now - it.createdAt <= windowMs && !['cancelled', 'rejected'].includes(it.status)) used.add(Number(it.total))
        }
    }
    for (let u = 0; u <= UNIQUE_MAX; u++) if (!used.has(price + u)) return { total: price + u, unique: u }
    return null
}

const storeInvoiceText = (o, p, ttl) =>
    `╭─▣「 *INVOICE ${o.id}* 」▣─╮\n` +
    `┃ 🛍️ Produk  : ${o.name}\n` +
    `┃ 💰 Harga   : ${rp(o.price)}\n` +
    (o.unique ? `┃ 🔢 Kode unik : ${o.unique}\n` : '') +
    `┃ 💳 *Total bayar : ${rp(o.total)}*\n` +
    `┃ ⏳ Berlaku : ${ttl} menit\n` +
    `╰─────────────➤\n\n` +
    `1. Scan QR di atas lewat GoPay / e-wallet / m-banking (QRIS).\n` +
    `2. Bayar *tepat ${rp(o.total)}*.\n` +
    `3. Selesai. Pembayaran dicek *otomatis*, produk langsung dikirim ke chat ini begitu lunas.`

export async function createStoreOrder({ sock, m, pr, buyer, p = '.', isOwner = false, fallback = null }) {
    const d = storeDB()
    const c = cfg()
    const alloc = allocTotal(pr.price)
    if (!alloc) {
        await sendBtn(sock, m.chat, { text: 'Sedang ramai, coba lagi beberapa menit lagi ya.', buttons: [quick('🔁 Coba Lagi', `${p}order ${pr.code} ok`)] }, m)
        return false
    }
    let inv
    try {
        inv = await createGatewayInvoice(alloc.total)
    } catch (e) {
        console.error('[merchant] create gagal:', e?.message || e)
        if (typeof fallback === 'function') return fallback()
        await sendBtn(sock, m.chat, {
            text: isOwner ? `Gagal membuat QRIS: ${e?.message || e}` : 'Gagal membuat QRIS, coba lagi sebentar lagi ya.',
            buttons: [quick('🔁 Coba Lagi', `${p}order ${pr.code} ok`), quick('🏠 Menu Toko', `${p}store`)]
        }, m)
        return false
    }

    d.seq += 1
    const id = `INV-${String(d.seq).padStart(4, '0')}`
    const order = {
        id, code: pr.code, name: pr.name, price: pr.price, unique: alloc.unique, total: alloc.total,
        buyer, chat: m.chat, status: 'pending', createdAt: Date.now(), gw: inv.gw
    }
    d.orders[id] = order
    saveDB(global.db)

    await sendBtn(sock, m.chat, {
        image: inv.image,
        text: storeInvoiceText(order, p, c.ttlMin),
        buttons: [
            quick('🔄 Cek Pembayaran', `${p}cekorder ${id}`),
            copyBtn('📋 Salin Nominal', order.total),
            quick('🚫 Batalkan Order', `${p}batalbayar`)
        ]
    }, m)
    return true
}

const SCRIPT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'script')
const MIN_FILE_BYTES = 1024

export function scriptFile(pr) {
    const name = path.basename(String(pr?.file || ''))
    if (!name) return { ok: false, name: '', reason: 'produk tidak punya file' }
    const full = path.join(SCRIPT_DIR, name)
    try {
        const st = fs.statSync(full)
        if (!st.isFile()) return { ok: false, name, reason: 'bukan file' }
        if (st.size < MIN_FILE_BYTES) return { ok: false, name, reason: `ukuran file hanya ${st.size} byte (placeholder?)` }
        return { ok: true, name, path: full }
    } catch {
        return { ok: false, name, reason: 'file tidak ada di lib/features/store/script/' }
    }
}

export const hasScript = (pr) => !!(pr?.url || pr?.file)

export const scriptSource = (pr) => (pr?.url ? String(pr.url) : `lib/features/store/script/${path.basename(String(pr?.file || ''))}`)

export async function resolveScript(pr) {
    if (pr?.url) {
        try {
            return await fetchScriptZip(pr)
        } catch (e) {
            const local = pr.file ? scriptFile(pr) : null
            if (local?.ok) {
                console.warn(`[STORE] url "${pr.code}" gagal (${e?.message || e}), pakai file lokal`)
                return local
            }
            return { ok: false, name: path.basename(String(pr.file || `${pr.code || 'script'}.zip`)), reason: `gagal ambil dari URL: ${e?.message || e}` }
        }
    }
    return scriptFile(pr)
}

export async function sendScriptFile(sock, jid, pr, quoted) {
    sock = sock || sockFor(jid)
    const f = await resolveScript(pr)
    if (!sock || !f.ok) return false
    try {
        const size = f.size ?? fs.statSync(f.path).size
        await sock.sendMessage(jid, {
            document: size > 20 * 1024 * 1024 ? { url: f.path } : fs.readFileSync(f.path),
            mimetype: 'application/zip',
            fileName: f.name,
            caption: `📦 ${pr.name}`
        }, quoted ? { quoted } : {})
        return true
    } catch (e) {
        console.warn('[STORE] gagal kirim file script:', e?.message || e)
        return false
    }
}

async function deliverStore(order) {
    const c = cfg()
    const d = storeDB()
    const pr = d.products[order.code]
    const p = '.'
    const buyerSock = sockFor(order.buyer)

    if (hasScript(pr)) {
        const f = await resolveScript(pr)
        if (!f.ok) {
            order.status = 'waiting'
            order.note = `lunas otomatis, file script bermasalah (${f.reason})`
            saveDB(global.db)
            await sendBtn(buyerSock, order.buyer, {
                text: `✅ *PEMBAYARAN DITERIMA*\n\n🧾 ${order.id}\n🛍️ ${order.name}\n\nPembayaranmu sudah masuk, tapi file script sedang bermasalah. Owner akan mengirimnya manual. Mohon tunggu ya 🙏`,
                buttons: [quick('🏠 Menu Toko', `${p}store`)]
            })
            await notifyOwners({
                text: `⚠️ *LUNAS tapi file script bermasalah*\n\n🧾 ${order.id}\n🛍️ ${order.name}\n💳 ${rp(order.total)}\n👤 @${tagOf(order.buyer)}\n📁 ${scriptSource(pr)}: ${f.reason}\n\nPerbaiki filenya lalu ketik ${p}acc ${order.id}, atau kirim manual.`,
                mentions: [order.buyer],
                buttons: [quick('📋 Order Aktif', `${p}orderaktif`)]
            })
            return
        }
    }

    let item = null
    if (pr && Array.isArray(pr.stock)) {
        if (!pr.stock.length) {
            order.status = 'waiting'
            order.note = 'lunas otomatis, stok habis'
            saveDB(global.db)
            await sendBtn(buyerSock, order.buyer, {
                text: `✅ *PEMBAYARAN DITERIMA*\n\n🧾 ${order.id}\n🛍️ ${order.name}\n\nPembayaranmu sudah masuk, tapi stok baru saja habis. Owner akan memproses pesananmu secara manual. Mohon tunggu ya 🙏`,
                buttons: [quick('🏠 Menu Toko', `${p}store`)]
            })
            await notifyOwners({
                text: `⚠️ *LUNAS tapi stok habis*\n\n🧾 ${order.id}\n🛍️ ${order.name}\n💳 ${rp(order.total)}\n👤 @${tagOf(order.buyer)}\n\nTambah stok lalu ketik ${p}acc ${order.id}, atau ${p}tolak ${order.id} <alasan> lalu refund manual.`,
                mentions: [order.buyer],
                buttons: [quick('📋 Order Aktif', `${p}orderaktif`)]
            })
            return
        }
        item = pr.stock.shift()
    } else if (pr?.deliver) {
        item = pr.deliver
    }

    order.status = 'done'
    order.doneAt = Date.now()
    order.paidVia = 'gopay-auto'
    if (item) order.item = item
    if (hasScript(pr)) order.item = `${item ? item + '\n' : ''}[file] ${pr.file ? path.basename(pr.file) : pr.url}`
    saveDB(global.db)

    const image = await makeReceipt('store', order, { via: 'gopay-auto' })
    const fileNote = hasScript(pr) ? '\n\n📎 File script dikirim di pesan berikutnya 👇' : ''
    const msg = (item || hasScript(pr))
        ? `✅ *PEMBAYARAN DITERIMA*\n\n🧾 ${order.id}\n🛍️ ${order.name}\n💳 ${rp(order.total)}\n\n📦 *Pesanan kamu:*\n${item || ''}${fileNote}\n\nTerima kasih sudah belanja di ${c.storeName}! 🙏`
        : `✅ *PEMBAYARAN DITERIMA*\n\n🧾 ${order.id}\n🛍️ ${order.name}\n💳 ${rp(order.total)}\n\nPesananmu dikonfirmasi, owner akan segera memprosesnya. Terima kasih! 🙏`
    const sent = await sendBtn(buyerSock, order.buyer, {
        image,
        text: msg,
        buttons: [quick('🛍️ Belanja Lagi', `${p}order`), quick('📜 Riwayat', `${p}riwayatorder`)]
    })
    const fileSent = hasScript(pr) ? await sendScriptFile(buyerSock, order.buyer, pr) : true

    await notifyOwners({
        image,
        text: `💰 *UANG MASUK — ORDER TOKO*\n\n🧾 ${order.id}\n🛍️ ${order.name}\n💳 ${rp(order.total)}\n👤 @${tagOf(order.buyer)}\n` +
            (sent && fileSent
                ? ((item || hasScript(pr)) ? '📦 Produk sudah dikirim ke DM pembeli.' : '📝 Produk manual, silakan proses pesanannya.')
                : `⚠️ Gagal mengirim ${sent ? 'file script' : 'DM'} ke pembeli.${hasScript(pr) ? `\nKirim manual file ${scriptSource(pr)}` : ''}${item ? `\nKirim manual item ini:\n${item}` : ''}`),
        mentions: [order.buyer],
        buttons: [quick('📊 Omset', `${p}omset`), quick('📋 Order Aktif', `${p}orderaktif`)]
    })
}

registerKind('store', {
    items: () => (global.db ? Object.values(storeDB().orders) : []),
    onPaid: (order) => deliverStore(order),
    onExpire: (order) => sendBtn(sockFor(order.buyer), order.buyer, {
        text: `⌛ Order *${order.id}* (${order.name}) kedaluwarsa karena belum dibayar.\n\nKalau sudah terlanjur membayar, tunggu sebentar, sistem masih mengecek.`,
        buttons: [quick('🔁 Pesan Ulang', `.order ${order.code}`), quick('🔄 Cek Pembayaran', `.cekorder ${order.id}`)]
    })
})

const state = (global.__merchantState ||= { feedMode: 'auto', errStreak: 0, errNotified: false, lastOkAt: 0, lastError: '', lastIncomingAt: 0 })
export const merchantState = () => ({ ...state })
const busy = new Set()
let nextAt = 0
let current = null

async function fetchFeed() {
    const { ok, httpStatus, data } = await gateway('/api/gopay/transactions', { query: { minutes: 180, size: 50 } })
    if (!ok || !Array.isArray(data.transactions)) throw Object.assign(new Error(scrub(data?.error || `HTTP ${httpStatus}`)), { httpStatus })
    return data.transactions
        .map(t => ({
            id: String(t.id || `${t.time}|${t.amount}`),
            amount: Number(t.amount),
            ts: new Date(t.time).getTime(),
            status: String(t.status || '').toUpperCase(),
            type: t.payment_type || ''
        }))
        .filter(t => Number.isFinite(t.amount) && (!t.status || SETTLED.has(t.status)))
}

async function pollFailed(e) {
    state.errStreak++
    state.lastError = scrub(e?.message || String(e))
    console.error('[merchant] cek pembayaran gagal:', state.lastError)
    if (state.errStreak >= 5 && !state.errNotified) {
        state.errNotified = true
        await notifyOwners({
            text: `🚨 *Gateway GoBiz bermasalah*\n\nGagal cek pembayaran ${state.errStreak}x berturut-turut:\n${state.lastError}\n\nKemungkinan sesi login GoBiz habis. Jalankan ulang node scripts/login-otp.mjs di project gateway.`,
            buttons: [quick('🩺 Cek Gateway', '.merchantcek')]
        })
    }
}
const pollOk = () => { state.errStreak = 0; state.errNotified = false; state.lastError = ''; state.lastOkAt = Date.now(); gwMarkOk() }

async function runPaid(k, item, tx) {
    if (busy.has(item.id)) return
    busy.add(item.id)
    try {
        await k.onPaid(item, tx)
    } catch (e) {
        console.error('[merchant] proses pembayaran gagal:', e?.message || e)
        await notifyOwners({ text: `🚨 *Gagal memproses pembayaran ${item.id}*\n\n${e?.message || e}\n\nPembayaran sudah masuk (${rp(item.total)}), cek dan proses manual.` })
    } finally {
        busy.delete(item.id)
    }
}

async function announceIncoming(t) {
    state.lastIncomingAt = Date.now()
    await notifyOwners({
        text: `💰 *UANG MASUK*\n\n💳 ${rp(t.amount)}\n🕐 ${wib(t.ts)} WIB\n${t.type ? `🏦 ${t.type}\n` : ''}🆔 ${t.id}\n\n_Tidak terkait order di bot (mis. scan QR statis atau transaksi langsung)._`,
        buttons: [quick('📊 Omset', '.omset'), quick('🩺 Cek Gateway', '.merchantcek')]
    })
}

async function processFeed(txs, cands, now) {
    const db = merchantDB()
    const c = cfg()
    const fresh = txs.filter(t => !db.seen[t.id])
    const used = new Set()

    for (const { k, kn, it } of cands.sort((a, b) => a.it.createdAt - b.it.createdAt)) {
        if (!ACTIVE.has(it.status) && it.status !== 'expired') continue
        const tx = fresh.find(t => !used.has(t.id) && t.amount === Number(it.total) && t.ts >= it.createdAt - SKEW_MS)
        if (!tx) continue
        used.add(tx.id)
        db.seen[tx.id] = now
        logIncoming(tx, { kind: kn, ref: it.id })
        await runPaid(k, it, tx)
    }

    const win = db.baseline ? 60 * 60_000 : 2 * 60_000
    for (const t of fresh) {
        if (used.has(t.id)) continue
        db.seen[t.id] = now
        logIncoming(t)
        if (c.notifyIncoming && Number.isFinite(t.ts) && now - t.ts <= win) await announceIncoming(t)
    }
    db.baseline = true

    const ids = Object.keys(db.seen)
    if (ids.length > 600) for (const id of ids.sort((a, b) => db.seen[a] - db.seen[b]).slice(0, ids.length - 500)) delete db.seen[id]
    saveDB(global.db)
}

async function tick(force = false) {
    if (!global.db || !gwReady()) return
    const c = cfg()
    const now = Date.now()
    const ttl = c.ttlMin * 60_000
    const grace = c.graceMin * 60_000

    let changed = false
    for (const k of kinds.values()) {
        for (const it of itemsOf(k)) {
            if (it.gw && it.status === 'pending' && now - it.createdAt > ttl) {
                it.status = 'expired'
                changed = true
                Promise.resolve(k.onExpire?.(it)).catch(() => null)
            }
        }
    }
    if (changed) saveDB(global.db)

    const cands = []
    for (const [kn, k] of kinds) {
        for (const it of itemsOf(k)) {
            if (it.gw && (ACTIVE.has(it.status) || (it.status === 'expired' && now - it.createdAt <= ttl + grace))) cands.push({ k, kn, it })
        }
    }

    if (!force && now < nextAt) return
    if (!cands.length && !c.notifyIncoming && !force) { nextAt = now + c.idlePollSec * 1000; return }
    nextAt = now + (cands.length ? c.pollSec : c.idlePollSec) * 1000

    if (state.feedMode === 'legacy' && now - (state.legacySince || 0) > 5 * 60_000) state.feedMode = 'auto'
    if (state.feedMode !== 'legacy') {
        let txs = null
        try {
            txs = await fetchFeed()
        } catch (e) {
            if (e.httpStatus === 404 || e.noJson) { state.feedMode = 'legacy'; state.legacySince = Date.now() }
            else return pollFailed(e)
        }
        if (txs) {
            state.feedMode = 'feed'
            pollOk()
            return processFeed(txs, cands, now)
        }
    }

    for (const { k, it } of cands) {
        try {
            const { data } = await gateway('/api/gopay/status', { query: { ref: it.gw.ref, amount: it.total, created_at: it.gw.createdAt } })
            if (data.status === 'ERROR' || (data.error && !data.paid)) { await pollFailed(new Error(scrub(data.error || 'status ERROR'))); continue }
            pollOk()
            if (data.paid && (ACTIVE.has(it.status) || it.status === 'expired')) await runPaid(k, it, null)
        } catch (e) {
            await pollFailed(e)
        }
    }
}

function runTick(force) {
    if (current) return current
    current = tick(force)
        .catch(e => console.error('[merchant] tick error:', e?.message || e))
        .finally(() => { current = null })
    return current
}

export const pollNow = () => runTick(true)

if (global.__merchantTimer) clearInterval(global.__merchantTimer)
global.__merchantTimer = setInterval(() => runTick(false), 2000)
global.__merchantTimer.unref?.()
