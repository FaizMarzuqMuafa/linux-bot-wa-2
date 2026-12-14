/**
 * Pakasir helper (payment gateway integration).
 *
 * This build includes a safe local implementation:
 * - If configured (slug+apiKey) and real API integration is added later, swap internals.
 * - If sandbox=true, createTransaction/simulatePayment return mock data so store flow can be tested.
 *
 * Config (config.js):
 *   config.pakasir = { slug: '', apiKey: '', defaultMethod: 'qris', sandbox: false }
 */
const config = require('../../config')

function getConfig() {
  const c = (config && config.pakasir) || {}
  return {
    slug: c.slug || '',
    apiKey: c.apiKey || '',
    defaultMethod: c.defaultMethod || 'qris',
    sandbox: Boolean(c.sandbox),
    ...c
  }
}

function isEnabled() {
  const c = getConfig()
  return Boolean(c.slug && c.apiKey)
}

function isSandbox() {
  return Boolean(getConfig().sandbox)
}

function generateOrderId(prefix = 'ORD') {
  const t = Date.now().toString(36).toUpperCase()
  const r = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `${prefix}${t}${r}`
}

function assertEnabled() {
  if (!isEnabled()) {
    const err = new Error('Pakasir belum dikonfigurasi (pakasir.slug/apiKey di config.js)')
    err.code = 'PAKASIR_NOT_CONFIGURED'
    throw err
  }
}

function normalizeMethod(method) {
  const m = String(method || getConfig().defaultMethod || 'qris').toLowerCase()
  const allowed = ['qris', 'bri_va', 'bni_va', 'mandiri_va', 'cimb_va', 'bnc_va', 'qris_va']
  return allowed.includes(m) ? m : 'qris'
}

/**
 * Create a payment transaction.
 * Sandbox mode: returns a mock payment payload (no external call).
 * Non-sandbox: real API integration not bundled.
 */
async function createTransaction(method, amount, orderId) {
  assertEnabled()
  const cfg = getConfig()
  const m = normalizeMethod(method)
  const amt = Number(amount || 0)
  if (!amt || amt < 1) {
    const err = new Error('Nominal pembayaran tidak valid')
    err.code = 'INVALID_AMOUNT'
    throw err
  }
  const oid = String(orderId || generateOrderId())

  if (cfg.sandbox) {
    // Mock payload shaped for common store flows
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString()
    return {
      success: true,
      sandbox: true,
      order_id: oid,
      amount: amt,
      method: m,
      status: 'pending',
      payment_number: m === 'qris' ? `QRIS-SANDBOX-${oid}` : `VA-SANDBOX-${oid}`,
      qr_string: m === 'qris' ? `000201010212SANDBOXPAKASIR-${oid}-${amt}` : null,
      expires_at: expiresAt,
      message: 'Transaksi sandbox dibuat (mock). Gunakan .simulatepay untuk mensimulasikan pembayaran.'
    }
  }

  const err = new Error('Pakasir API belum diimplementasikan di build ini (non-sandbox). Aktifkan sandbox untuk testing lokal.')
  err.code = 'PAKASIR_NOT_IMPLEMENTED'
  throw err
}

async function checkTransaction(orderId) {
  if (!isEnabled()) return { status: 'unknown', enabled: false, orderId }
  const cfg = getConfig()
  if (cfg.sandbox) {
    return { status: 'unknown', enabled: true, sandbox: true, orderId, message: 'Sandbox: status tidak dipolling otomatis.' }
  }
  return { status: 'unknown', enabled: true, orderId }
}

async function cancelTransaction(orderId, amount) {
  if (!isEnabled()) return { success: false, status: 'disabled' }
  const cfg = getConfig()
  return {
    success: true,
    sandbox: Boolean(cfg.sandbox),
    status: 'cancelled_local',
    orderId,
    amount: Number(amount || 0),
    message: 'Order dibatalkan secara lokal (API cancel tidak dipanggil pada build ini).'
  }
}

/**
 * Simulate a successful payment in sandbox mode.
 */
async function simulatePayment(orderId, amount) {
  const cfg = getConfig()
  if (!cfg.sandbox) {
    const err = new Error('Simulasi pembayaran hanya tersedia saat pakasir.sandbox=true')
    err.code = 'PAKASIR_SANDBOX_ONLY'
    throw err
  }
  return {
    success: true,
    simulated: true,
    sandbox: true,
    orderId,
    amount: Number(amount || 0),
    status: 'paid',
    paid_at: new Date().toISOString()
  }
}

function getPaymentMethods() {
  return [
    { id: 'qris', label: 'QRIS' },
    { id: 'bri_va', label: 'BRI Virtual Account' },
    { id: 'bni_va', label: 'BNI Virtual Account' },
    { id: 'mandiri_va', label: 'Mandiri Virtual Account' },
    { id: 'cimb_va', label: 'CIMB Niaga Virtual Account' }
  ]
}

module.exports = {
  getConfig,
  isEnabled,
  isSandbox,
  generateOrderId,
  createTransaction,
  checkTransaction,
  cancelTransaction,
  simulatePayment,
  getPaymentMethods,
  normalizeMethod
}
