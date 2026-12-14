const out = (lvl) => (tag, ...a) => {
  if (lvl === 'debug' && !process.env.OURIN_DEBUG) return
  try { console.log(`[OURIN:${tag}]`, ...a) } catch {}
}
export const logger = new Proxy({}, { get: (unused, k) => (typeof k === 'string' ? out(k) : undefined) })
export default logger
