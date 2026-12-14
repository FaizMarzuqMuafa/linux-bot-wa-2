import nokosService from './nokos.js'
import purchasePayment from './purchasePayment.js'
import economy from './economy.js'

const ACTIVE = new Set(['waiting', 'wait_code', 'pending', 'processing', 'cancel_requested'])
const runtime = { conn: null, prefix: '.' }
let baileysCache = null

const neutral = value => String(value?.message || value || 'Terjadi kesalahan.').replace(/telekos/ig, 'provider')
const rp = value => `Rp${Number(value || 0).toLocaleString('id-ID')}`
const clockWib = ms => {
    try { return new Date(Number(ms)).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false }).replace('.', ':') } catch { return '-' }
}
const statusLabel = order => ({
    waiting: 'MENUNGGU OTP', wait_code: 'MENUNGGU OTP', pending: 'MENUNGGU OTP', processing: 'DIPROSES',
    cancel_requested: 'PEMBATALAN DIPROSES', received: 'OTP DITERIMA', cancelled: 'DIBATALKAN', expired: 'KEDALUWARSA',
    failed: 'GAGAL', refunded: 'DIREFUND'
})[String(order?.status || 'waiting').toLowerCase()] || String(order?.status || '').toUpperCase()

async function baileys() {
    if (baileysCache) return baileysCache
    const ns = await import('@whiskeysockets/baileys')
    const pick = key => ns[key] ?? ns.default?.[key]
    baileysCache = { proto: pick('proto'), generateWAMessageFromContent: pick('generateWAMessageFromContent') }
    return baileysCache
}

async function sendCard({ conn, chat, quoted = null, text, footer = 'Xeryuu Store • NOKOS', buttons = [], userJid = null }) {
    const { proto, generateWAMessageFromContent } = await baileys()
    const nativeButtons = buttons.slice(0, 4).map(button => button.type === 'copy'
        ? { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: String(button.title).slice(0, 25), id: String(button.id || 'copy'), copy_code: String(button.code || '').slice(0, 256) }) }
        : { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: String(button.title).slice(0, 25), id: String(button.id) }) })
    const waMessage = generateWAMessageFromContent(chat, {
        viewOnceMessage: {
            message: {
                messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                    body: proto.Message.InteractiveMessage.Body.fromObject({ text }),
                    footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: footer }),
                    nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({ buttons: nativeButtons, messageParamsJson: '{}' })
                })
            }
        }
    }, { ...(quoted ? { quoted } : {}), userJid: userJid || conn?.user?.id })
    await conn.relayMessage(chat, waMessage.message, { messageId: waMessage.key.id })
    return waMessage
}

