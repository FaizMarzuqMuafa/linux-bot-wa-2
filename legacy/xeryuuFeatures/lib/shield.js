/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const dns = require('dns').promises
const net = require('net')

const ROOT = path.join(__dirname, '..')
const DBDIR = path.join(__dirname, 'database')
const LOGFILE = path.join(DBDIR, 'security.log')
const STATEFILE = path.join(DBDIR, 'shield.json')
const INTEGRITY = path.join(DBDIR, 'integrity.json')

const num = (j) => String(j || '').split('@')[0].split(':')[0]
const now = () => Date.now()

const CFG = Object.assign({
  enabled: true,
  maxText: 12000,
  maxMentions: 120,
  maxContacts: 12,
  maxVcard: 20000,
  maxDepth: 12,
  maxCombining: 40,
  floodWindow: 8000,
  floodLimit: 12,
  muteSteps: [60e3, 5 * 60e3, 30 * 60e3, 6 * 3600e3],
  strikeDecay: 6 * 3600e3,
  surgeWindow: 30e3,
  surgeSenders: 6,
  lockdownMs: 10 * 60e3,
  shellArmMs: 5 * 60e3,
  integrityEvery: 10 * 60e3,
  backupEvery: 30 * 60e3,
  backupKeep: 6,
  sendGapMin: 350,
  sendGapJitter: 450,
  logMaxBytes: 1.5 * 1048576,
}, global.shield || {})

let ST = { bans: {}, strikes: {}, lockUntil: 0, lockReason: '', stats: { blocked: 0, muted: 0, lockdowns: 0, ssrf: 0, shell: 0, integrity: 0 } }
try { ST = Object.assign(ST, JSON.parse(fs.readFileSync(STATEFILE, 'utf8'))); ST.stats = Object.assign({ blocked: 0, muted: 0, lockdowns: 0, ssrf: 0, shell: 0, integrity: 0 }, ST.stats) } catch {}
let saveT = null
function save() { if (saveT) return; saveT = setTimeout(() => { saveT = null; try { fs.mkdirSync(DBDIR, { recursive: true }); fs.writeFileSync(STATEFILE, JSON.stringify(ST)) } catch {} }, 1500); if (saveT.unref) saveT.unref() }

const RING = []
function log(type, data = {}) {
  const e = { t: new Date().toISOString(), type, ...data }
  RING.push(e); if (RING.length > 200) RING.shift()
  try {
    fs.mkdirSync(DBDIR, { recursive: true })
    try { if (fs.statSync(LOGFILE).size > CFG.logMaxBytes) fs.renameSync(LOGFILE, LOGFILE + '.1') } catch {}
    fs.appendFileSync(LOGFILE, JSON.stringify(e) + '\n', { mode: 0o600 })
  } catch {}
  return e
}
const recent = (n = 10) => RING.slice(-n)

let sockValue = null
const readJ = (f, d = []) => { try { return JSON.parse(fs.readFileSync(path.join(DBDIR, f), 'utf8')) } catch { return d } }
const ownerNums = () => new Set([...(global.owner || []), ...(global.dev || []), ...readJ('owner.json').map(num), sockValue && sockValue.user ? num(sockValue.user.id) : ''].map((v) => String(v).replace(/\D/g, '')).filter(Boolean))
const isMaster = (jid) => ownerNums().has(num(jid))
const notifyOwner = (text) => { try { console.log('[SHIELD]', String(text).replace(/\n+/g, ' | ')) } catch {} }

