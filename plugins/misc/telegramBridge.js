import telegramBridge from '../../library/telegramBridge.js'

const OWNER_ONLY = '⛔ Fitur Telegram Bridge hanya dapat digunakan oleh owner bot.'
const GROUP_ONLY = 'Gunakan perintah Telegram Bridge dari grup WhatsApp. Untuk menjaga keamanan, OTP dan password 2FA hanya boleh dimasukkan melalui chat pribadi bot.'
const INPUT_TIMEOUT_MS = 3 * 60 * 1000
const activeLogins = new Map()

function splitFirst(value) {
  const text = String(value || '').trim()
  const at = text.indexOf('|')
  return at < 0 ? [text, ''] : [text.slice(0, at).trim(), text.slice(at + 1).trim()]
}

function normalizeOwnerKey(value) {
  return String(value || '').trim().replace(/:\d+(?=@)/, '').toLowerCase()
}

function getOwnerJids(m) {
  const primaryValues = [
    m?.sender,
    m?.key?.participant,
    m?.key?.participantAlt,
    m?.participant,
    m?.participantAlt,
    ...(!m?.isGroup ? [m?.key?.remoteJid, m?.key?.remoteJidAlt, m?.chat] : [])
  ].filter(Boolean)
  const primaryKeys = new Set(primaryValues.map(normalizeOwnerKey))
  const matchedParticipant = m?.isGroup && Array.isArray(m?.metadata?.participants)
    ? m.metadata.participants.find(participant => [participant?.id, participant?.jid, participant?.lid, participant?.phoneNumber, participant?.pn]
      .filter(Boolean).some(value => primaryKeys.has(normalizeOwnerKey(value))))
    : null
  const values = [
    ...primaryValues,
    matchedParticipant?.id,
    matchedParticipant?.jid,
    matchedParticipant?.lid,
    matchedParticipant?.phoneNumber,
    matchedParticipant?.pn
  ]
  const result = []
  for (const value of values) {
    const raw = String(value || '').trim()
    if (!raw) continue
    const jid = raw.includes('@') ? raw : `${raw.replace(/\D/g, '')}@s.whatsapp.net`
    if (!/@(?:s\.whatsapp\.net|lid|hosted|hosted\.lid)$/i.test(jid)) continue
    const key = normalizeOwnerKey(jid)
    if (key && !result.includes(key)) result.push(key)
  }
  return result
}

function getOwnerJid(m) {
  const jids = getOwnerJids(m)
  return jids.find(jid => /@s\.whatsapp\.net$/i.test(jid)) || jids[0] || ''
}

function getActiveFlow(m) {
  return getOwnerJids(m).map(key => activeLogins.get(key)).find(Boolean) || null
}

function registerActiveFlow(flow, m) {
  flow.keys = getOwnerJids(m)
  if (!flow.keys.length && flow.ownerKey) flow.keys = [flow.ownerKey]
  for (const key of flow.keys) activeLogins.set(key, flow)
}

function unregisterActiveFlow(flow) {
  for (const key of flow?.keys || []) {
    if (activeLogins.get(key) === flow) activeLogins.delete(key)
  }
}

