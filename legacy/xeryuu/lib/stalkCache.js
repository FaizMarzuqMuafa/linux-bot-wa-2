'use strict'

const FRESH_MS = 10 * 60 * 1000
const STALE_MS = 24 * 60 * 60 * 1000
const FAILURE_MS = 20 * 1000
const PROVIDER_COOLDOWN_MS = 30 * 1000
const MAX = 200
const cache = new Map()
const inFlight = new Map()
const failures = new Map()
const providerCooldowns = new Map()

function staleResult(value, at) {
  return { ...value, cacheStale: true, cacheUpdatedAt: at }
}

async function withStalkCache(key, loader) {
  const id = String(key || '').trim().toLowerCase()
  if (!id) throw new TypeError('Kunci cache stalk kosong.')
  const now = Date.now()
  const hit = cache.get(id)
  if (hit && now - hit.at < FRESH_MS) return hit.value
  if (inFlight.has(id)) return inFlight.get(id)

  const provider = id.split(':', 1)[0]
  const cooldownUntil = providerCooldowns.get(provider) || 0
  if (cooldownUntil > now) {
    if (hit && now - hit.at < STALE_MS) return staleResult(hit.value, hit.at)
    throw new Error(`Provider ${provider} dijeda ${Math.max(1, Math.ceil((cooldownUntil - now) / 1000))} detik setelah rate limit.`)
  }

  const failed = failures.get(id)
  if (failed && now < failed.until) {
    if (hit && now - hit.at < STALE_MS) return staleResult(hit.value, hit.at)
    throw new Error(failed.message)
  }

  const task = (async () => {
    try {
      const value = await loader()
      if (!value || typeof value !== 'object') throw new Error('Provider tidak mengembalikan data profil yang valid.')
      const savedAt = Date.now()
      // Hasil yang datanya belum lengkap (value.partial) tidak disimpan supaya permintaan berikutnya mengambil ulang.
      if (value.partial !== true) cache.set(id, { at: savedAt, value })
      failures.delete(id)
      while (cache.size > MAX) cache.delete(cache.keys().next().value)
      return value
    } catch (error) {
      if (error?.noStaleFallback !== true) {
        const failedAt = Date.now()
        const message = error?.message || 'Provider stalk sedang bermasalah.'
        failures.set(id, { until: failedAt + FAILURE_MS, message })
        if (/(?:\b429\b|rate.?limit|quota|abuse detection|too many requests)/i.test(message)) {
          providerCooldowns.set(provider, failedAt + PROVIDER_COOLDOWN_MS)
        }
        while (failures.size > MAX) failures.delete(failures.keys().next().value)
        if (hit && Date.now() - hit.at < STALE_MS) return staleResult(hit.value, hit.at)
      }
      throw error
    }
  })()
  inFlight.set(id, task)
  try { return await task }
  finally { if (inFlight.get(id) === task) inFlight.delete(id) }
}

module.exports = {
  withStalkCache,
  clear: () => { cache.clear(); inFlight.clear(); failures.clear(); providerCooldowns.clear() },
  stats: () => ({ cache: cache.size, inFlight: inFlight.size, failures: failures.size, cooldowns: providerCooldowns.size })
}