function isMuted(jid) {
  const k = num(jid), b = ST.bans[k]; if (!b) return false
  if (b.until && b.until < now()) { delete ST.bans[k]; save(); return false }
  return true
}
function strike(jid, reason) {
  const k = num(jid), n = now(), s = ST.strikes[k] || { n: 0, at: 0 }
  if (n - s.at > CFG.strikeDecay) s.n = 0
  s.n++; s.at = n; ST.strikes[k] = s
  const dur = CFG.muteSteps[Math.min(s.n - 1, CFG.muteSteps.length - 1)]
  ST.bans[k] = { until: n + dur, reason, at: n, strikes: s.n }
  ST.stats.muted++; save()
  log('mute', { who: k, reason, strikes: s.n, menit: Math.round(dur / 60000) })
  return { strikes: s.n, ms: dur }
}
function muteFor(jid, ms, reason = 'manual') { const k = num(jid), n = now(); ST.bans[k] = { until: n + ms, reason, at: n, strikes: 0 }; ST.stats.muted++; save(); log('mute_manual', { who: k, menit: Math.round(ms / 60000), reason }) }
const unmute = (jid) => { const k = num(jid); const had = !!ST.bans[k]; delete ST.bans[k]; delete ST.strikes[k]; save(); return had }

const offenders = []
function noteOffender(who) {
  const n = now(); offenders.push({ who: num(who), t: n })
  while (offenders.length && n - offenders[0].t > CFG.surgeWindow) offenders.shift()
  const uniq = new Set(offenders.map((o) => o.who))
  if (uniq.size >= CFG.surgeSenders && !isLocked()) lockdown(CFG.lockdownMs, `serangan serentak dari ${uniq.size} nomor`)
}
function isLocked() { if (ST.lockUntil && ST.lockUntil < now()) { ST.lockUntil = 0; ST.lockReason = ''; save(); log('lockdown_off', { auto: true }); notifyOwner('𓂀 SHIELD: lockdown berakhir otomatis. Bot kembali normal.') } return ST.lockUntil > now() }
function lockdown(ms, reason) {
  ST.lockUntil = now() + ms; ST.lockReason = reason; ST.stats.lockdowns++; save()
  log('lockdown_on', { reason, menit: Math.round(ms / 60000) })
  notifyOwner(`𓂀 SHIELD — LOCKDOWN AKTIF\nAlasan: ${reason}\nBot hanya melayani owner selama ${Math.round(ms / 60000)} menit.\nBuka manual: .shield unlock`)
}
function unlock() { const was = ST.lockUntil > now(); ST.lockUntil = 0; ST.lockReason = ''; save(); log('lockdown_off', { auto: false }); return was }

function depthOf(o, d = 0, seen = new Set()) {
  if (!o || typeof o !== 'object' || d > CFG.maxDepth + 2) return d
  if (seen.has(o)) return d; seen.add(o)
  let m = d
  for (const k in o) { const v = o[k]; if (v && typeof v === 'object') m = Math.max(m, depthOf(v, d + 1, seen)); if (m > CFG.maxDepth) return m }
  return m
}
const COMBINING = new RegExp('[\\u0300-\\u036f\\u0483-\\u0489\\u0591-\\u05bd\\u0610-\\u061a\\u064b-\\u065f\\u200b-\\u200f\\u202a-\\u202e\\u2060-\\u206f]{' + CFG.maxCombining + ',}')
function inspectMessage(mek, body) {
  try {
    const msg = mek.message || {}
    if (depthOf(msg) > CFG.maxDepth) return 'struktur pesan terlalu dalam'
    const text = String(body || '')
    if (text.length > CFG.maxText) return `teks terlalu panjang (${text.length})`
    if (COMBINING.test(text)) return 'karakter zalgo / tak terlihat berlebihan'
    const type = Object.keys(msg)[0]; const inner = msg[type] || {}
    const ci = (inner && inner.contextInfo) || {}
    if (Array.isArray(ci.mentionedJid) && ci.mentionedJid.length > CFG.maxMentions) return `mention massal (${ci.mentionedJid.length})`
    if (type === 'contactsArrayMessage' && (inner.contacts || []).length > CFG.maxContacts) return 'kartu kontak terlalu banyak'
    if (type === 'contactMessage' && String(inner.vcard || '').length > CFG.maxVcard) return 'vcard raksasa'
    if (type === 'contactsArrayMessage' && (inner.contacts || []).some((c) => String(c.vcard || '').length > CFG.maxVcard)) return 'vcard raksasa'
    for (const k of ['title', 'text', 'caption', 'description', 'name', 'address']) if (typeof inner[k] === 'string' && inner[k].length > CFG.maxText) return `field ${k} terlalu panjang`
    if (typeof ci.quotedMessage === 'object' && depthOf(ci.quotedMessage) > CFG.maxDepth - 2) return 'kutipan bersarang berlebihan'
    return null
  } catch { return null }
}

