/**
 * Antispam plugin (lightweight, per-group).
 * Mendeteksi pesan cepat/berulang per user di grup.
 *
 * Handler API (dipakai src/handler.js):
 *   checkSpam(m, sock, db) -> boolean
 *   handleSpamAction(m, sock, db) -> Promise<void>|void
 */
const config = require('../../config')

const pluginConfig = {
  name: 'antispam',
  alias: ['spam'],
  category: 'group',
  description: 'Anti spam pesan berulang/cepat di grup (dengan pengaturan)',
  usage: '.antispam <on/off/status/set/reset>',
  example: '.antispam on',
  isGroup: true,
  isAdmin: true,
  isBotAdmin: false,
  isOwner: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true
}

const DEFAULTS = {
  windowMs: 7000,
  maxHits: 5,
  warnCooldownMs: 10000,
  kickAfter: 3,
  action: 'warn' // warn | delete | kick
}

// memory state: chatId -> senderJid -> state
const spamState = new Map()

function now() { return Date.now() }

function getChatState(chatId, sender) {
  if (!spamState.has(chatId)) spamState.set(chatId, new Map())
  const chatMap = spamState.get(chatId)
  if (!chatMap.has(sender)) {
    chatMap.set(sender, { hits: [], lastWarnAt: 0, warns: 0, lastText: '', lastSeen: 0 })
  }
  return chatMap.get(sender)
}

function getGroupSettings(db, chatId) {
  const g = db.getGroup(chatId) || {}
  const s = g.antispamSettings || {}
  return {
    enabled: g.antispam === true,
    windowMs: clampInt(s.windowMs, 3000, 30000, DEFAULTS.windowMs),
    maxHits: clampInt(s.maxHits, 3, 20, DEFAULTS.maxHits),
    warnCooldownMs: clampInt(s.warnCooldownMs, 3000, 60000, DEFAULTS.warnCooldownMs),
    kickAfter: clampInt(s.kickAfter, 2, 10, DEFAULTS.kickAfter),
    action: ['warn', 'delete', 'kick'].includes(s.action) ? s.action : DEFAULTS.action
  }
}

function clampInt(v, min, max, def) {
  const n = Number(v)
  if (!Number.isFinite(n)) return def
  return Math.max(min, Math.min(max, Math.floor(n)))
}

function normalizeText(m) {
  const raw =
    m?.body ||
    m?.text ||
    m?.message?.conversation ||
    m?.message?.extendedTextMessage?.text ||
    m?.message?.imageMessage?.caption ||
    m?.message?.videoMessage?.caption ||
    ''
  return String(raw).trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 500)
}

async function checkSpam(m, _sock, db) {
  try {
    if (!m?.isGroup || !m?.sender || !m?.chat) return false
    if (m.fromMe || m.isOwner || m.isAdmin) return false
    if (m.isCommand) return false

    const cfg = getGroupSettings(db, m.chat)
    if (!cfg.enabled) return false

    const text = normalizeText(m)
    // abaikan pesan kosong/sangat pendek (stiker/media tanpa caption sering kosong)
    if (!text || text.length < 2) return false

    const st = getChatState(m.chat, m.sender)
    const t = now()

    // simpan hit dalam window
    st.hits = st.hits.filter(ts => (t - ts) <= cfg.windowMs)
    st.hits.push(t)

    // burst teks sama juga dianggap spam
    const sameTextBurst = st.lastText === text && st.hits.length >= Math.max(3, Math.floor(cfg.maxHits / 2))
    st.lastText = text
    st.lastSeen = t

    const isSpam = st.hits.length >= cfg.maxHits || sameTextBurst
    if (isSpam) {
      m.__spamDetected = {
        hits: st.hits.length,
        windowMs: cfg.windowMs,
        sameTextBurst,
        textSample: text.slice(0, 60)
      }
    }
    return isSpam
  } catch {
    return false
  }
}

async function handleSpamAction(m, sock, db) {
  try {
    if (!m?.isGroup || !m?.sender || !m?.chat) return
    const cfg = getGroupSettings(db, m.chat)
    if (!cfg.enabled) return

    const st = getChatState(m.chat, m.sender)
    const t = now()
    if ((t - st.lastWarnAt) < cfg.warnCooldownMs) return
    st.lastWarnAt = t
    st.warns += 1

    // hapus pesan spam bila memungkinkan
    try { await sock.sendMessage(m.chat, { delete: m.key }) } catch {}

    const senderTag = m.sender.split('@')[0]
    const template = config.groupProtection?.antispamWarn
      || '⚠️ @%user% terdeteksi spam (%count% pesan/%window%s). Mohon pelan-pelan ya.'
    const warnText = template
      .replace(/%user%/g, senderTag)
      .replace(/%count%/g, String(m.__spamDetected?.hits || st.hits.length || 0))
      .replace(/%window%/g, String(Math.round(cfg.windowMs / 1000)))

    const detail =
      `\n> Peringatan: *${st.warns}/${cfg.kickAfter}*` +
      `\n> Aksi: *${cfg.action.toUpperCase()}*` +
      (m.__spamDetected?.sameTextBurst ? '\n> Terdeteksi: pesan sama berulang' : '')

    await sock.sendMessage(m.chat, {
      text: warnText + detail,
      mentions: [m.sender]
    }).catch(() => {})

    // action escalation
    const shouldKick = (cfg.action === 'kick') && st.warns >= cfg.kickAfter
    if (shouldKick) {
      if (m.isBotAdmin) {
        try {
          await sock.groupParticipantsUpdate(m.chat, [m.sender], 'remove')
          await sock.sendMessage(m.chat, {
            text: `🚫 @${senderTag} dikeluarkan karena spam berulang.`,
            mentions: [m.sender]
          }).catch(() => {})
          st.warns = 0
          st.hits = []
          st.lastText = ''
        } catch (e) {
          await sock.sendMessage(m.chat, {
            text: `⚠️ Gagal kick @${senderTag}: ${e.message || 'bot bukan admin / error'}`,
            mentions: [m.sender]
          }).catch(() => {})
        }
      } else {
        await sock.sendMessage(m.chat, {
          text: `⚠️ Mode aksi KICK aktif, tapi bot bukan admin. Jadikan bot admin agar bisa menindak spammer.`
        }).catch(() => {})
      }
    }
  } catch {}
}

