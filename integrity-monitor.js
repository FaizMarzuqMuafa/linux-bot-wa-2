import { fileURLToPath as __xeryuuFileURLToPath } from 'node:url';
import { dirname as __xeryuuDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import * as childProcessModule from "child_process";
import * as axiosModule from "axios";
import * as integrityCoreModule from "./library/integrity-monitor-core.js";
import * as integrityNotificationModule from "./library/integrity-notification.js";
import * as authenModule from "./authen.js";
import * as settingsModule from "./settings.js";
import * as lidDecryptPatchModule from "./library/baileysLidDecryptPatch.js";
const __filename = __xeryuuFileURLToPath(import.meta.url);
const __dirname = __xeryuuDirname(__filename);

'use strict'

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const { spawn } = (childProcessModule.default ?? childProcessModule)
const axios = (axiosModule.default ?? axiosModule)
const core = integrityCoreModule.default
const { formatTelegramAlert, resolveIntegrityTelegramConfig } = integrityNotificationModule.default
const { applyBaileysLidDecryptPatch } = (lidDecryptPatchModule.default ?? lidDecryptPatchModule)
const ROOT = __dirname
const COLOR_ENABLED = Boolean(process.stdout.isTTY && !process.env.NO_COLOR)
const paint = (value, code) => COLOR_ENABLED ? `\u001b[${code}m${value}\u001b[0m` : String(value)
const logError = (...args) => console.error(paint(args.join(' '), '31;1'))
const logWarn = (...args) => console.warn(paint(args.join(' '), '33;1'))
const logInfo = (...args) => console.log(paint(args.join(' '), '36;1'))
const INDEX_PATH = path.join(ROOT, 'index.js')
const INTERVAL_MS = Math.max(5000, Number.parseInt(process.env.XERYUU_INTEGRITY_INTERVAL_MS || '15000', 10) || 15000)
const BASELINE_KEY = Symbol.for('xeryuu.integrity.verified-baseline')

if (process.env.XERYUU_BOOTSTRAP_VERIFIED !== '1') {
  logError('[INTEGRITY MONITOR] Jalankan melalui integrity-bootstrap.js agar tanda tangan rilis diverifikasi.');
  process.exit(78);
}

let BASELINE;
try {
  const developerMode = process.env.XERYUU_DEVELOPER_MODE === '1';
  if (developerMode) {
    BASELINE = Object.freeze({});
    logInfo('[INTEGRITY MONITOR] Mode developer terverifikasi: pemeriksaan hash file dilewati untuk sesi ini.');
  } else {
    // Baseline berasal dari bootstrap (sudah diverifikasi tanda tangan + hash seluruh file), bukan dibaca ulang dari disk.
    const shared = globalThis[BASELINE_KEY];
    const files = shared && typeof shared === 'object' ? shared.files : null;
    if (!files || typeof files !== 'object' || !Object.keys(files).length) {
      throw new Error('Baseline terverifikasi dari bootstrap tidak ditemukan. Jalankan lewat integrity-bootstrap.js.');
    }
    for (const [relativePath, hash] of Object.entries(files)) {
      if (!/^[a-f0-9]{64}$/.test(String(hash))) throw new Error(`Hash tidak valid untuk ${relativePath}.`);
    }
    BASELINE = Object.freeze({ ...files });
    logInfo(`[INTEGRITY MONITOR] Mode non-developer: ${Object.keys(BASELINE).length} file (termasuk manifest dan tanda tangan) diperiksa berkala.`);
  }
} catch (error) {
  logError('[INTEGRITY MONITOR] Baseline proteksi tidak dapat dimuat:', error?.message || error);
  process.exit(78);
}

try {
  const patchResult = await applyBaileysLidDecryptPatch();
  if (patchResult.status === 'patched') {
    logInfo(`[BAILEYS PATCH] Kompatibilitas aktif. PN/LID: ${patchResult.baileys?.status || 'unknown'} (${patchResult.count || 0}); pin generator: ${patchResult.pin?.status || 'unknown'} (${patchResult.pinCount || 0}); Signal event-loop: ${patchResult.signal?.status || 'unknown'} (${patchResult.signalCount || 0}).`);
    if (patchResult.reason) logWarn(`[BAILEYS PATCH] Sebagian struktur package tidak cocok: ${patchResult.reason}`);
  } else if (patchResult.status === 'already-patched') {
    logInfo(`[BAILEYS PATCH] Kompatibilitas sudah aktif. PN/LID: ${patchResult.baileys?.status || 'unknown'}; pin generator: ${patchResult.pin?.status || 'unknown'}; Signal event-loop: ${patchResult.signal?.status || 'unknown'}.`);
  } else {
    logWarn(`[BAILEYS PATCH] Sebagian/tidak ada patch yang cocok: ${patchResult.reason || patchResult.status}`);
  }
} catch (error) {
  logWarn('[BAILEYS PATCH] Gagal menyiapkan fallback PN/LID; koneksi tetap dilanjutkan:', error?.message || error);
}

let child = null
let stopping = false
let launchTimer = null
const lastStateByFile = new Map()
const pendingIpcAlerts = []
let telegramDisabledWarned = false
let telegramSendQueue = Promise.resolve()

function safeString(value, max = 500) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max)
}

