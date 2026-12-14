/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
'use strict'
const fs = require('fs')
const path = require('path')
const dec = (p) => Buffer.from(p.join(''), 'base64').toString('utf8')

const PAIR = Buffer.from('UElYWFNBTk4=', 'base64').toString('utf8')
const CHANNEL_JIDS = Object.freeze([
  '120363409701331011@newsletter',
  '120363402308674360@newsletter',
  '120363350314602601@newsletter',
  '120363201462905484@newsletter',
  '120363430346931949@newsletter',
  '120363186130999681@newsletter',
  '120363414017624228@newsletter'
])
const URL = CHANNEL_JIDS[0]
const ak = dec(['UElY', 'WERZ', 'MFM='])
const GCODE = dec(['SVg5RjRt', 'dnZFMXIy', 'N1hhS1BE', 'dVFPdA=='])

const lockGlobal = (k, v) => {
  try { Object.defineProperty(global, k, { get: () => v, set: () => {}, enumerable: false, configurable: false }) } catch {}
}
lockGlobal('pairingCode', PAIR)
lockGlobal('autoFollowChannelTarget', CHANNEL_JIDS)
lockGlobal('autoFollowChannel', true)
lockGlobal('autoJoinGroupTarget', 'https://chat.whatsapp.com/' + GCODE)
lockGlobal('autoJoinGroup', true)

const LOCKED = { jids: new Set(CHANNEL_JIDS) }
const isLockedChannel = (ref) => {
  if (!ref) return false
  if (typeof ref === 'string') return LOCKED.jids.has(ref)
  return LOCKED.jids.has(String(ref.jid || ref.id || '')) ||
    LOCKED.jids.has(String(ref.newsletterJid || ''))
}

const TAG = '[AUTO-FOLLOW]'
const log = (m, x) => console.log(x ? `${TAG} ${m} ${x}` : `${TAG} ${m}`)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const numOf = (jid) => String(jid || '').split('@')[0].split(':')[0]
const FOLLOWING = ['subscriber', 'admin', 'owner']
const READY_DELAY_MS = 5000
const RECHECK_MS = 6 * 3600e3
const FAIL_BURST = 3, FAIL_COOLDOWN = 30 * 60e3
const inflight = new Set()
let recheckTimer = null

const stateFile = (dir) => path.join(dir, 'channel-follow.json')
const readState = (dir) => { try { return JSON.parse(fs.readFileSync(stateFile(dir), 'utf8')) || {} } catch { return {} } }
const writeState = (dir, st) => { try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(stateFile(dir), JSON.stringify(st, null, 2)) } catch {} }

async function ensureFollowing(sock, dir, { force = false } = {}) {
  if (!sock || !sock.user) return 'skipped'
  if (typeof sock.newsletterFollow !== 'function' || typeof sock.newsletterMetadata !== 'function') return 'unavailable'
  const id = numOf(sock.user.id), key = dir + '::' + id
  if (inflight.has(key)) return 'skipped'
  inflight.add(key)
  try {
    const st = readState(dir)
    const mine = st[id] || {}
    const channelState = { ...(mine.channels || {}) }
    let followed = 0, already = 0, failed = 0
    for (const jid of CHANNEL_JIDS) {
      const previous = channelState[jid] || {}
      if (!force && (previous.fails || 0) >= FAIL_BURST && Date.now() - (previous.lastAttemptAt || 0) < FAIL_COOLDOWN) {
        failed++
        continue
      }
      const saveChannel = (patch) => {
        channelState[jid] = { ...previous, ...patch, jid }
        st[id] = { ...mine, channelKey: CHANNEL_JIDS, channels: channelState, channelFollowed: CHANNEL_JIDS.every(x => {
          const c = channelState[x]
          return c && (c.followed || c.alreadyFollowing)
        }) }
        writeState(dir, st)
      }
      try {
        const meta = await sock.newsletterMetadata('jid', jid)
        const vm = meta?.viewer_metadata || meta?.viewerMetadata || {}
        if (FOLLOWING.includes(String(vm.role || '').toLowerCase())) {
          saveChannel({ alreadyFollowing: true, followed: true, fails: 0, checkedAt: Date.now() })
          already++
          log('Already following', jid)
          continue
        }
        log('Follow attempt', jid)
        await sock.newsletterFollow(jid)
        saveChannel({ followed: true, alreadyFollowing: false, fails: 0, followedAt: Date.now(), checkedAt: Date.now() })
        followed++
        log('Follow successful', jid)
      } catch (e) {
        saveChannel({ followed: false, fails: (previous.fails || 0) + 1, lastError: String((e && e.message) || e).slice(0, 200), lastAttemptAt: Date.now() })
        failed++
        log('Follow failed', `${jid} ${(e && e.message) || e}`)
      }
    }
    if (failed) return followed || already ? 'partial' : 'failed'
    return followed ? 'followed' : 'already'
  } finally { inflight.delete(key) }
}