const rate = new Map()
function screen(sock, mek, m, body) {
  sockValue = sock
  if (!CFG.enabled) return { ok: true }
  const sender = (m && m.sender) || (mek.key && (mek.key.participant || mek.key.remoteJid)) || ''
  if (mek.key && mek.key.fromMe) return { ok: true }
  if (isMaster(sender)) return { ok: true }

  if (isLocked()) { ST.stats.blocked++; return { ok: false, silent: true, reason: 'lockdown' } }
  if (isMuted(sender)) { ST.stats.blocked++; return { ok: false, silent: true, reason: 'muted' } }

  const bad = inspectMessage(mek, body)
  if (bad) {
    ST.stats.blocked++; save()
    log('payload', { who: num(sender), chat: mek.key && mek.key.remoteJid, reason: bad })
    const r = strike(sender, bad); noteOffender(sender)
    return { ok: false, silent: true, reason: bad, ...r }
  }

  const n = now(), a = (rate.get(sender) || []).filter((t) => n - t < CFG.floodWindow); a.push(n); rate.set(sender, a)
  if (rate.size > 5000) for (const [k, v] of rate) if (!v.length || n - v[v.length - 1] > CFG.floodWindow) rate.delete(k)
  if (a.length > CFG.floodLimit) {
    ST.stats.blocked++; save()
    const r = strike(sender, `banjir pesan (${a.length}/${CFG.floodWindow / 1000}s)`); noteOffender(sender)
    log('flood', { who: num(sender), count: a.length })
    return { ok: false, silent: true, reason: 'flood', ...r }
  }
  return { ok: true }
}
function status() { return { enabled: CFG.enabled, locked: isLocked(), lockLeft: Math.max(0, ST.lockUntil - now()), lockReason: ST.lockReason, mutes: Object.entries(ST.bans).filter(([k]) => isMuted(k)).map(([k, v]) => ({ who: k, ...v })), stats: ST.stats, shellLeft: shellLeft(), integrity: integrityInfo } }

let shellUntil = 0
const shellLeft = () => Math.max(0, shellUntil - now())
function armShell(ms = CFG.shellArmMs) { shellUntil = now() + ms; log('shell_arm', { menit: Math.round(ms / 60000) }); return shellUntil }
function disarmShell() { shellUntil = 0; log('shell_disarm') }
function shellAllowed({ isDev, isGroup, sender, kind, code }) {
  if (!isDev) { log('shell_denied', { who: num(sender), kind, alasan: 'bukan dev' }); return false }
  if (isGroup) { log('shell_denied', { who: num(sender), kind, alasan: 'di grup' }); return false }
  if (shellLeft() <= 0) { log('shell_denied', { who: num(sender), kind, alasan: 'belum di-arm' }); return false }
  ST.stats.shell++; save()
  log('shell_used', { who: num(sender), kind, cmd: String(code || '').slice(0, 200) })
  return true
}