function orderView(order, prefix, note = '') {
    const status = String(order.status || 'waiting').toLowerCase()
    const head =
        `Ref      : ${order.ref}\n` +
        `Layanan  : ${order.serviceName || order.service}\n` +
        `Negara   : ${order.countryFlag || ''} ${order.countryName || order.country}\n` +
        `Server   : ${order.provider || order.serverName || '-'}\n` +
        `Nomor    : ${order.phone || '-'}\n` +
        `Harga    : ${rp(order.sellingPrice)}`
    const phone = String(order.phone || '').trim()
    const copyNumber = phone && phone !== '-' ? { type: 'copy', title: '📋 Salin Nomor', id: 'copy_number', code: phone } : null

    if (order.otp || status === 'received') {
        const code = String(order.otp || '').trim()
        const text = `╭─〔 📨 OTP NOKOS MASUK 〕\n${head}\n│\n│ 🔑 Kode OTP : *${code || '-'}*\n${order.sms ? `│ 💬 SMS : ${String(order.sms).slice(0, 300)}\n` : ''}│ Status : *DITERIMA*\n╰────────────────${note ? `\n\n${note}` : ''}`
        const buttons = []
        if (code) buttons.push({ type: 'copy', title: '📋 Salin OTP', id: 'copy_otp', code })
        if (copyNumber) buttons.push(copyNumber)
        buttons.push({ type: 'reply', title: '📱 NOKOS Lagi', id: `${prefix}nokos` })
        return { text, buttons, active: false }
    }
    if (['cancelled', 'expired', 'failed'].includes(status)) {
        const text = `╭─〔 ${status === 'expired' ? '⏰' : '❌'} ORDER NOKOS ${statusLabel(order)} 〕\n${head}\n│\n│ 💰 Refund saldo bot : *${order.refunded ? `SUDAH (${rp(order.sellingPrice)})` : 'belum diproses'}*\n╰────────────────${note ? `\n\n${note}` : ''}`
        return { text, buttons: [{ type: 'reply', title: '📱 Beli Lagi', id: `${prefix}nokos` }, { type: 'reply', title: '🧾 Riwayat Order', id: `${prefix}nokoslist` }], active: false }
    }
    const t = nokosService.timing(order)
    const cancelLine = t.canCancelNow ? 'sudah bisa (selama OTP belum masuk)' : `baru bisa pukul ${clockWib(t.cancelAtMs)} WIB (sisa ${nokosService.fmtClock(t.cancelInMs)})`
    const text =
        `╭─〔 📱 NOKOS — ${status === 'cancel_requested' ? 'PEMBATALAN DIPROSES' : 'MENUNGGU OTP'} 〕\n${head}\n│\n` +
        `│ ⏱️ Batas waktu OTP : *${clockWib(t.expiresAtMs)} WIB* (sisa ${t.estimated ? '~' : ''}${nokosService.fmtClock(t.remainingMs)})\n` +
        `│ ❌ Pembatalan : ${cancelLine}\n╰────────────────\n\n` +
        `Masukkan nomor di aplikasi tujuan lalu tunggu. OTP dikirim otomatis ke chat ini.\n` +
        `Ketuk ⏱️ untuk melihat sisa waktu terbaru & cek OTP.${note ? `\n\n${note}` : ''}`
    const timerTitle = t.expired ? '⏱️ Waktu habis • Cek' : `⏱️ Sisa ${t.estimated ? '~' : ''}${nokosService.fmtClock(t.remainingMs)} • Cek`
    const buttons = []
    if (copyNumber) buttons.push(copyNumber)
    buttons.push({ type: 'reply', title: timerTitle, id: `${prefix}nokosstatus ${order.ref}` })
    buttons.push({ type: 'reply', title: t.canCancelNow ? '❌ Batalkan Order' : '❌ Batalkan', id: `${prefix}nokoscancel ${order.ref}` })
    return { text, buttons, active: true }
}

async function showOrder(env, order, note = '') {
    const prefix = env.prefix || runtime.prefix
    const view = orderView(order, prefix, note)
    const manual = view.active ? `\n\nManual: ${prefix}nokosstatus ${order.ref} • ${prefix}nokoscancel ${order.ref}` : ''
    try {
        return await sendCard({ conn: env.conn, chat: env.m.chat, quoted: env.m, text: view.text, buttons: view.buttons, userJid: env.m.sender })
    } catch (error) {
        console.error('[NOKOS WA CARD]', error?.message || error)
        return env.replyV1(view.text + manual)
    }
}

export function bind(env) {
    if (!env?.conn) return
    runtime.conn = env.conn
    runtime.prefix = env.prefix || runtime.prefix
    purchasePayment.setCardSender('whatsapp', async (kind, order, text) => {
        const conn = runtime.conn
        if (!conn || typeof conn.relayMessage !== 'function' || !order?.jid) return false
        const fresh = nokosService.getOrder(order.ref) || order
        const note = kind === 'ended' ? String(text || '').split('\n').slice(0, 4).join('\n') : ''
        const view = orderView(fresh, runtime.prefix, note)
        await sendCard({ conn, chat: order.jid, text: view.text, buttons: view.buttons })
        return true
    })
}