function normalizeTelegramPhone(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`
  if (digits.length < 8 || digits.length > 15 || digits.startsWith('0')) return ''
  return `+${digits}`
}

function formatDialogs(rows) {
  if (!rows.length) return '📭 Tidak ada chat Telegram yang cocok.'
  return [
    '📨 *TELEGRAM INBOX*',
    '',
    ...rows.map(row => `${row.index}. *${row.name}*${row.username ? ` (${row.username})` : ''}\n   ${row.type} • belum dibaca: ${row.unread}\n   ${row.preview || 'Tidak ada pratinjau pesan'}`)
  ].join('\n\n') + '\n\nGunakan *.tghistory nomor* untuk melihat pesan.'
}

function waitForWhatsAppInput(flow, stage) {
  return new Promise((resolve, reject) => {
    if (flow.cancelled) return reject(new Error('Login Telegram dibatalkan.'))
    if (flow.pending) return reject(new Error('Masih ada input Telegram yang menunggu.'))

    const isCode = stage === 'code'
    const pending = { stage, resolve, reject, timer: null }
    flow.pending = pending
    pending.timer = setTimeout(() => {
      if (flow.pending !== pending) return
      flow.pending = null
      reject(new Error(`Waktu memasukkan ${isCode ? 'OTP' : 'password 2FA'} habis. Mulai ulang .tgconnect +nomor dari grup WhatsApp.`))
    }, INPUT_TIMEOUT_MS)
    pending.timer.unref?.()

    const prompt = isCode
      ? '📨 *KODE LOGIN TELEGRAM*\n\nTelegram telah mengirim kode login. Masukkan kode ini hanya melalui chat pribadi bot dengan format:\n`.tgconnect code 12345`\n\nJangan kirim OTP ke grup atau kepada siapa pun.'
      : '🔐 *VERIFIKASI 2 LANGKAH TELEGRAM*\n\nAkun meminta password 2FA. Masukkan hanya melalui chat pribadi bot dengan format:\n`.tgconnect 2fa password_kamu`\n\nJangan kirim password ke grup atau kepada siapa pun.'
    Promise.resolve(flow.sendPrivate(prompt)).catch(error => {
      if (flow.pending === pending) flow.pending = null
      clearTimeout(pending.timer)
      reject(error)
    })
  })
}

function submitWhatsAppInput(flow, stage, value) {
  const pending = flow?.pending
  if (!pending || pending.stage !== stage) return false
  const input = String(value || '').trim()
  if (!input) return false
  if (stage === 'code' && !/^\d{4,8}$/.test(input)) return false
  if (stage === 'password' && input.length > 256) return false
  flow.pending = null
  clearTimeout(pending.timer)
  pending.resolve(input)
  return true
}

function cancelFlow(flow, reason = 'Login Telegram dibatalkan oleh owner.') {
  if (!flow) return
  flow.cancelled = true
  if (flow.pending) {
    const pending = flow.pending
    flow.pending = null
    clearTimeout(pending.timer)
    pending.reject(new Error(reason))
  }
}

export default {
  name: 'telegram-personal-bridge',
  commands: ['tgstatus', 'tginbox', 'tgsearch', 'tgopen', 'tghistory', 'tgreply', 'tgdisconnect', 'tgconnect'],
  async execute({ command, text, m, conn, replyV1, reply, isCreator, isOwner }) {
    const send = typeof replyV1 === 'function' ? replyV1 : reply
    if (typeof send !== 'function') return false
    if (!(isCreator || isOwner)) { await send(OWNER_ONLY); return true }

    const ownerJids = getOwnerJids(m)
    const ownerJid = getOwnerJid(m)
    const ownerKey = normalizeOwnerKey(ownerJid) || ownerJids[0]
    if (!ownerKey) { await send('❌ Identitas owner tidak dapat dibaca.'); return true }

    const input = String(text || '').trim()
    const codeMatch = command === 'tgconnect' && input.match(/^code\s+(\S+)$/i)
    const passwordMatch = command === 'tgconnect' && input.match(/^(?:2fa|password)\s+([\s\S]+)$/i)
    const isSecretInput = Boolean(codeMatch || passwordMatch)

    if (isSecretInput && !m?.isGroup) {
      const flow = getActiveFlow(m)
      if (codeMatch) {
        const code = codeMatch[1].replace(/\s+/g, '')
        if (!/^\d{4,8}$/.test(code)) { await send('❌ Format OTP tidak valid. Gunakan `.tgconnect code 12345`.'); return true }
        if (!submitWhatsAppInput(flow, 'code', code)) {
          await send('⚠️ Bot belum meminta OTP untuk akun ini. Mulai `.tgconnect +nomor` dari grup WhatsApp terlebih dahulu.')
          return true
        }
        await send('✅ OTP diterima. Xeryuu sedang memverifikasi ke Telegram.')
        return true
      }
      if (passwordMatch) {
        if (!submitWhatsAppInput(flow, 'password', passwordMatch[1])) {
          await send('⚠️ Bot belum meminta password 2FA untuk akun ini. Masukkan hanya setelah prompt 2FA muncul.')
          return true
        }
        await send('✅ Input 2FA diterima. Xeryuu sedang menyelesaikan login.')
        return true
      }
    }

    if (!m?.isGroup) {
      await send(GROUP_ONLY)
      return true
    }

    try {
      if (command === 'tgstatus') {
        const flow = getActiveFlow(m)
        const loginStatus = flow?.pending?.stage === 'code'
          ? 'Menunggu OTP di chat pribadi owner'
          : flow?.pending?.stage === 'password'
            ? 'Menunggu password 2FA di chat pribadi owner'
            : telegramBridge.isConnecting() ? 'Menghubungkan...' : 'Tidak ada proses login'
        await send(`📡 *TELEGRAM BRIDGE*\n\nStatus: ${telegramBridge.isConnected() ? '🟢 Terhubung' : '🔴 Tidak terhubung'}\nProses pairing: ${loginStatus}\nMode: Akun Telegram pribadi (MTProto)\nSession: terenkripsi di penyimpanan lokal\n\n${telegramBridge.isConnected() ? 'Gunakan .tginbox untuk melihat chat Telegram.' : 'Gunakan .tgconnect +nomor dari grup WhatsApp untuk memulai pairing.'}`)
        return true
      }

      if (command === 'tgconnect') {
        if (/^cancel$/i.test(input)) {
          const flow = getActiveFlow(m)
          if (!flow) { await send('ℹ️ Tidak ada proses pairing Telegram yang sedang berjalan untuk akun ini.'); return true }
          cancelFlow(flow)
          unregisterActiveFlow(flow)
          await telegramBridge.stop()
          await send('🛑 Proses pairing Telegram dibatalkan. Session yang sudah tersimpan tetap aman.')
          return true
        }

        if (isSecretInput) {
          await send('🔒 OTP dan password 2FA hanya boleh dimasukkan melalui chat pribadi bot. Buka chat pribadi bot untuk melanjutkan.')
          return true
        }

        if (telegramBridge.isConnected()) {
          await send('✅ Telegram Bridge sudah terhubung. Gunakan `.tginbox` untuk melihat pesan Telegram.')
          return true
        }
        if (!global.telegramBridgeConfig?.enabled) {
          await send('⚠️ Telegram Bridge belum aktif. Aktifkan `TELEGRAM_BRIDGE_ENABLED=true` dan isi API ID, API HASH, serta session key pada konfigurasi, lalu restart bot.')
          return true
        }
        if (getActiveFlow(m) || activeLogins.size > 0) {
          await send('⏳ Proses pairing Telegram masih berjalan. Ikuti prompt di chat pribadi owner atau gunakan `.tgconnect cancel`.')
          return true
        }

        const phoneNumber = normalizeTelegramPhone(input)
        if (!phoneNumber) {
          await send([
            '🔐 *TELEGRAM BRIDGE — PAIRING DARI GRUP*',
            '',
            'Jalankan dari grup WhatsApp mana pun yang kamu kelola:',
            '`.tgconnect +6281234567890`',
            '',
            'Telegram akan mengirim OTP. Bot meminta OTP dan password 2FA melalui chat pribadi owner agar tidak terlihat anggota grup.',
            'Masukkan OTP di chat pribadi bot dengan `.tgconnect code 12345`.',
            'Jika diminta 2FA, gunakan `.tgconnect 2fa password_kamu` di chat pribadi bot.',
            '',
            'Batalkan proses dari grup dengan `.tgconnect cancel`.'
          ].join('\n'))
          return true
        }

        if (typeof conn?.sendMessage !== 'function') {
          await send('❌ Koneksi WhatsApp tidak menyediakan sendMessage untuk mengirim prompt login secara pribadi.')
          return true
        }

        const groupSend = send
        const flow = {
          ownerKey,
          ownerJid,
          groupJid: m.chat,
          pending: null,
          cancelled: false,
          sendPrivate: message => conn.sendMessage(ownerJid, { text: String(message) }),
          sendGroup: message => groupSend(String(message))
        }
        registerActiveFlow(flow, m)
        await send(`🔄 Memulai pairing akun Telegram *${phoneNumber}*. OTP dan verifikasi 2FA akan diminta melalui chat pribadi bot, bukan di grup.`)

        const connectTask = telegramBridge.start({
          phoneNumber,
          requestInput: ({ stage }) => waitForWhatsAppInput(flow, stage)
        })
        void Promise.resolve(connectTask).then(async connected => {
          if (flow.cancelled) return
          if (connected && telegramBridge.isConnected()) {
            await flow.sendGroup('✅ *TELEGRAM BRIDGE BERHASIL TERHUBUNG*\n\nSession tersimpan terenkripsi. Gunakan `.tginbox`, `.tgsearch`, `.tgopen`, `.tghistory`, dan `.tgreply` dari grup WhatsApp.')
          } else {
            await flow.sendGroup('❌ Pairing Telegram belum berhasil. Periksa API ID/API HASH, koneksi VPS ke Telegram, atau ulangi `.tgconnect +nomor`. Detail teknis tersedia di console tanpa menampilkan OTP/password.')
          }
        }).catch(async error => {
          if (!flow.cancelled) await flow.sendGroup(`❌ Pairing Telegram gagal: ${String(error?.message || error).slice(0, 300)}`)
        }).finally(() => {
          if (flow.pending) {
            clearTimeout(flow.pending.timer)
            flow.pending = null
          }
          unregisterActiveFlow(flow)
        })
        return true
      }

      if (command === 'tgdisconnect') {
        const flow = getActiveFlow(m)
        if (flow) {
          cancelFlow(flow, 'Login dihentikan karena Telegram Bridge diputus.')
          unregisterActiveFlow(flow)
        }
        await telegramBridge.stop()
        await send('🔌 Koneksi Telegram Bridge diputus. Session terenkripsi tetap tersimpan agar bisa disambungkan kembali.')
        return true
      }

      if (!telegramBridge.isConnected()) {
        await send(global.telegramBridgeConfig?.enabled
          ? '❌ Telegram Bridge belum terhubung. Jalankan `.tgconnect +nomor` dari grup WhatsApp untuk pairing.'
          : '❌ Telegram Bridge belum aktif. Atur `TELEGRAM_BRIDGE_ENABLED=true` lalu restart bot.')
        return true
      }
      if (command === 'tginbox') {
        const rows = await telegramBridge.getDialogs(ownerKey, 20)
        await send(formatDialogs(rows))
        return true
      }
      if (command === 'tgsearch') {
        if (!String(text || '').trim()) { await send('Format: .tgsearch kata kunci'); return true }
        const rows = await telegramBridge.getDialogs(ownerKey, 20, text)
        await send(formatDialogs(rows))
        return true
      }
      if (command === 'tgopen' || command === 'tghistory') {
        const [indexText, limitText] = splitFirst(text)
        const index = Number(indexText)
        if (!Number.isInteger(index) || index < 1) { await send(`Format: .${command} nomor\nContoh: .${command} 1`); return true }
        const messages = await telegramBridge.getHistory(ownerKey, index, Number(limitText) || 10)
        if (!messages.length) { await send('📭 Belum ada pesan yang dapat ditampilkan.'); return true }
        await send('💬 *RIWAYAT TELEGRAM*\n\n' + messages.map(msg => `${msg.outgoing ? '➡️ Kamu' : '⬅️ Lawan chat'}${msg.date ? ` • ${msg.date}` : ''}\n${msg.text}\nID: ${msg.id}`).join('\n\n') + `\n\nBalas dengan *.tgreply ${index}|pesan*`)
        return true
      }
      if (command === 'tgreply') {
        const [indexText, message] = splitFirst(text)
        const index = Number(indexText)
        if (!Number.isInteger(index) || index < 1 || !message) { await send('Format: .tgreply nomor|isi pesan\nContoh: .tgreply 1|Halo, pesan diterima.'); return true }
        const name = await telegramBridge.sendReply(ownerKey, index, message)
        await send(`✅ Pesan terkirim ke *${name}* melalui akun Telegram pribadi.`)
        return true
      }
    } catch (error) {
      console.error('[TELEGRAM BRIDGE COMMAND]', error?.stack || error)
      const detail = String(error?.message || error)
      const authHint = /AUTH_KEY_UNREGISTERED|SESSION_REVOKED|SESSION_EXPIRED/i.test(detail)
        ? '\n\nSession Telegram tidak berlaku. Jalankan `.tgconnect +nomor` dari grup WhatsApp untuk pairing ulang.'
        : ''
      await send(`❌ Telegram Bridge: ${detail.slice(0, 300)}${authHint}`)
      return true
    }
    return false
  }
}
