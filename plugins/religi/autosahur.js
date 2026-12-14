/**
 * Auto Sahur Reminder
 * - Mengirim pengingat sahur otomatis ke grup yang mengaktifkan notif.
 * - Setting disimpan di database global (autoSahur*) agar konsisten dengan scheduler lain.
 *
 * Commands (owner):
 *  .autosahur on/off/status
 *  .autosahur time HH:mm
 *  .autosahur msg <teks>
 *  .autosahur test
 */
const config = require('../../config')
const { getDatabase } = require('../../src/lib/database')

const pluginConfig = {
  name: 'autosahur',
  alias: ['sahur', 'remindersahur'],
  category: 'religi',
  description: 'Pengingat sahur otomatis (jadwal + pesan custom)',
  usage: '.autosahur <on/off/status/time/msg/test>',
  example: '.autosahur time 03:30',
  isOwner: true,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 0,
  isEnabled: true
}

let interval = null
let lastNotifiedKey = ''

function getWibTime(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(date)
  } catch {
    const d = new Date(date.getTime() + 7 * 60 * 60 * 1000)
    return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
  }
}

function getWibDateKey(date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(date)
    const obj = Object.fromEntries(parts.map(p => [p.type, p.value]))
    return `${obj.year}-${obj.month}-${obj.day}`
  } catch {
    const d = new Date(date.getTime() + 7 * 60 * 60 * 1000)
    return d.toISOString().slice(0, 10)
  }
}

function normalizeTime(str) {
  const m = String(str || '').trim().match(/^(\d{1,2})[:.](\d{1,2})$/)
  if (!m) return null
  const hh = Number(m[1]); const mm = Number(m[2])
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

function getSettings(db) {
  const enabled = db.setting('autoSahur') === true
  const time = normalizeTime(db.setting('autoSahurTime') || '03:30') || '03:30'
  const msg = db.setting('autoSahurMessage') ||
    '🌙 *PENGINGAT SAHUR*\n\n> Hai sahabat, waktu sahur sudah tiba.\n> Jangan lupa makan sahur dan niat puasa ya 🤲\n\n_#AutoSahur_'
  return { enabled, time, msg }
}

async function sendSahurToGroups(sock, messageText, { testChat = null } = {}) {
  const db = getDatabase()
  const saluranId = config.saluran?.id || '120363208449943317@newsletter'
  const saluranName = config.saluran?.name || config.bot?.name || 'Bot'
  const contextInfo = {
    forwardingScore: 9999,
    isForwarded: true,
    forwardedNewsletterMessageInfo: { newsletterJid: saluranId, newsletterName: saluranName, serverMessageId: 127 }
  }

  if (testChat) {
    await sock.sendMessage(testChat, { text: messageText, contextInfo })
    return { sent: 1, skipped: 0 }
  }

  let groupsObj = {}
  try { groupsObj = await sock.groupFetchAllParticipating() } catch { groupsObj = {} }
  const ids = Object.keys(groupsObj || {})
  let sent = 0, skipped = 0

  for (const gid of ids) {
    const g = db.getGroup(gid) || {}
    // default: ikut ON kalau global aktif; bisa dimatikan per grup via notifSahur=false
    if (g.notifSahur === false) { skipped++; continue }
    try {
      await sock.sendMessage(gid, { text: messageText, contextInfo })
      sent++
      await new Promise(r => setTimeout(r, 800))
    } catch {
      skipped++
    }
  }
  return { sent, skipped }
}

async function checkAndSend(sock) {
  if (!sock) return
  const db = getDatabase()
  const { enabled, time, msg } = getSettings(db)
  if (!enabled) return

  const now = new Date()
  const cur = getWibTime(now)
  if (cur !== time) return

  const key = `${getWibDateKey(now)}_${time}`
  if (lastNotifiedKey === key) return
  lastNotifiedKey = key

  try {
    await sendSahurToGroups(sock, `${msg}\n\n⏰ *${time} WIB*`)
  } catch (e) {
    console.error('[AutoSahur] gagal kirim:', e.message)
  }
}

function initSahurCron(sock) {
  if (interval) return interval
  interval = setInterval(() => { checkAndSend(sock).catch(() => {}) }, 30000)
  // run once soon after start
  setTimeout(() => { checkAndSend(sock).catch(() => {}) }, 5000)
  return interval
}

async function handler(m, { sock }) {
  const db = getDatabase()
  const args = m.args || []
  const sub = (args[0] || 'status').toLowerCase()
  const settings = getSettings(db)

  if (sub === 'status') {
    return m.reply(
      `🌙 *ᴀᴜᴛᴏ sᴀʜᴜʀ*\n\n` +
      `> Status: *${settings.enabled ? '✅ ON' : '❌ OFF'}*\n` +
      `> Jam: *${settings.time} WIB*\n` +
      `> Pesan: ${settings.msg.slice(0, 120)}${settings.msg.length > 120 ? '...' : ''}\n\n` +
      `*Command:*\n` +
      `> \`${m.prefix}autosahur on\`\n` +
      `> \`${m.prefix}autosahur off\`\n` +
      `> \`${m.prefix}autosahur time 03:30\`\n` +
      `> \`${m.prefix}autosahur msg <teks>\`\n` +
      `> \`${m.prefix}autosahur test\`\n\n` +
      `*Catatan:*\n` +
      `> Dikirim ke grup yang tidak menonaktifkan notif sahur.\n` +
      `> Untuk nonaktifkan per grup: set \`notifSahur=false\` di data grup (jika fitur tersedia).`
    )
  }

  if (sub === 'on') {
    db.setting('autoSahur', true)
    if (!db.setting('autoSahurTime')) db.setting('autoSahurTime', '03:30')
    m.react('✅')
    initSahurCron(sock)
    return m.reply(`✅ Auto sahur diaktifkan.\n> Jam: *${getSettings(db).time} WIB*`)
  }

  if (sub === 'off') {
    db.setting('autoSahur', false)
    m.react('❌')
    return m.reply('❌ Auto sahur dinonaktifkan.')
  }

  if (sub === 'time' || sub === 'jam') {
    const t = normalizeTime(args[1])
    if (!t) return m.reply(`❌ Format jam salah.\n\nContoh: \`${m.prefix}autosahur time 03:30\``)
    db.setting('autoSahurTime', t)
    m.react('✅')
    return m.reply(`✅ Jam auto sahur diset ke *${t} WIB*`)
  }

  if (sub === 'msg' || sub === 'message' || sub === 'pesan') {
    const text = args.slice(1).join(' ').trim()
    if (!text) return m.reply(`❌ Masukkan pesan.\n\nContoh:\n\`${m.prefix}autosahur msg 🌙 Waktunya sahur! Jangan lupa niat puasa.\``)
    db.setting('autoSahurMessage', text)
    m.react('✅')
    return m.reply(`✅ Pesan auto sahur diperbarui.`)
  }

  if (sub === 'test') {
    const { msg, time } = getSettings(db)
    await sendSahurToGroups(sock, `${msg}\n\n⏰ *${time} WIB* (TEST)`, { testChat: m.chat })
    m.react('✅')
    return
  }

  return m.reply(`❌ Subcommand tidak dikenal.\nGunakan: \`${m.prefix}autosahur status\``)
}

module.exports = { config: pluginConfig, handler, initSahurCron }