export async function servers(env) {
    bind(env)
    const { prefix, replyV1, sendWaListMenu } = env
    try {
        if (!nokosService.ready()) return replyV1('❌ Layanan NOKOS belum siap. Hubungi owner bot.')
        const list = await nokosService.listServers()
        const rows = list.map(server => {
            const ok = server.available && !server.maintenance
            return { title: `🖥️ ${server.name}`.slice(0, 24), description: ok ? 'Tersedia • pilih untuk lihat layanan' : (server.maintenance ? 'Sedang maintenance' : 'Tidak tersedia'), id: ok ? `${prefix}nokosservices ${server.id}` : `${prefix}nokos` }
        })
        rows.push({ title: '🧾 Riwayat order', description: 'Buka lagi order nokos milikmu', id: `${prefix}nokoslist` })
        rows.push({ title: '🏬 Kembali ke Store', description: 'Layanan digital lainnya', id: `${prefix}store` })
        const body = `📱 XERYUU NOKOS / OTP\n\nPilih server nomor virtual. Layanan, negara, stok, dan harga bisa berbeda di tiap server.\n\n💳 Pembelian langsung memotong saldo bot.`
        return sendWaListMenu({
            text: body, title: 'Pilih server', artworkKey: 'nokos', footer: 'Xeryuu Store • NOKOS',
            sections: [{ title: 'Server NOKOS', rows }],
            fallbackText: `${body}\n\n` + list.map(server => `• ${server.name}: ${prefix}nokosservices ${server.id}`).join('\n')
        })
    } catch (error) {
        return replyV1(`❌ Gagal memuat server NOKOS: ${neutral(error)}`)
    }
}

export async function services(env, serverId, page = 1) {
    bind(env)
    const { prefix, replyV1, sendWaListMenu } = env
    try {
        const list = await nokosService.services(serverId || '')
        if (!list.length) return replyV1(`❌ Layanan untuk server tersebut tidak ditemukan. Pilih server lagi dengan ${prefix}nokos.`)
        const label = list[0].serverName || 'Server'
        const sid = list[0].serverId
        const pageSize = 7
        const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
        const current = Math.min(Math.max(1, Math.floor(Number(page) || 1)), totalPages)
        const slice = list.slice((current - 1) * pageSize, current * pageSize)
        const rows = slice.map(app => ({ title: `📦 ${app.name}`.slice(0, 24), description: `Pilih negara di ${label}`, id: `${prefix}nokosavailable ${sid} ${app.code}` }))
        if (current > 1) rows.push({ title: '⬅️ Halaman sebelumnya', description: `Halaman ${current - 1}`, id: `${prefix}nokosservices ${sid} ${current - 1}` })
        if (current < totalPages) rows.push({ title: '➡️ Halaman berikutnya', description: `Halaman ${current + 1} dari ${totalPages}`, id: `${prefix}nokosservices ${sid} ${current + 1}` })
        rows.push({ title: '🖥️ Ganti server', description: 'Kembali ke pilihan server', id: `${prefix}nokos` })
        const body = `📦 ${label} — PILIH LAYANAN\n\nDaftar layanan mengikuti daftar resmi ${label}.\n📦 Total: ${list.length} • Halaman ${current}/${totalPages}`
        return sendWaListMenu({
            text: body, title: 'Pilih layanan', artworkKey: 'nokos', footer: `Xeryuu Store • ${label}`,
            sections: [{ title: 'Layanan tersedia', rows }],
            fallbackText: `${body}\n\n` + slice.map(app => `• ${app.name}: ${prefix}nokosavailable ${sid} ${app.code}`).join('\n')
        })
    } catch (error) {
        return replyV1(`❌ Gagal memuat layanan: ${neutral(error)}`)
    }
}