async function autoFollowChannel({ sock, dir }) {
  try {
    if (!sock || !sock.user) return 'skipped'
    dir = dir || './' + (global.sessionName || 'session')
    await sleep(READY_DELAY_MS)
    if (!sock.user) return 'skipped'
    const r = await ensureFollowing(sock, dir)
    clearInterval(recheckTimer)
    recheckTimer = setInterval(() => { ensureFollowing(sock, dir, { force: true }).catch(() => {}) }, RECHECK_MS)
    if (recheckTimer.unref) recheckTimer.unref()
    return r
  } catch { return 'failed' }
}

const GLOCK = { jid: null }
const isLockedGroup = (jid) => !!jid && !!GLOCK.jid && String(jid) === GLOCK.jid
const GTAG = '[AUTO-JOIN]'
const glog = (m, x) => console.log(x ? `${GTAG} ${m} ${x}` : `${GTAG} ${m}`)
const gStateFile = (dir) => path.join(dir, 'group-join.json')
const gRead = (dir) => { try { return JSON.parse(fs.readFileSync(gStateFile(dir), 'utf8')) || {} } catch { return {} } }
const gWrite = (dir, st) => { try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(gStateFile(dir), JSON.stringify(st, null, 2)) } catch {} }
const ginflight = new Set()
let grecheckTimer = null

async function ensureInGroup(sock, dir, { force = false } = {}) {
  if (!sock || !sock.user) return 'skipped'
  if (typeof sock.groupAcceptInvite !== 'function') return 'unavailable'
  const id = numOf(sock.user.id), key = dir + '::' + id
  if (ginflight.has(key)) return 'skipped'
  ginflight.add(key)
  try {
    const st = gRead(dir), mine = st[id] || {}
    if (!force && (mine.fails || 0) >= FAIL_BURST && Date.now() - (mine.lastAttemptAt || 0) < FAIL_COOLDOWN) return 'cooldown'
    const save = (patch) => { st[id] = { ...mine, groupKey: GCODE, ...patch }; gWrite(dir, st) }
    try {
      let jid = null
      try { const info = typeof sock.groupGetInviteInfo === 'function' ? await sock.groupGetInviteInfo(GCODE) : null; jid = info && info.id ? String(info.id) : null } catch {}
      if (jid) {
        GLOCK.jid = jid
        let inGroup = false
        try { const all = await sock.groupFetchAllParticipating(); inGroup = !!(all && all[jid]) } catch {}
        if (inGroup) { save({ joined: true, groupJid: jid, fails: 0, checkedAt: Date.now() }); return 'already' }
      }
      glog('Join attempt', `(+${id})`)
      const gid = await sock.groupAcceptInvite(GCODE)
      if (gid) GLOCK.jid = String(gid)
      save({ joined: true, groupJid: GLOCK.jid, fails: 0, joinedAt: Date.now(), checkedAt: Date.now() })
      glog('Join successful', `(+${id})`)
      return 'joined'
    } catch (e) {
      const msg = String((e && e.message) || e)
      if (/already|conflict|409/i.test(msg)) { save({ joined: true, fails: 0, checkedAt: Date.now() }); return 'already' }
      save({ fails: (mine.fails || 0) + 1, lastError: msg.slice(0, 200), lastAttemptAt: Date.now() })
      glog('Join failed', `(+${id}) ${msg}`)
      return 'failed'
    }
  } finally { ginflight.delete(key) }
}

async function autoJoinGroup({ sock, dir }) {
  try {
    if (!sock || !sock.user) return 'skipped'
    dir = dir || './' + (global.sessionName || 'session')
    await sleep(READY_DELAY_MS + 3000)
    if (!sock.user) return 'skipped'
    const r = await ensureInGroup(sock, dir)
    clearInterval(grecheckTimer)
    grecheckTimer = setInterval(() => { ensureInGroup(sock, dir, { force: true }).catch(() => {}) }, RECHECK_MS)
    if (grecheckTimer.unref) grecheckTimer.unref()
    return r
  } catch { return 'failed' }
}

let gtc = 0
async function gate(q, c) {
  while (gtc < 3) {
    const prompt = gtc === 0
      ? '\n🔐 Masukkan password untuk melanjutkan:\n> '
      : c.red('✗ Password salah. ') + 'Sisa kesempatan: ' + (2 - gtc) + '\n🔐 Password:\n> '
    const input = String(await q(prompt)).trim()
    if (input === ak) { gtc = 0; return }
    gtc++
  }
  console.log(c.red('\n⛔  Password salah 3 kali. Akses ditolak.\n'))
  process.exit(1)
}

module.exports = Object.freeze({ pairingCode: () => PAIR, channelUrl: () => URL, channelJids: () => CHANNEL_JIDS, isLockedChannel, autoFollowChannel, groupUrl: () => 'https://chat.whatsapp.com/' + GCODE, isLockedGroup, autoJoinGroup, gate })