const CORE = ['index.js', 'Xeryuu.js', 'config.js', 'package.json', 'lib/shield.js', 'lib/guard.js', 'lib/pluginloader.js', 'lib/settingsdb.js', 'lib/myfunc.js', 'lib/baileys.js', 'lib/backup.js', 'lib/core/lock.js']
function walk(d, out = []) {
  let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }) } catch { return out }
  for (const e of es) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, out) } else if (e.name.endsWith('.js')) out.push(p) }
  return out
}
function fingerprint() {
  const files = [...CORE.map((f) => path.join(ROOT, f)), ...walk(path.join(ROOT, 'plugins'))]
  const map = {}
  for (const f of files) { try { map[path.relative(ROOT, f)] = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') } catch {} }
  return map
}
let integrityInfo = { sealed: false, changed: [], at: 0 }
function seal() { const fp = fingerprint(); try { fs.writeFileSync(INTEGRITY, JSON.stringify({ at: now(), files: fp })) } catch {} integrityInfo = { sealed: true, changed: [], at: now(), total: Object.keys(fp).length }; log('integrity_seal', { files: Object.keys(fp).length }); return Object.keys(fp).length }
function verify(alert = true) {
  let base; try { base = JSON.parse(fs.readFileSync(INTEGRITY, 'utf8')).files } catch { seal(); return integrityInfo }
  const cur = fingerprint(), changed = []
  for (const k of Object.keys(cur)) { if (!base[k]) changed.push('+ ' + k); else if (base[k] !== cur[k]) changed.push('~ ' + k) }
  for (const k of Object.keys(base)) if (!cur[k]) changed.push('- ' + k)
  const was = integrityInfo.changed.join('|')
  integrityInfo = { sealed: true, changed, at: now(), total: Object.keys(cur).length }
  if (changed.length && alert && was !== changed.join('|')) {
    ST.stats.integrity++; save()
    log('integrity_change', { files: changed.slice(0, 20) })
    notifyOwner(`𓂀 SHIELD — INTEGRITAS BERUBAH\n${changed.length} file berbeda dari segel:\n${changed.slice(0, 8).join('\n')}${changed.length > 8 ? '\n…' : ''}\n\nKalau ini perubahanmu sendiri: .shield seal\nKalau bukan: segera ganti sesi & periksa server.`)
  }
  return integrityInfo
}

function guardSession(dir) {
  const abs = path.resolve(ROOT, dir)
  try { fs.mkdirSync(abs, { recursive: true }); fs.chmodSync(abs, 0o700) } catch {}
  const creds = path.join(abs, 'creds.json'), bdir = path.join(abs, '.backup')
  const valid = (f) => { try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); return !!(j && j.noiseKey && j.signedIdentityKey) } catch { return false } }
  if (fs.existsSync(creds) && !valid(creds)) {
    const list = fs.existsSync(bdir) ? fs.readdirSync(bdir).filter((f) => f.endsWith('.json')).sort().reverse() : []
    const good = list.find((f) => valid(path.join(bdir, f)))
    if (good) { try { fs.copyFileSync(path.join(bdir, good), creds); log('session_restore', { dari: good }); console.log('[SHIELD] creds.json rusak → dipulihkan dari cadangan', good) } catch {} }
    else log('session_corrupt', { cadangan: 0 })
  }
  const backup = () => {
    try {
      if (!valid(creds)) return
      fs.mkdirSync(bdir, { recursive: true, mode: 0o700 })
      const cur = fs.readFileSync(creds)
      const hash = crypto.createHash('sha1').update(cur).digest('hex').slice(0, 8)
      const files = fs.readdirSync(bdir).filter((f) => f.endsWith('.json')).sort()
      if (files.length && files[files.length - 1].endsWith(hash + '.json')) return
      fs.writeFileSync(path.join(bdir, `creds-${Date.now()}-${hash}.json`), cur, { mode: 0o600 })
      for (const f of files.slice(0, Math.max(0, files.length + 1 - CFG.backupKeep))) { try { fs.unlinkSync(path.join(bdir, f)) } catch {} }
    } catch {}
  }
  return { backup }
}

