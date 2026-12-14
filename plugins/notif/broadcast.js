import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "broadcast":
{
    if (!isCreator) return replyV1(mess.owner)

    const scheduledBroadcastCommand = command === 'broadcast' || command === 'bc'
    const firstBroadcastArg = String(args[0] || '').trim()
    if (scheduledBroadcastCommand && /^(jadwal|schedule|list)$/i.test(firstBroadcastArg)) {
        const schedules = scheduledBroadcastService.listSchedules()
        const lines = schedules.map(item =>
            \`• Slot \${item.id.replace('slot-', '')} — *\${item.time} WIB* \${item.enabled ? '🟢' : '🔴'}\\n  \${item.message.replace(/[\\r\\n]+/g, ' ').slice(0, 95)}\`
        )
        return replyV1(
            \`🕒 *JADWAL BROADCAST OTOMATIS*\\n\\n\` +
            \`\${lines.length ? lines.join('\\n\\n') : 'Belum ada jadwal tersimpan.'}\\n\\n\` +
            \`Zona waktu: WIB (Asia/Jakarta)\\n\` +
            \`Slot terpakai: \${schedules.length}/5\\n\\n\` +
            \`Tambah/ubah: \${prefix}broadcast 15.00 Pesan broadcast\\n\` +
            \`Hapus slot: \${prefix}broadcast hapus 1\\n\` +
            \`Ulangi jadwal: \${prefix}broadcast ulang 1\\n\` +
            \`Lihat daftar: \${prefix}broadcast jadwal\\n\\n\` +
            \`Jadwal berjalan setiap hari. Bot harus online saat waktu jadwal.\`
        )
    }
    if (scheduledBroadcastCommand && /^(hapus|delete|remove|del)$/i.test(firstBroadcastArg)) {
        const selector = String(args[1] || '').trim()
        if (!selector) return replyV1(\`Format: \${prefix}broadcast hapus <nomor-slot|HH.MM>\\nContoh: \${prefix}broadcast hapus 1\`)
        const removed = scheduledBroadcastService.removeSchedule(selector)
        if (!removed) return replyV1('❌ Slot jadwal tidak ditemukan. Gunakan .broadcast jadwal untuk melihat daftar.')
        return replyV1(\`✅ Jadwal slot \${removed.id.replace('slot-', '')} (\${removed.time} WIB) berhasil dihapus.\`)
    }
    if (scheduledBroadcastCommand && /^(ulang|retry|run)$/i.test(firstBroadcastArg)) {
        const selector = String(args[1] || '').trim()
        if (!selector) return replyV1(\`Format: \${prefix}broadcast ulang <nomor-slot|HH.MM>\\nContoh: \${prefix}broadcast ulang 15.30\`)
        const retried = scheduledBroadcastService.retrySchedule(selector)
        if (!retried) return replyV1('❌ Jadwal tidak ditemukan. Gunakan .broadcast jadwal untuk melihat daftar.')
        return replyV1(
            \`🔁 *JADWAL DIMASUKKAN ULANG KE ANTREAN*\\n\\n\` +
            \`🕒 Slot \${retried.id.replace('slot-', '')} — \${retried.time} WIB\\n\` +
            \`Jika waktunya sudah lewat hari ini, bot akan mencoba lagi dalam beberapa detik. Jika belum, jadwal tetap menunggu jam tersebut.\\n\\n\` +
            \`Catatan: bila progres dari percobaan lama tidak tersedia, pengulangan dimulai dari awal dan grup yang sempat menerima pesan mungkin menerima duplikat.\`
        )
    }
    const scheduledTime = scheduledBroadcastService.normalizeTime(firstBroadcastArg)
    if (scheduledBroadcastCommand && scheduledTime) {
        const inlineMessage = args.slice(1).join(' ').trim()
        const quotedMessage = String(m.quoted?.text || m.quoted?.body || m.quoted?.caption || '').trim()
        const scheduledMessage = inlineMessage || quotedMessage
        if (!scheduledMessage) {
            return replyV1(
                \`🕒 *ATUR BROADCAST TERJADWAL*\\n\\n\` +
                \`Tambahkan isi pesan setelah jam, contoh:\\n\` +
                \`\${prefix}broadcast \${scheduledTime} Informasi dari owner\\n\\n\` +
                \`Atau balas pesan teks lalu kirim: \${prefix}broadcast \${scheduledTime}\\n\\n\` +
                \`Maksimal 5 jadwal aktif. Gunakan \${prefix}broadcast jadwal untuk melihat daftar.\`
            )
        }
        try {
            const saved = scheduledBroadcastService.saveSchedule({ time: scheduledTime, message: scheduledMessage, notifyJid: m.sender })
            return replyV1(
                \`✅ *BROADCAST TERJADWAL TERSIMPAN*\\n\\n\` +
                \`🗓️ Slot: \${saved.id.replace('slot-', '')}/5\\n\` +
                \`🕒 Jam: *\${saved.time} WIB* (Asia/Jakarta)\\n\` +
                \`🔁 Pengulangan: setiap hari\\n\` +
                \`📝 Pesan: \${saved.message.replace(/[\\r\\n]+/g, ' ').slice(0, 180)}\\n\\n\` +
                \`Gunakan \${prefix}broadcast jadwal untuk melihat semua jadwal atau \${prefix}broadcast hapus \${saved.id.replace('slot-', '')} untuk menghapus slot ini.\`
            )
        } catch (error) {
            return replyV1(\`❌ Gagal menyimpan jadwal: \${error?.message || error}\`)
        }
    }

    const broadcastMediaType = command === 'bcimage' ? 'image' : command === 'bcvideo' ? 'video' : 'text'
    if (!text && broadcastMediaType === 'text') {
        return sendXeryuuImageReply(
            \`📣 FORMAT BROADCAST\\n\\n\` +
            \`• \${prefix}broadcast 10 Halo semuanya\\n\` +
            \`  Mengirim ke maksimal 10 grup non-blacklist.\\n\\n\` +
            \`• \${prefix}broadcast Halo semuanya\\n\` +
            \`  Mengirim teks ke semua grup non-blacklist.\\n\\n\` +
            \`• Balas foto dengan \${prefix}bcimage [caption]\\n\` +
            \`• Balas video dengan \${prefix}bcvideo [caption]\\n\` +
            \`  Keduanya memakai blacklist dan jeda broadcast yang sama.\\n\\n\` +
            \`• \${prefix}stopbroadcast\\n\` +
            \`  Menghentikan broadcast aktif tanpa restart panel.\\n\\n\` +
            \`• \${prefix}broadcaststatus\\n\` +
            \`  Melihat progres broadcast.\\n\\n\` +
            \`• \${prefix}broadcast 15.00 Pesan otomatis\\n\` +
            \`  Menjadwalkan broadcast harian (maksimal 5 slot).\\n\` +
            \`• \${prefix}broadcast jadwal / \${prefix}broadcast hapus 1\\n\` +
            \`  Melihat atau menghapus jadwal tersimpan.\\n\` +
            \`• \${prefix}broadcast ulang 1\\n\` +
            \`  Memasukkan ulang jadwal yang gagal atau terlewat.\`
        )
    }

    const state = global.broadcastState
    if (state?.active) {
        return replyV1(\`⚠️ Broadcast masih berjalan. Gunakan \${prefix}broadcaststatus untuk melihat progres atau \${prefix}stopbroadcast untuk menghentikannya.\`)
    }

    let broadcastMediaBuffer = null
    let broadcastMediaMime = ''
    let messageText = String(text || '').trim()
    if (broadcastMediaType !== 'text') {
        const mediaQuote = m.quoted || ((m.mimetype || m.msg?.mimetype || m.message?.imageMessage || m.message?.videoMessage) ? m : null)
        if (!mediaQuote) return replyV1(\`Balas pesan \${broadcastMediaType === 'image' ? 'foto' : 'video'} dengan \${prefix}\${command} [caption].\`)
        const mediaContent = mediaQuote.msg || mediaQuote.message || mediaQuote
        const mediaTypeKey = mediaQuote.mtype || mediaQuote.type || Object.keys(mediaContent || {}).find(key => key === 'imageMessage' || key === 'videoMessage') || ''
        const mediaNode = mediaContent?.[mediaTypeKey] || mediaContent?.imageMessage || mediaContent?.videoMessage || {}
        broadcastMediaMime = String(mediaNode.mimetype || mediaQuote.mimetype || mediaQuote.msg?.mimetype || '').toLowerCase()
        const correctMime = broadcastMediaType === 'image' ? /^image\\//.test(broadcastMediaMime) : /^video\\//.test(broadcastMediaMime)
        if (!correctMime) return replyV1(\`❌ \${command} memerlukan \${broadcastMediaType === 'image' ? 'foto' : 'video'}. Balas media yang sesuai.\`)
        try {
            broadcastMediaBuffer = await downloadHd2MediaBuffer(mediaQuote)
            const maxBytes = broadcastMediaType === 'image' ? 18 * 1024 * 1024 : 42 * 1024 * 1024
            if (!Buffer.isBuffer(broadcastMediaBuffer) || !broadcastMediaBuffer.length) throw new Error('Media kosong atau tidak terbaca.')
            if (broadcastMediaBuffer.length > maxBytes) throw new Error(\`Ukuran media terlalu besar. Batas \${broadcastMediaType === 'image' ? '18 MB' : '42 MB'}.\`)
        } catch (error) {
            return replyV1(\`❌ Media broadcast gagal dibaca: \${String(error?.message || error).slice(0, 180)}\`)
        }
        if (!messageText) messageText = '📢 Informasi dari developer Xeryuu-MD.'
    }

    let requestedLimit = null
    const firstArg = String(args[0] || '').trim().toLowerCase()
    if (/^\\d+$/.test(firstArg)) {
        requestedLimit = Number.parseInt(firstArg, 10)
        const parsedCaption = args.slice(1).join(' ').trim()
        if (broadcastMediaType === 'text' || parsedCaption) messageText = parsedCaption
        if (!Number.isSafeInteger(requestedLimit) || requestedLimit < 1) {
            return replyV1(\`❌ Jumlah grup harus angka minimal 1. Contoh: \${prefix}broadcast 10 Pesan kamu\`)
        }
    } else if (firstArg === 'all' || firstArg === 'semua') {
        requestedLimit = null
        const parsedCaption = args.slice(1).join(' ').trim()
        if (broadcastMediaType === 'text' || parsedCaption) messageText = parsedCaption
    }
    if (!messageText && broadcastMediaType === 'text') return replyV1(\`❌ Pesan broadcast tidak boleh kosong. Contoh: \${prefix}broadcast 10 Halo semuanya\`)

    const sendBroadcastNotice = async caption => {
        const targetSocket = global.mainSocket || conn
        if (!isXeryuuBroadcastSocketReady(targetSocket)) {
            console.warn('[BROADCAST] Notifikasi belum dikirim karena socket WhatsApp belum siap.')
            return false
        }
        const targetChat = state.startChat || m.chat
        const imageBuffer = readProjectAsset('media/xeryuu.png')
        try {
            if (Buffer.isBuffer(imageBuffer) && imageBuffer.length) {
                await targetSocket.sendMessage(targetChat, {
                    image: imageBuffer,
                    caption: String(caption ?? ''),
                    mentions: [m.sender].filter(Boolean)
                }, { quoted: m })
            } else {
                await targetSocket.sendMessage(targetChat, {
                    text: String(caption ?? ''),
                    mentions: [m.sender].filter(Boolean)
                }, { quoted: m })
            }
            return true
        } catch (error) {
            if (isXeryuuBroadcastConnectionError(error)) {
                console.warn('[BROADCAST NOTICE]', error?.message || error)
                return false
            }
            console.warn('[BROADCAST NOTICE IMAGE FALLBACK]', error?.message || error)
            try {
                const latestSocket = global.mainSocket || targetSocket
                if (!isXeryuuBroadcastSocketReady(latestSocket)) return false
                await latestSocket.sendMessage(targetChat, {
                    text: String(caption ?? ''),
                    mentions: [m.sender].filter(Boolean)
                }, { quoted: m })
                return true
            } catch (fallbackError) {
                console.warn('[BROADCAST NOTICE FALLBACK]', fallbackError?.message || fallbackError)
                return false
            }
        }
    }

    Object.assign(state, {
        active: true,
        stopRequested: false,
        status: 'preparing',
        startedAt: Date.now(),
        finishedAt: 0,
        targetCount: 0,
        processed: 0,
        sent: 0,
        failed: 0,
        skippedBlacklist: 0,
        limit: requestedLimit,
        currentJid: '',
        startChat: m.chat,
        lastError: ''
    })

    try {
        const groups = await fetchXeryuuBroadcastGroups(conn, state)
        if (state.stopRequested) {
            state.status = 'stopped'
            return await sendBroadcastNotice(\`🛑 BROADCAST DIBATALKAN SEBELUM PENGIRIMAN\\n\\n📨 Terkirim: 0\\n📊 Target: belum ditentukan\`)
        }
        if (!groups) throw new Error('Daftar grup tidak tersedia setelah koneksi terputus.')

        if (!global.db.groups || typeof global.db.groups !== 'object') global.db.groups = {}
        const allIds = Object.keys(groups || {})
        const blockedIds = allIds.filter(jid => persistentGroupSettings.isGroupBlacklisted(jid, 'blacklistjpm', global.db))
        const blockedSet = new Set(blockedIds)
        const eligibleIds = allIds.filter(jid => !blockedSet.has(jid))
        const ids = requestedLimit === null ? eligibleIds : eligibleIds.slice(0, requestedLimit)
        state.skippedBlacklist = blockedIds.length
        state.targetCount = ids.length

        if (state.stopRequested) {
            state.status = 'stopped'
            return await sendBroadcastNotice(\`🛑 BROADCAST DIBATALKAN SEBELUM PENGIRIMAN\\n\\n📨 Terkirim: 0\\n📊 Target: \${ids.length} grup\`)
        }
        if (!ids.length) {
            state.status = 'completed'
            return await sendBroadcastNotice(
                \`❌ Tidak ada grup tujuan yang aktif.\\n\` +
                \`Total grup: \${allIds.length}\\nBlacklist: \${blockedIds.length}\\n\` +
                \`Atur daftar melalui \${prefix}blacklistbroadcast.\`
            )
        }

        state.status = 'running'
        const requestedLabel = requestedLimit === null ? 'Semua grup yang diizinkan' : \`Maksimal \${requestedLimit} grup\`
        await sendBroadcastNotice(
            \`📢 BROADCAST DIMULAI\\n\\n\` +
            \`🎯 Mode: \${requestedLabel}\\n\` +
            \`📊 Target aktual: \${ids.length} grup\\n\` +
            \`🚫 Dilewati blacklist: \${blockedIds.length} grup\\n\\n\` +
            \`Ketik \${prefix}stopbroadcast untuk menghentikan kapan saja, tanpa restart panel.\\n\` +
            \`Ketik \${prefix}broadcaststatus untuk melihat progres.\`
        )

        const delayMs = Math.max(8000, Number(global.delayJpm || 8000))
        let fatalError = ''
        for (let index = 0; index < ids.length; index++) {
            if (state.stopRequested) break
            const jid = ids[index]
            state.currentJid = jid
            let delivered = false
            let connectionRetries = 0
            let rateLimitRetries = 0

            while (!delivered && !state.stopRequested) {
                const ready = await waitForXeryuuBroadcastSocket(conn, state, { timeoutMs: 10 * 60 * 1000 })
                if (ready.stopped) break
                if (!ready.socket) {
                    fatalError = 'Koneksi WhatsApp tidak pulih dalam 10 menit. Broadcast dihentikan agar tidak terus gagal pada semua grup.'
                    state.failed++
                    state.lastError = fatalError
                    break
                }

                const sendSocket = ready.socket
                try {
                    const broadcastCaption = \`📢 INFORMASI OWNER\\n\\n\${messageText}\`
                    const broadcastPayload = broadcastMediaType === 'image'
                        ? { image: broadcastMediaBuffer, mimetype: broadcastMediaMime || 'image/jpeg', caption: broadcastCaption }
                        : broadcastMediaType === 'video'
                            ? { video: broadcastMediaBuffer, mimetype: broadcastMediaMime || 'video/mp4', caption: broadcastCaption }
                            : { text: broadcastCaption }
                    await sendSocket.sendMessage(jid, broadcastPayload, { quoted: qlocJpm })
                    state.sent++
                    delivered = true
                    state.status = 'running'
                } catch (error) {
                    const message = String(error?.message || error || 'Unknown error')
                    if (isXeryuuBroadcastRateLimitError(error)) {
                        if (rateLimitRetries >= XERYUU_BROADCAST_RATE_LIMIT_BACKOFF_MS.length) {
                            fatalError = \`WhatsApp masih membatasi pengiriman (rate-overlimit) setelah \${rateLimitRetries} percobaan. Broadcast dihentikan agar tidak memperparah pembatasan. Target saat ini belum terkonfirmasi; coba lanjutkan nanti.\`
                            state.failed++
                            state.lastError = fatalError
                            console.warn('[BROADCAST RATE LIMIT]', jid, message)
                            break
                        }
                        const waitMs = xeryuuBroadcastRateLimitBackoffMs(rateLimitRetries)
                        rateLimitRetries++
                        state.status = 'rate-limited-wait'
                        state.lastError = \`WhatsApp rate-limit. Percobaan \${rateLimitRetries}/\${XERYUU_BROADCAST_RATE_LIMIT_BACKOFF_MS.length}; menunggu \${Math.ceil(waitMs / 1000)} detik.\`
                        console.warn(\`[BROADCAST RATE LIMIT] \${jid}: jeda \${waitMs}ms (\${rateLimitRetries}/\${XERYUU_BROADCAST_RATE_LIMIT_BACKOFF_MS.length}).\`)
                        if (!(await waitXeryuuBroadcastDelay(waitMs, state))) break
                        continue
                    }
                    if (isXeryuuBroadcastConnectionError(error) || sendSocket.isConnected === false) {
                        if (connectionRetries >= 3) {
                            fatalError = \`Koneksi berulang kali tertutup ketika mengirim ke \${jid}. Broadcast dihentikan untuk mencegah percobaan tanpa akhir.\`
                            state.failed++
                            state.lastError = fatalError
                            console.error('[BROADCAST CONNECTION]', jid, message)
                            break
                        }
                        connectionRetries++
                        state.status = 'waiting-connection'
                        console.warn(\`[BROADCAST] Koneksi tertutup di target \${jid}; menunggu socket baru (\${connectionRetries}/3).\`)
                        const recovered = await waitForXeryuuBroadcastSocket(conn, state, {
                            excludeSocket: sendSocket,
                            timeoutMs: 10 * 60 * 1000
                        })
                        if (recovered.stopped) break
                        if (!recovered.socket) {
                            fatalError = 'Koneksi WhatsApp tidak pulih dalam 10 menit setelah terputus saat broadcast.'
                            state.failed++
                            state.lastError = fatalError
                            break
                        }
                        continue
                    }
                    state.failed++
                    console.error('[BROADCAST]', jid, message)
                    break
                }
            }

            if (fatalError || (state.stopRequested && !delivered)) break
            state.processed = index + 1

            if (index < ids.length - 1 && !state.stopRequested) {
                let elapsed = 0
                while (elapsed < delayMs && !state.stopRequested) {
                    const chunk = Math.min(200, delayMs - elapsed)
                    await sleep(chunk)
                    elapsed += chunk
                }
            }
        }

        const stopped = Boolean(state.stopRequested)
        state.status = fatalError ? 'failed' : stopped ? 'stopped' : 'completed'
        state.lastError = fatalError || ''
        state.currentJid = ''
        const finalHeading = fatalError
            ? '⚠️ BROADCAST TERHENTI KARENA ERROR / RATE-LIMIT'
            : stopped ? '🛑 BROADCAST DIHENTIKAN' : '✅ BROADCAST SELESAI'
        return await sendBroadcastNotice(
            \`\${finalHeading}\\n\\n\` +
            \`📨 Terkirim: \${state.sent}\\n\` +
            \`❌ Gagal: \${state.failed}\\n\` +
            \`📍 Diproses: \${state.processed}/\${state.targetCount} grup\\n\` +
            \`⏳ Belum diproses: \${Math.max(0, state.targetCount - state.processed)} grup\\n\` +
            \`🚫 Dilewati blacklist: \${blockedIds.length} grup\\n\` +
            \`📊 Total grup terdaftar: \${allIds.length}\` +
            (fatalError ? \`\\n\\nDetail: \${fatalError}\` : '')
        )
    } catch (error) {
        state.status = state.stopRequested ? 'stopped' : 'failed'
        state.lastError = String(error?.message || error)
        console.error('[BROADCAST ERROR]', error?.stack || error)
        return await sendBroadcastNotice(\`❌ Broadcast gagal: \${error?.message || error}\`)
    } finally {
        state.active = false
        state.finishedAt = Date.now()
        state.currentJid = ''
        state.stopRequested = false
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:broadcast",
  commands: ["broadcast"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