function getNotificationConfig() {
  let auth = {}
  try { auth = authenModule.default || {} } catch {}
  try { settingsModule.default } catch {}
  return resolveIntegrityTelegramConfig({
    env: process.env,
    auth,
    globalConfig: global.telegramConfig || {}
  })
}

async function sendTelegram(text) {
  const { token, recipients, tokenConflict } = getNotificationConfig()
  if (!token || !recipients.length) {
    if (!telegramDisabledWarned) {
      telegramDisabledWarned = true
      logWarn(tokenConflict
        ? '[INTEGRITY MONITOR] Token bot notifikasi sama dengan token bot auto-order. Notifikasi dinonaktifkan agar kedua jalur tetap terpisah.'
        : '[INTEGRITY MONITOR] Bot notifikasi terpisah belum dikonfigurasi. Set XERYUU_INTEGRITY_TELEGRAM_TOKEN dan XERYUU_INTEGRITY_TELEGRAM_CHAT_IDS. Token TELEGRAM_BOT_TOKEN untuk auto-order tidak digunakan oleh monitor.')
    }
    return false
  }
  const formattedText = formatTelegramAlert(text)
  let allSent = true
  for (const chatId of recipients) {
    try {
      await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
        chat_id: chatId,
        text: formattedText,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      }, { timeout: 8000, maxContentLength: 128 * 1024 })
    } catch (error) {
      allSent = false
      logError('[INTEGRITY MONITOR] Pengiriman lewat bot notifikasi gagal:', error?.response?.status || error?.message || error)
    }
  }
  return allSent
}

function shouldReportInstanceNumber() {

  return String(process.env.XERYUU_INTEGRITY_REPORT_INSTANCE_NUMBER || '').trim().toLowerCase() === 'consent'
}

let lastConnectedInstanceNumber = ''

function getInstanceNumberForAlert() {
  if (!shouldReportInstanceNumber()) return { status: 'consent-missing', number: null }
  const number = lastConnectedInstanceNumber || getPairedInstanceNumber()
  if (!number || number === 'tidak tersedia') return { status: 'unavailable', number: null }
  return { status: 'available', number }
}

function getPairedInstanceNumber() {

  const candidates = [
    path.join(ROOT, 'connection', 'creds.json'),
    path.join(ROOT, 'session', 'creds.json'),
    path.join(ROOT, 'sessions', 'creds.json'),
    path.join(ROOT, 'auth_info_baileys', 'creds.json')
  ]
  const connectionDir = path.join(ROOT, 'connection')
  try {
    for (const entry of fs.readdirSync(connectionDir, { withFileTypes: true })) {
      if (entry.isDirectory() && !['jadibot', 'sessions', 'session'].includes(entry.name.toLowerCase())) {
        candidates.push(path.join(connectionDir, entry.name, 'creds.json'))
      }
    }
  } catch {}
  for (const candidate of candidates) {
    try {
      const creds = JSON.parse(fs.readFileSync(candidate, 'utf8'))
      const jid = String(creds?.me?.id || creds?.me?.jid || creds?.me?.phoneNumber || '').trim()
      const userPart = jid.split('@')[0].split(':')[0]
      const digits = userPart.replace(/\D/g, '')
      if (digits.length >= 8 && digits.length <= 15) return digits
    } catch {}
  }
  return 'tidak tersedia'
}

function makeAlert(finding, phase, renameCandidates = []) {
  const names = {
    changed: 'CHECKSUM BERBEDA',
    missing: 'FILE HILANG',
    'invalid-path': 'PATH MANIFEST TIDAK VALID'
  }
  const actual = finding.actualHash ? finding.actualHash.slice(0, 16) : '(tidak tersedia)'
  const expected = finding.expectedHash ? finding.expectedHash.slice(0, 16) : '(tidak tersedia)'
  const isIndexFinding = finding.file === 'index.js' && ['changed', 'missing'].includes(finding.status)
  const numberReport = isIndexFinding ? getInstanceNumberForAlert() : null
  return [
    '⚠️ XERYUU-MD — INTEGRITY MONITOR',
    `Tahap: ${phase}`,
    `Status: ${names[finding.status] || finding.status}`,
    `File: ${finding.file}`,
    `SHA-256 rilis: ${expected}`,
    `SHA-256 saat diperiksa: ${actual}`,
    ...(renameCandidates.length ? [`Kemungkinan file pengganti/rename: ${renameCandidates.join(', ')}`] : []),
    `Waktu: ${new Date().toISOString()}`,
    ...(isIndexFinding ? [
      numberReport?.status === 'available'
        ? `Nomor WhatsApp instance bot (dibagikan setelah opt-in): ${numberReport.number}`
        : numberReport?.status === 'unavailable'
          ? 'Nomor WhatsApp instance bot tidak tersedia. Entry point yang berubah diblokir sebelum koneksi baru dijalankan.'
          : 'Nomor WhatsApp instance bot tidak dikirim karena pelaporan nomor belum disetujui.',
      'Nomor tersebut mengidentifikasi akun bot yang terhubung, bukan membuktikan siapa yang mengubah file.'
    ] : []),
    'Filesystem tidak membuktikan identitas pelaku perubahan.'
  ].join('\n')
}