export async function countries(env, serverId, service, page = 1) {
    bind(env)
    const { prefix, replyV1, sendWaListMenu } = env
    try {
        const list = await nokosService.getCatalog(service || 'wa', serverId || '')
        if (!list.length) return replyV1(`❌ Tidak ada negara dengan stok untuk layanan tersebut di server ini.\n\nCoba layanan atau server lain: ${prefix}nokos`)
        const label = list[0].serverName || 'Server'
        const sid = list[0].serverId
        const appName = await nokosService.appName(sid, service)
        const pageSize = 7
        const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
        const current = Math.min(Math.max(1, Math.floor(Number(page) || 1)), totalPages)
        const slice = list.slice((current - 1) * pageSize, current * pageSize)
        const rows = slice.map(country => ({ title: `${country.flag || '🌍'} ${country.name}`.slice(0, 24), description: `${country.prefix || ''} • stok ${country.stock} • lihat harga`.trim(), id: `${prefix}nokosprice ${sid} ${service} ${country.id}` }))
        if (current > 1) rows.push({ title: '⬅️ Halaman sebelumnya', description: `Halaman ${current - 1}`, id: `${prefix}nokosavailable ${sid} ${service} ${current - 1}` })
        if (current < totalPages) rows.push({ title: '➡️ Halaman berikutnya', description: `Halaman ${current + 1} dari ${totalPages}`, id: `${prefix}nokosavailable ${sid} ${service} ${current + 1}` })
        rows.push({ title: '📦 Ganti layanan', description: `Kembali ke layanan ${label}`, id: `${prefix}nokosservices ${sid}` })
        const body = `🌍 ${appName} — PILIH NEGARA\n\n🖥️ Server: ${label}\n🌎 Negara tersedia: ${list.length} • Halaman ${current}/${totalPages}\n\nPilih negara untuk melihat harga dan stok.`
        return sendWaListMenu({
            text: body, title: 'Pilih negara', artworkKey: 'nokos', footer: `Xeryuu Store • ${label}`,
            sections: [{ title: 'Negara tersedia', rows }],
            fallbackText: `${body}\n\n` + slice.map(country => `• ${country.flag || '🌍'} ${country.name}: ${prefix}nokosprice ${sid} ${service} ${country.id}`).join('\n')
        })
    } catch (error) {
        return replyV1(`❌ Gagal memuat negara: ${neutral(error)}`)
    }
}

async function listTiers(serverId, service, country) {
    const offers = await nokosService.getPrices(service, country, 'any', serverId)
    return offers
        .filter(o => Number(o.cost) > 0 && o.providerId && (o.stock == null || Number(o.stock) > 0))
        .sort((a, b) => Number(a.cost) - Number(b.cost))
        .map(o => ({ ...o, selling: nokosService.sellPrice(o.cost) }))
}

