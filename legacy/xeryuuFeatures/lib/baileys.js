/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */

'use strict'

let lib, libName

const CANDIDATES = ['@whiskeysockets/baileys']
let lastErr
for (const name of CANDIDATES) {
  try { lib = require(name); libName = name; break } catch (err) { lastErr = err }
}
if (!lib) {
  console.error('\n[XERYUU] Gagal memuat library Baileys (' + CANDIDATES.join(', ') + ').')
  console.error('Pastikan Node.js 22.12–24 (library ESM butuh 22.12+ untuk require()) dan koneksi internet ke registry npm tersedia, lalu jalankan: npm install')
  console.error('Detail:', lastErr && lastErr.message ? lastErr.message : lastErr)
  throw lastErr
}

function readKiuurMetadata() {
  try {
    const path = require('node:path')
    const fs = require('node:fs')
    let current = path.dirname(require.resolve(libName))
    for (let depth = 0; depth < 10; depth += 1) {
      const metadataFile = path.join(current, 'package.json')
      if (fs.existsSync(metadataFile)) {
        const metadata = JSON.parse(fs.readFileSync(metadataFile, 'utf8'))
        if (metadata.name && metadata.name !== '@yumenative/baileys') return metadata
      }
      const parent = path.dirname(current)
      if (parent === current) break
      current = parent
    }
  } catch {}
  return null
}

const packageMetadata = readKiuurMetadata()
if (!packageMetadata) {
  throw new Error('[XERYUU] Metadata paket @whiskeysockets/baileys tidak terbaca. Hapus folder node_modules lalu jalankan ulang bot agar dependency terpasang utuh.')
}
console.log('[XERYUU] Library WhatsApp: ' + packageMetadata.name + '@' + packageMetadata.version)

const makeWASocket = lib.makeWASocket || lib.default
const REQUIRED_EXPORTS = [
  'useMultiFileAuthState', 'makeInMemoryStore', 'DisconnectReason',
  'makeCacheableSignalKeyStore', 'downloadMediaMessage', 'downloadContentFromMessage',
  'generateWAMessageFromContent', 'generateWAMessageContent', 'generateWAMessage',
  'generateForwardMessageContent', 'prepareWAMessageMedia', 'proto', 'Browsers',
  'BufferJSON', 'WA_DEFAULT_EPHEMERAL', 'WAMessageStubType', 'getBinaryNodeChild',
  'getBinaryNodeChildren', 'areJidsSameUser', 'getContentType', 'getDevice',
  'jidDecode', 'jidEncode', 'jidNormalizedUser', 'extractMessageContent',
  'generateMessageID', 'generateMessageIDV2', 'fetchLatestBaileysVersion',
  'encodeWAMessage', 'encodeNewsletterMessage', 'delay', 'toBuffer'
]
const CORE_EXPORTS = new Set([
  'useMultiFileAuthState', 'DisconnectReason', 'makeCacheableSignalKeyStore', 'downloadMediaMessage',
  'downloadContentFromMessage', 'generateWAMessageFromContent', 'prepareWAMessageMedia', 'proto',
  'BufferJSON', 'areJidsSameUser', 'getContentType', 'jidNormalizedUser', 'extractMessageContent'
])
const missingExports = REQUIRED_EXPORTS.filter(name => lib[name] == null)
const missingCore = missingExports.filter(name => CORE_EXPORTS.has(name))
if (typeof makeWASocket !== 'function' || missingCore.length) {
  throw new Error(
    '[XERYUU] Library Baileys tidak kompatibel dengan API yang dibutuhkan. ' +
    `makeWASocket=${typeof makeWASocket}, export inti hilang: ${missingCore.join(', ') || '-'}. ` +
    'Pastikan @whiskeysockets/baileys terpasang utuh (hapus node_modules lalu jalankan ulang bot) dan jangan campur node_modules dari fork lain.'
  )
}
const missingOptional = missingExports.filter(name => !CORE_EXPORTS.has(name))
if (missingOptional.length) {
  // Export opsional hanya dipakai fitur tertentu; jangan matikan seluruh bot karena fork berbeda.
  console.warn('[XERYUU] Library Baileys tidak punya export opsional: ' + missingOptional.join(', ') + ' (fitur terkait dinonaktifkan).')
}

function fallbackJidDecode(jid) {
  if (typeof jid !== 'string') return undefined
  const at = jid.lastIndexOf('@')
  if (at < 1 || at === jid.length - 1) return undefined
  const userServer = jid.slice(0, at)
  const server = jid.slice(at + 1)
  const colon = userServer.indexOf(':')
  const user = colon >= 0 ? userServer.slice(0, colon) : userServer
  const deviceText = colon >= 0 ? userServer.slice(colon + 1) : ''
  const device = deviceText && /^\d+$/.test(deviceText) ? Number(deviceText) : undefined
  return { user, server, ...(device !== undefined ? { device } : {}) }
}

module.exports = {
  ...lib,
  default: makeWASocket,
  makeWASocket,
  jidDecode: lib.jidDecode || fallbackJidDecode,
}
