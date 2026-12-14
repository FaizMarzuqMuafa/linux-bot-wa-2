/**
 * Minimal myXL scraper stub.
 * The real implementation is not bundled. These functions throw a clear error
 * so the plugin can respond gracefully instead of crashing on require.
 */

function normalizePhone(input = '') {
  let p = String(input).replace(/[^0-9]/g, '')
  if (p.startsWith('0')) p = '62' + p.slice(1)
  if (p.startsWith('8')) p = '62' + p
  return p
}

function notReady() {
  const err = new Error('Fitur myXL belum tersedia (scraper myxl tidak terpasang di build ini).')
  err.code = 'MYXL_NOT_AVAILABLE'
  return err
}

async function requestOTP() { throw notReady() }
async function verifyOTP() { throw notReady() }
async function getQuota() { throw notReady() }
async function getProfile() { throw notReady() }
async function getBalance() { throw notReady() }

module.exports = {
  requestOTP,
  verifyOTP,
  getQuota,
  getProfile,
  getBalance,
  normalizePhone
}