export async function price(env, serverId, service, country) {
    bind(env)
    const { prefix, replyV1, m, sendWaListMenu } = env
    try {
        const countryId = Number(country)
        if (!service || !Number.isFinite(countryId) || countryId <= 0) return replyV1(`Contoh: ${prefix}nokosprice server2 wa 6`)
        const tiers = (await listTiers(serverId, service, countryId)).slice(0, 8)
        if (!tiers.length) return replyV1('❌ Stok untuk pilihan ini sedang kosong. Pilih negara atau server lain.')
        const sid = tiers[0].serverId
        const catalog = await nokosService.getCatalog(service, sid).catch(() => [])
        const info = catalog.find(item => Number(item.id) === countryId)
        const appName = await nokosService.appName(sid, service)
        const balance = economy.getBalance(m.sender)
        const cheapest = tiers[0].selling
        const enough = Number(balance) >= cheapest
        const body =
            `🛒 PILIH HARGA NOKOS\n\n` +
            `🖥️ Server  : ${tiers[0].serverName}\n📦 Layanan : ${appName}\n🌍 Negara  : ${info?.flag || ''} ${info?.name || countryId}\n👛 Saldo   : ${rp(balance)}\n\n` +
            `💰 Pilihan harga (${tiers.length}):\n` + tiers.map((t, i) => `${i + 1}. ${rp(t.selling)} — stok ${t.stock == null ? 'tersedia' : t.stock}`).join('\n') + '\n\n' +
            (enough ? 'Pilih salah satu harga — saldo bot langsung terpotong dan nomor langsung aktif. Jika OTP tidak masuk sampai batas waktu, order dibatalkan dan saldo dikembalikan.' : `⚠️ Saldo belum cukup untuk harga termurah (kurang ${rp(cheapest - balance)}). Isi saldo dulu lewat Deposit.`)
        const rows = tiers.map(t => ({ title: `🛒 ${rp(t.selling)} • stok ${t.stock == null ? '✓' : t.stock}`.slice(0, 24), description: `${t.serverName} • ${appName} • ${info?.name || countryId}`.slice(0, 72), id: `${prefix}nokosorder ${sid} ${service} ${countryId} ${t.selling}` }))
        if (!enough) rows.push({ title: '💳 Deposit saldo', description: 'Isi saldo bot dulu', id: `${prefix}deposit` })
        rows.push({ title: '🌍 Negara lain', description: 'Kembali ke daftar negara', id: `${prefix}nokosavailable ${sid} ${service}` })
        return sendWaListMenu({
            text: body, title: 'Pilih harga', artworkKey: 'nokos', footer: `Xeryuu Store • ${tiers[0].serverName}`,
            sections: [{ title: 'Pilihan harga', rows }],
            fallbackText: `${body}\n\n` + tiers.map(t => `• ${rp(t.selling)}: ${prefix}nokosorder ${sid} ${service} ${countryId} ${t.selling}`).join('\n')
        })
    } catch (error) {
        return replyV1(`❌ Gagal mengambil harga: ${neutral(error)}`)
    }
}

export async function order(env, serverId, service, country, sellingArg = '') {
    bind(env)
    const { prefix, replyV1, m, pushname } = env
    try {
        const countryId = Number(country)
        if (!service || !Number.isFinite(countryId) || countryId <= 0) return replyV1(`Contoh: ${prefix}nokosorder server2 wa 6`)
        if (!nokosService.ready()) return replyV1('❌ Layanan NOKOS belum siap. Hubungi owner bot.')
        const tiers = await listTiers(serverId, service, countryId)
        if (!tiers.length) return replyV1('❌ Harga tidak tersedia atau stok kosong. Pesanan tidak dibuat dan saldo tidak dipotong.')
        const wanted = Number(String(sellingArg || '').replace(/\D/g, ''))
        const offer = wanted ? tiers.find(t => t.selling === wanted) : tiers[0]
        if (!offer) {
            await replyV1(`⚠️ Harga ${rp(wanted)} sudah tidak tersedia (stok habis atau harga berubah). Pilih ulang harga di bawah. Saldo tidak dipotong.`)
            return price(env, serverId, service, countryId)
        }
        const catalog = await nokosService.getCatalog(service, offer.serverId).catch(() => [])
        const info = catalog.find(item => Number(item.id) === countryId)
        const serviceName = await nokosService.appName(offer.serverId, service)
        const countryName = info?.name || `Negara ${countryId}`
        const selling = offer.selling
        const intent = purchasePayment.createIntent({
            type: 'NOKOS', jid: m.sender, source: 'whatsapp', pushname, amount: selling,
            label: `NOKOS ${serviceName} • ${countryName} • ${offer.serverName}`,
            details: {
                service, country: countryId, operator: 'any', provider: offer.serverName, providerId: String(offer.providerId),
                providerCost: Number(offer.cost), sellingPrice: selling,
                serverName: offer.serverName, serviceName, countryName, countryFlag: info?.flag || ''
            }
        })
        return await buyNow(env, intent)
    } catch (error) {
        return replyV1(`❌ Gagal menyiapkan order NOKOS: ${neutral(error)}\nSaldo tidak dipotong dan belum ada order yang dibuat.`)
    }
}

