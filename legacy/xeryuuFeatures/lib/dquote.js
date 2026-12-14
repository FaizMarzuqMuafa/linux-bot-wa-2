/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const crypto = require('crypto')
const BIZ_JID = '13135550002@s.whatsapp.net'

const title = () => String((global.settingsDefault && global.settingsDefault.botname) || global.botname || 'Xeryuu').replace(/\s+/g, ' ').trim() || 'Xeryuu'
const site = () => (global.links && global.links.website) || 'https://whatsapp.com'

function contextInfo() {
  return {
    stanzaId: 'XERYUU' + crypto.randomBytes(8).toString('hex').toUpperCase(),
    participant: BIZ_JID, remoteJid: 'status@broadcast',
    quotedMessage: { orderMessage: { orderId: '1', itemCount: 99999999, status: 1, surface: 1, message: title(), orderTitle: title(), sellerJid: BIZ_JID, token: 'xeryuu', totalAmount1000: 0, totalCurrencyCode: 'IDR', thumbnail: undefined } },
  }
}
function fakeQuoted() {
  const c = contextInfo()
  return { key: { remoteJid: c.remoteJid, fromMe: false, id: c.stanzaId, participant: c.participant }, message: c.quotedMessage, chat: c.remoteJid, sender: c.participant }
}
function enabled() { try { return require('./settingsdb').get('quotebiz') !== false } catch { return true } }
function apply(opts) {
  if (!opts || !opts.quoted || opts.keepQuote || !opts.quoted.key || !enabled()) return opts
  const { keepQuote, ...rest } = opts
  return { ...rest, quoted: fakeQuoted() }
}
const quoteOf = (q) => (q && q.key && enabled() ? fakeQuoted() : q)
module.exports = { quoteOf, BIZ_JID, contextInfo, fakeQuoted, apply, enabled }