function formatCfg(cfg) {
  return (
    `> Status: *${cfg.enabled ? '✅ ON' : '❌ OFF'}*\n` +
    `> Window: *${Math.round(cfg.windowMs / 1000)}s*\n` +
    `> Batas pesan: *${cfg.maxHits}*\n` +
    `> Cooldown warn: *${Math.round(cfg.warnCooldownMs / 1000)}s*\n` +
    `> Kick setelah: *${cfg.kickAfter} peringatan*\n` +
    `> Mode aksi: *${cfg.action.toUpperCase()}*`
  )
}

async function handler(m, { sock }) {
  const { getDatabase } = require('../../src/lib/database')
  const db = getDatabase()
  const args = m.args || []
  const sub = (args[0] || 'status').toLowerCase()
  const group = db.getGroup(m.chat) || {}
  if (!group.antispamSettings || typeof group.antispamSettings !== 'object') group.antispamSettings = {}
  const cfg = getGroupSettings(db, m.chat)

  if (sub === 'status' || sub === 'info') {
    return m.reply(
      `🛡️ *ᴀɴᴛɪsᴘᴀᴍ ɢʀᴏᴜᴘ*\n\n` +
      formatCfg(cfg) + `\n\n` +
      `*Command:*\n` +
      `> \`${m.prefix}antispam on\` - aktifkan\n` +
      `> \`${m.prefix}antispam off\` - nonaktifkan\n` +
      `> \`${m.prefix}antispam set limit <3-20>\`\n` +
      `> \`${m.prefix}antispam set window <3-30>\` (detik)\n` +
      `> \`${m.prefix}antispam set kickafter <2-10>\`\n` +
      `> \`${m.prefix}antispam set action <warn|delete|kick>\`\n` +
      `> \`${m.prefix}antispam reset\` - reset pengaturan grup ini\n\n` +
      `*Catatan:*\n` +
      `> Owner/admin grup dibebaskan dari deteksi.\n` +
      `> Aksi KICK butuh bot admin.`
    )
  }

  if (sub === 'on') {
    group.antispam = true
    db.setGroup(m.chat, group)
    m.react?.('✅')
    return m.reply('✅ Antispam diaktifkan untuk grup ini.\n\n' + formatCfg(getGroupSettings(db, m.chat)))
  }

  if (sub === 'off') {
    group.antispam = false
    db.setGroup(m.chat, group)
    m.react?.('❌')
    return m.reply('❌ Antispam dinonaktifkan untuk grup ini.')
  }

  if (sub === 'reset') {
    group.antispamSettings = {}
    group.antispam = false
    db.setGroup(m.chat, group)
    // clear memory state for this chat
    spamState.delete(m.chat)
    m.react?.('✅')
    return m.reply('✅ Pengaturan antispam grup ini direset ke default (OFF).')
  }

  if (sub === 'set') {
    const key = (args[1] || '').toLowerCase()
    const val = (args[2] || '').toLowerCase()
    if (!key) {
      return m.reply(`Gunakan:\n> ${m.prefix}antispam set limit <3-20>\n> ${m.prefix}antispam set window <3-30>\n> ${m.prefix}antispam set kickafter <2-10>\n> ${m.prefix}antispam set action <warn|delete|kick>`)
    }

    if (key === 'limit' || key === 'max' || key === 'maxhits') {
      const n = Number(val)
      if (!Number.isFinite(n) || n < 3 || n > 20) return m.reply('❌ Nilai limit harus angka 3-20.')
      group.antispamSettings.maxHits = Math.floor(n)
    } else if (key === 'window' || key === 'durasi') {
      const n = Number(val)
      if (!Number.isFinite(n) || n < 3 || n > 30) return m.reply('❌ Nilai window harus 3-30 detik.')
      group.antispamSettings.windowMs = Math.floor(n) * 1000
    } else if (key === 'kickafter' || key === 'warnlimit') {
      const n = Number(val)
      if (!Number.isFinite(n) || n < 2 || n > 10) return m.reply('❌ Nilai kickafter harus 2-10.')
      group.antispamSettings.kickAfter = Math.floor(n)
    } else if (key === 'action' || key === 'aksi' || key === 'mode') {
      if (!['warn', 'delete', 'kick'].includes(val)) return m.reply('❌ Aksi harus: warn, delete, atau kick.')
      group.antispamSettings.action = val
    } else if (key === 'cooldown') {
      const n = Number(val)
      if (!Number.isFinite(n) || n < 3 || n > 60) return m.reply('❌ Cooldown warn harus 3-60 detik.')
      group.antispamSettings.warnCooldownMs = Math.floor(n) * 1000
    } else {
      return m.reply(`❌ Key tidak dikenal: *${key}*\nGunakan: limit/window/kickafter/action/cooldown`)
    }

    db.setGroup(m.chat, group)
    m.react?.('✅')
    return m.reply('✅ Pengaturan antispam diperbarui.\n\n' + formatCfg(getGroupSettings(db, m.chat)))
  }

  return m.reply(`❌ Subcommand tidak dikenal.\nGunakan: \`${m.prefix}antispam status\``)
}

module.exports = {
  config: pluginConfig,
  handler,
  checkSpam,
  handleSpamAction
}