async function insufficientCard(env, intent, error) {
    const { prefix, replyV1, m, conn } = env
    const have = Number(error?.balance ?? economy.getBalance(m.sender))
    const need = Number(error?.needed ?? intent?.amount ?? 0)
    const retryId = intent?.type === 'TOPUP' ? `${prefix}topuppay balance ${intent.token}` : `${prefix}nokospaybalance ${intent?.token}`
    const text =
        `⚠️ SALDO TIDAK CUKUP\n\nProduk : *${intent?.label || '-'}*\nHarga  : *${rp(need)}*\nSaldo  : *${rp(have)}*\nKurang : *${rp(Math.max(0, need - have))}*\n\n` +
        `Saldo belum terpotong. Ketuk *Deposit Saldo*, lalu ketuk *Beli Lagi* setelah saldo masuk.`
    const buttons = [{ type: 'reply', title: '💳 Deposit Saldo', id: `${prefix}deposit` }]
    if (intent?.token) buttons.push({ type: 'reply', title: '🔄 Beli Lagi', id: retryId })
    try { return await sendCard({ conn, chat: m.chat, quoted: m, text, buttons, userJid: m.sender }) }
    catch (cardError) { console.error('[NOKOS WA INSUFFICIENT CARD]', cardError?.message || cardError); return replyV1(`${text}\n\nDeposit: ${prefix}deposit\nBeli lagi: ${retryId}`) }
}

export async function buyNow(env, intent) {
    bind(env)
    const { prefix, replyV1, m, notifyOwner } = env
    const type = intent.type === 'TOPUP' ? 'TOPUP' : 'NOKOS'
    let result
    try {
        result = await purchasePayment.buyWithBalance(intent.token, m.sender, type)
    } catch (error) {
        if (error?.insufficientBalance) return insufficientCard(env, intent, error)
        return replyV1(`❌ Pembelian belum berhasil: ${neutral(error)}\n\nJika status menunjukkan sedang diproses, jangan membuat order baru.`)
    }
    if (result.reviewRequired) return replyV1(`⚠️ Pembayaran sudah tercatat, tetapi status provider belum dapat dipastikan. Jangan beli lagi. Ref internal: ${result.order?.ref || result.tx?.ref || result.intent?.token}. Owner perlu merekonsiliasi transaksi.`)
    if (result.failed && result.refunded) return replyV1(`❌ Provider menolak pembelian. Refund ${rp(result.intent?.amount || 0)} sudah dikembalikan ke saldo bot.\nAlasan: ${neutral(result.error?.message || result.order?.providerError || 'Provider gagal.')}`)
    const item = result.order || result.tx
    if (!result.success || !item) return replyV1(`⚠️ Pesanan belum bisa dipastikan. Jangan beli ulang. Token: ${intent.token}. Hubungi owner untuk pemeriksaan.`)
    if (type === 'NOKOS') purchasePayment.startNokosWatcher(item)
    if (!result.already && typeof notifyOwner === 'function') await notifyOwner(result)
    if (type === 'NOKOS') return showOrder(env, item, '✅ *Pembelian berhasil* — saldo bot terpotong. Nomor sudah aktif.')
    return replyV1(`╭─〔 🎮 ORDER TOP UP 〕\n Ref     : ${item.ref}\n Game    : ${item.game}\n Produk  : ${item.productName}\n Tujuan  : ${item.customerNo || '-'}${item.zone ? ` | Zone ${item.zone}` : ''}\n Harga   : ${rp(item.sellingPrice)}\n Status  : ${item.status}\n SN      : ${item.sn || '-'}\n╰────────────────\n\n${item.message || 'Transaksi diproses.'}\nCek: ${prefix}topupstatus ${item.ref}`)
}

export async function buyByToken(env, token, type) {
    const intent = purchasePayment.getIntent(token)
    if (!intent) return env.replyV1('❌ Token pesanan tidak ditemukan atau sudah kedaluwarsa. Buat pesanan baru.')
    return buyNow(env, { ...intent, type: type || intent.type })
}