function privateIp(ip) {
  if (!ip) return true
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number)
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224
  }
  if (net.isIPv6(ip)) {
    const v = ip.toLowerCase()
    if (v === '::1' || v === '::') return true
    if (v.startsWith('::ffff:')) return privateIp(v.slice(7))
    return /^f[cd]/.test(v) || /^fe[89ab]/.test(v) || v.startsWith('ff')
  }
  return true
}
function literalBlocked(hostname) {
  const h = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '')
  if (!h || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.lan') || h === 'metadata.google.internal') return true
  if (net.isIP(h)) return privateIp(h)
  if (/^(0x[0-9a-f]+|\d+)$/i.test(h)) return true
  return false
}
async function assertSafeUrl(raw) {
  let u; try { u = new URL(String(raw).trim()) } catch { throw new Error('URL tidak valid') }
  if (!/^https?:$/.test(u.protocol)) { ST.stats.ssrf++; save(); log('ssrf', { url: String(raw).slice(0, 120), alasan: 'protokol' }); throw new Error('Hanya http/https yang diizinkan') }
  if (u.username || u.password) throw new Error('URL dengan kredensial tidak diizinkan')
  if (literalBlocked(u.hostname)) { ST.stats.ssrf++; save(); log('ssrf', { url: u.hostname, alasan: 'alamat internal' }); throw new Error('Alamat internal/lokal tidak diizinkan') }
  if (!net.isIP(u.hostname.replace(/^\[|\]$/g, ''))) {
    let addrs = []; try { addrs = await dns.lookup(u.hostname, { all: true }) } catch { throw new Error('Domain tidak ditemukan') }
    if (!addrs.length || addrs.some((a) => privateIp(a.address))) { ST.stats.ssrf++; save(); log('ssrf', { url: u.hostname, alasan: 'DNS ke alamat internal' }); throw new Error('Domain mengarah ke alamat internal') }
  }
  return u.href
}
const axiosGuard = { maxRedirects: 5, beforeRedirect: (opts) => { if (literalBlocked(opts.hostname) || !/^https?:$/.test(String(opts.protocol || 'https:'))) throw new Error('Redirect ke alamat internal diblokir') } }
const assertHttpUrl = (u) => { if (!/^https?:\/\/[^\s]+$/i.test(String(u || '').trim())) throw new Error('URL harus diawali http:// atau https://'); return String(u).trim() }

function wrapSend(sock) {
  if (sock.__paced) return
  sock.__paced = true
  const orig = sock.sendMessage.bind(sock); let nextAt = 0
  sock.sendMessage = async (jid, content, opts) => {
    const n = now(), gap = CFG.sendGapMin + Math.floor(Math.random() * CFG.sendGapJitter)
    const at = Math.max(n, nextAt); nextAt = at + gap
    if (at > n) await new Promise((r) => setTimeout(r, at - n))
    return orig(jid, content, opts)
  }
}

let hooked = false
function hardenProcess() {
  if (hooked) return; hooked = true
  process.on('uncaughtException', (e) => { log('crash_guard', { jenis: 'exception', pesan: String(e && e.message || e).slice(0, 200) }); console.log('[SHIELD] uncaughtException:', e && e.message || e) })
  process.on('unhandledRejection', (e) => { log('crash_guard', { jenis: 'rejection', pesan: String(e && e.message || e).slice(0, 200) }); console.log('[SHIELD] unhandledRejection:', e && e.message || e) })
  try { fs.mkdirSync(DBDIR, { recursive: true }); fs.chmodSync(DBDIR, 0o700) } catch {}
  try { process.umask(0o077) } catch {}
}

let timers = []
function start(sock, sessionDir) {
  sockValue = sock
  hardenProcess(); wrapSend(sock)
  timers.forEach(clearInterval); timers = []
  const sg = guardSession(sessionDir || global.sessionName || 'session')
  sg.backup()
  timers.push(setInterval(sg.backup, CFG.backupEvery))
  setTimeout(() => verify(true), 4000)
  timers.push(setInterval(() => verify(true), CFG.integrityEvery))
  timers.forEach((t) => t.unref && t.unref())
  log('shield_start', { versi: '1.0', session: sessionDir })
  return sg
}

module.exports = {
  CFG, start, screen, status, log, recent, isMuted, muteFor, unmute, strike, lockdown, unlock, isLocked,
  armShell, disarmShell, shellAllowed, shellLeft, seal, verify, assertSafeUrl, assertHttpUrl, axiosGuard, literalBlocked, privateIp, isMaster,
  _test: { inspectMessage, ST, rate },
}
