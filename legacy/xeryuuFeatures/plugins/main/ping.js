/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const os = require('os'), fs = require('fs')
const { B } = require('../../lib/style')
const bar = (v, max, len = 10) => { const f = Math.max(0, Math.min(len, Math.round((v / Math.max(1e-9, max)) * len))); return '▰'.repeat(f) + '▱'.repeat(len - f) }
const kb = (b) => b >= 1073741824 ? (b / 1073741824).toFixed(1) + ' GB' : (b / 1048576).toFixed(0) + ' MB'
const readNum = (f) => { try { const v = fs.readFileSync(f, 'utf8').trim(); return /^\d+$/.test(v) ? Number(v) : 0 } catch { return 0 } }
const memLimit = () => { const l = readNum('/sys/fs/cgroup/memory.max') || readNum('/sys/fs/cgroup/memory/memory.limit_in_bytes'); return l && l < os.totalmem() * 2 ? l : os.totalmem() }
const loopLag = () => new Promise((r) => { const t = process.hrtime.bigint(); setImmediate(() => r(Number(process.hrtime.bigint() - t) / 1e6)) })
const label = (ms) => ms < 150 ? 'ngebut' : ms < 500 ? 'lancar' : ms < 1500 ? 'agak lambat' : 'lambat'

module.exports = {
  name: 'ping', alias: ['speed', 'p', 'pulse'], category: 'main', desc: 'Denyut sistem: latensi, beban, memori, uptime, Vault & Shield',
  run: async ({ sock, reply, runtime, m }) => {
    const lag = await loopLag()
    const ts = m && m.messageTimestamp, sent = Number(ts && (ts.low !== undefined ? ts.low : ts)) * 1000
    const net = sent && Date.now() >= sent ? Math.min(Date.now() - sent, 60000) : 0
    const rss = process.memoryUsage().rss, lim = memLimit()
    const cores = os.cpus().length, load = os.loadavg()[0]
    let vault = '—', shield = '—'
    try { const s = require('../../lib/backup').status(); vault = s.enabled ? `${s.count} snapshot • terakhir ${s.lastSnap ? Math.max(0, Math.round((Date.now() - s.lastSnap) / 60000)) + ' mnt lalu' : '—'}` : 'nonaktif' } catch {}
    try { const s = require('../../lib/shield').status(); shield = !s.enabled ? 'mati' : s.locked ? 'LOCKDOWN' : `aktif • ${s.stats.blocked} diblokir` } catch {}
    try {
      const S = require('../../lib/settingsdb')
      const ts = new Date().toLocaleString('id-ID', { timeZone: S.get('timezone') || 'Asia/Jakarta', hour12: false }) + ' ' + (S.get('timezone') || 'WIB')
      const img = await require('../../lib/pingcard').pingCard({
        net, lag, load, cores, rss, lim, uptime: runtime(process.uptime()), vault, shield,
        node: process.version, plat: `${os.platform()} ${os.arch()}`, botname: S.get('botname'), ts,
      })
      const cap = `${B('DENYUT XERYUU')} • ${net ? net + ' ms ' + label(net) : lag.toFixed(1) + ' ms'}`
      return await sock.sendMessage(m.chat, { image: img, caption: cap }, { quoted: m })
    } catch (e) { console.log('[ping canvas]', e.message) }
    const HR = '━━━━━━━━━━━━━━━━━━━━'
    reply([
      `𓂀 ${B('DENYUT XERYUU')}`, HR,
      `𓆃 Jaringan  ${bar(Math.min(net, 2000), 2000)} ${net ? net + ' ms' : '—'}  ${net ? label(net) : ''}`,
      `𓆃 Mesin     ${bar(Math.min(lag, 100), 100)} ${lag.toFixed(1)} ms`,
      `𓃭 Beban CPU ${bar(load, cores)} ${load.toFixed(2)}/${cores} core`,
      `𓏏 Memori    ${bar(rss, lim)} ${kb(rss)} / ${kb(lim)}`,
      `𓇳 Uptime    ${runtime(process.uptime())}`, HR,
      `𓋹 Vault     ${vault}`,
      `𓋹 Shield    ${shield}`,
      `𓊖 Node ${process.version} • ${os.platform()} ${os.arch()}`,
    ].join('\n'))
  },
}