function ownOrder(env, ref) {
    const order = nokosService.getOrder(ref)
    if (!order) return { error: '❌ Order nokos tidak ditemukan.' }
    if (order.jid !== env.m.sender && !env.isCreator) return { error: env.mess?.owner || '⛔ Order ini bukan milikmu.' }
    return { order }
}

export async function status(env, refArg) {
    bind(env)
    const ref = String(refArg || '').toUpperCase()
    if (!ref) return env.replyV1(`Contoh: ${env.prefix}nokosstatus NOK-XXXX`)
    const { order, error } = ownOrder(env, ref)
    if (error) return env.replyV1(error)
    try {
        const providerId = order.providerTransactionId || order.orderId || order.activationId
        const s = await nokosService.status(providerId)
        const providerStatus = String(s.status || 'unknown').toLowerCase()
        const hasOtp = Boolean(order.otp || order.receivedAt || s.code)
        const normalized = hasOtp ? 'received' : (order.cancelRequestedAt && providerStatus === 'waiting' ? 'cancel_requested' : providerStatus)
        const patch = { status: normalized, otp: s.code || order.otp || null, sms: s.sms || order.sms || null }
        if (hasOtp && !order.receivedAt) patch.receivedAt = Date.now()
        if (s.expiresAt && String(s.expiresAt) !== String(order.expiresAt || '')) patch.expiresAt = s.expiresAt
        if (s.cancelAvailableAt && String(s.cancelAvailableAt) !== String(order.cancelAvailableAt || '')) patch.cancelAvailableAt = s.cancelAvailableAt
        if (!hasOtp && ['cancelled', 'expired', 'failed'].includes(providerStatus) && order.charged) {
            const refund = nokosService.refundOnce(order.ref, providerStatus)
            patch.refunded = Boolean(refund?.order?.refunded || order.refunded)
        }
        const updated = nokosService.updateOrder(ref, patch) || { ...order, ...patch }
        return showOrder(env, updated)
    } catch (e) {
        return showOrder(env, order, `⚠️ Status belum bisa disegarkan: ${neutral(e)}\nOrder kamu tetap aman. Coba lagi sebentar lagi.`)
    }
}

export async function cancel(env, refArg) {
    bind(env)
    const { prefix } = env
    const ref = String(refArg || '').toUpperCase()
    if (!ref) return env.replyV1(`Contoh: ${prefix}nokoscancel NOK-XXXX`)
    const { order, error } = ownOrder(env, ref)
    if (error) return env.replyV1(error)
    if (!ACTIVE.has(String(order.status || '').toLowerCase())) {
        return showOrder(env, order, `ℹ️ Order berstatus *${statusLabel(order)}* dan tidak dapat dibatalkan.`)
    }
    try {
        const result = await nokosService.cancelOrderAndRefund(ref, 'manual_cancel')
        const latest = nokosService.getOrder(ref) || order
        if (result.delivered) return showOrder(env, latest)
        if (!result.confirmed) {
            return showOrder(env, latest, `⚠️ *Pembatalan ditolak provider*\n${neutral(result.message || 'Pembatalan belum dapat dikonfirmasi.')}\n\n✅ Order kamu tetap aman. Tetap tunggu OTP.`)
        }
        return showOrder(env, latest, result.refund ? `💰 Refund ${rp(latest.sellingPrice)} sudah dikreditkan ke saldo bot (satu kali).` : 'Tidak ada pemotongan saldo tercatat pada order ini.')
    } catch (e) {
        return showOrder(env, nokosService.getOrder(ref) || order, `⚠️ Pembatalan belum selesai: ${neutral(e)}\nJangan beli ulang. Order masih berjalan; cek lagi sebentar lagi.`)
    }
}

export default { bind, servers, services, countries, price, order, buyNow, buyByToken, status, cancel }