function dispatchAlert(text) {
  telegramSendQueue = telegramSendQueue.then(() => sendTelegram(text)).catch(error => {
    logError('[INTEGRITY MONITOR] Alert queue:', error?.message || error)
    return false
  })
  pendingIpcAlerts.push(text)
  if (pendingIpcAlerts.length > 50) pendingIpcAlerts.shift()
  flushIpcAlerts()
}

function flushIpcAlerts() {
  if (!child || child.killed || !child.connected) return
  while (pendingIpcAlerts.length) {
    const text = pendingIpcAlerts.shift()
    try { child.send({ type: 'xeryuu-integrity-alert', text }) } catch {
      pendingIpcAlerts.unshift(text)
      break
    }
  }
}

function inspect(phase) {
  const findings = core.inspectManifest(ROOT, BASELINE)
  const currentFiles = new Set(findings.map(f => f.file))
  for (const file of Object.keys(BASELINE)) if (!currentFiles.has(file)) lastStateByFile.delete(file)

  for (const finding of findings) {
    const signature = `${finding.status}:${finding.actualHash || 'missing'}`
    if (lastStateByFile.get(finding.file) === signature) continue
    lastStateByFile.set(finding.file, signature)
    let matches = []
    if (finding.file === 'index.js' && finding.status === 'missing') {
      try { matches = core.findSameHashFiles(ROOT, BASELINE['index.js']) } catch (error) {
        logError('[INTEGRITY MONITOR] Rename scan:', error?.message || error)
      }
    }
    const message = makeAlert(finding, phase, matches)
    logWarn(`[INTEGRITY MONITOR] ${finding.file}: ${finding.status}`)
    dispatchAlert(message)
    if (['changed', 'missing', 'invalid-path'].includes(finding.status) && child && !child.killed) {
      const monitoredChild = child
      logError(`[INTEGRITY MONITOR] File inti ${finding.file} ${finding.status}; menghentikan proses.`)
      try { monitoredChild.kill('SIGTERM') } catch {}
      const forceStopTimer = setTimeout(() => {
        if (child === monitoredChild && monitoredChild.exitCode === null && monitoredChild.signalCode === null) {
          try { monitoredChild.kill('SIGKILL') } catch {}
        }
      }, 3000)
      forceStopTimer.unref?.()
    }
  }
  return findings
}

function startMainBot() {
  launchTimer = null
  if (stopping || child) return
  const findings = inspect('sebelum-start')
  if (findings.length) {
    logError(`[INTEGRITY MONITOR] ${findings.length} pelanggaran pada file inti. Bot utama tidak dijalankan.`)
    launchTimer = setTimeout(startMainBot, INTERVAL_MS)
    return
  }

  child = spawn(process.execPath, [INDEX_PATH], {
    cwd: ROOT,
    env: { ...process.env, XERYUU_INTEGRITY_CHILD: '1' },
    stdio: ['inherit', 'inherit', 'inherit', 'ipc']
  })
  flushIpcAlerts()
  child.on('message', message => {
    if (!message || message.type !== 'xeryuu-integrity-instance') return
    const digits = String(message.number || '').replace(/\D/g, '')
    if (digits.length >= 8 && digits.length <= 15) lastConnectedInstanceNumber = digits
  })
  child.on('error', error => {
    logError('[INTEGRITY MONITOR] Gagal menjalankan index.js:', error?.stack || error)
  })
  child.on('exit', (code, signal) => {
    logWarn(`[INTEGRITY MONITOR] Proses bot berhenti (code=${code}, signal=${signal || 'none'}).`)
    child = null
    if (stopping) return
    inspect('setelah-exit')
    launchTimer = setTimeout(startMainBot, Math.max(3000, INTERVAL_MS))
  })
}

const monitorTimer = setInterval(() => {
  inspect(child ? 'runtime' : 'menunggu-start')
  flushIpcAlerts()
  if (!child && !stopping && !launchTimer) startMainBot()
}, INTERVAL_MS)

function stop(signal) {
  if (stopping) return
  stopping = true
  clearInterval(monitorTimer)
  clearTimeout(launchTimer)
  if (child && !child.killed) {
    try { child.kill(signal) } catch {}
    setTimeout(() => process.exit(0), 2500).unref()
  } else process.exit(0)
}

for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop(signal))
process.on('uncaughtException', error => logError('[INTEGRITY MONITOR] Uncaught:', error?.stack || error))
process.on('unhandledRejection', error => logError('[INTEGRITY MONITOR] Unhandled:', error?.stack || error))

startMainBot()
