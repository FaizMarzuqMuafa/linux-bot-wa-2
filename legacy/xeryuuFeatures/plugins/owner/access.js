/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const os = require('os')
const PLUGINS = require('../../lib/pluginloader')
const SETTINGS = require('../../lib/settingsdb')
const DATA = require('../../lib/ownerdata')

const fmt = n => Number(n || 0).toLocaleString('id-ID')
const humanBytes = n => {
  if (!Number.isFinite(Number(n))) return 'n/a'
  const v = Number(n)
  if (v < 1024) return `${v} B`
  if (v < 1048576) return `${(v / 1024).toFixed(1)} KB`
  return `${(v / 1048576).toFixed(1)} MB`
}
const line = '━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
const getSetting = key => {
  try { return SETTINGS.get(key) } catch { return undefined }
}
function collect() {
  const mem = process.memoryUsage()
  const ov = DATA.overview()
  let groups = 'n/a'
  try { groups = Object.keys(global.store?.chats || {}).length } catch {}
  let shield = 'Tidak diketahui'
  try {
    const s = require('../../lib/shield').status()
    shield = !s.enabled ? 'OFF' : s.locked ? 'LOCKDOWN' : 'ACTIVE'
  } catch {}
  let vault = 'Tidak diketahui'
  try {
    const s = require('../../lib/backup').status()
    vault = s.enabled ? `${s.count} snapshot` : 'OFF'
  } catch {}
  const list = PLUGINS.list()
  const ai = list.filter(p => /ai|gpt|gemini|llama|openai|claude|deepseek|artificial/i.test(`${p.name} ${(p.alias || []).join(' ')} ${p.category}`))
  return { mem, ov, groups, shield, vault, list, ai }
}
function home(d, prefix, pushname) {
  return [
    '◈ XERYUU // OWNER ACCESS',
    '01 — INITIALIZATION SEQUENCE',
    '  [01] Secure owner context ........ OK',
    '  [02] Runtime modules ............. OK',
    '  [03] Access verification .......... OK',
    '  ● OWNER SESSION AUTHORIZED',
    '',
    '02 — OWNER DASHBOARD',
    `Selamat datang, ${pushname || 'Owner'}.`,
    'Seluruh ringkasan operasional XERYUU dalam satu pusat kendali.',
    line,
    `AI CONTROL       : ${d.ai.length} plugin terkait AI terdeteksi`,
    `SYSTEM STATUS    : Node ${process.version} • Shield ${d.shield}`,
    `PLUGIN CENTER    : ${d.list.length} plugin terdaftar`,
    `DATA & BACKUP    : ${d.vault}`,
    line,
    `Aktivitas: ${fmt(d.ov.today.commands)} perintah hari ini • ${fmt(d.ov.today.activeUsers)} pengguna aktif`,
    `Memori: ${humanBytes(d.mem.rss)} RSS • Uptime: ${Math.floor(process.uptime()/3600)}j ${Math.floor(process.uptime()%3600/60)}m`,
    '',
    'Pilih bagian:',
    `${prefix}owneraccess status`,
    `${prefix}owneraccess ai`,
    `${prefix}owneraccess plugins`,
    `${prefix}owneraccess backup`,
    '',
    'Akses dibatasi untuk owner/dev bot.'
  ].join('\n')
}
module.exports = {
  name: 'owneraccess',
  alias: ['ownerdashboard', 'ownerhome'],
  category: 'owner',
  owner: true,
  noLimit: true,
  noReg: true,
  desc: 'Dashboard pusat kendali owner: AI, status sistem, plugin, data dan backup',
  cmds: ['owneraccess', 'ownerdashboard', 'ownerhome'],
  run: async ({ reply, args, prefix, pushname }) => {
    const section = String(args[0] || 'home').toLowerCase()
    const d = collect()
    if (section === 'home' || section === 'menu' || section === 'refresh') return reply(home(d, prefix, pushname))
    if (section === 'status' || section === 'system') {
      return reply([
        '◈ SYSTEM STATUS', line,
        `Runtime       : Node ${process.version}`,
        `Platform      : ${process.platform} / ${process.arch}`,
        `Uptime        : ${Math.floor(process.uptime()/86400)} hari ${Math.floor(process.uptime()%86400/3600)} jam ${Math.floor(process.uptime()%3600/60)} menit`,
        `RAM RSS       : ${humanBytes(d.mem.rss)}`,
        `Heap          : ${humanBytes(d.mem.heapUsed)} / ${humanBytes(d.mem.heapTotal)}`,
        `CPU cores     : ${os.cpus().length}`,
        `Plugin        : ${d.list.length}`,
        `Shield        : ${d.shield}`,
        `Backup vault  : ${d.vault}`,
        `User terpantau: ${fmt(d.ov.users)}`,
        `Grup tercatat : ${fmt(d.ov.groups)}`,
        `Error total   : ${fmt(d.ov.totals.errors)}`,
        line, `Kembali: ${prefix}owneraccess`
      ].join('\n'))
    }
    if (section === 'ai') {
      const names = d.ai.slice(0, 30).map(p => `• ${p.name} [${p.category}]`).join('\n')
      const enabled = getSetting('ai') ?? getSetting('aienabled')
      return reply([
        '◈ AI CONTROL', line,
        `Status konfigurasi AI: ${enabled === undefined ? 'Tidak ada flag global AI yang terdeteksi' : String(enabled)}`,
        `Plugin terkait AI: ${d.ai.length}`,
        names || 'Belum ditemukan plugin dengan nama/kategori AI yang jelas.',
        '',
        'Panel ini hanya membaca status plugin/config; tidak mengubah API key atau menyalakan layanan secara otomatis.',
        `Kembali: ${prefix}owneraccess`
      ].join('\n'))
    }
    if (section === 'plugins' || section === 'plugin') {
      const by = {}
      for (const p of d.list) (by[p.category || 'lainnya'] ||= []).push(p.name)
      const overview = Object.entries(by).sort((a,b) => a[0].localeCompare(b[0]))
        .map(([cat, names]) => `▸ ${cat} (${names.length})\n  ${names.sort().join(', ')}`).join('\n')
      return reply(['◈ PLUGIN CENTER', line, `Total plugin aktif: ${d.list.length}`, '', overview, '', `Kembali: ${prefix}owneraccess`].join('\n'))
    }
    if (section === 'backup' || section === 'data') {
      let status = {}
      try { status = require('../../lib/backup').status() || {} } catch {}
      let dbSize = 'n/a'
      try {
        const fs = require('fs'), path = require('path')
        const f = path.join(__dirname, '../../lib/database/ownerdata.json')
        if (fs.existsSync(f)) dbSize = humanBytes(fs.statSync(f).size)
      } catch {}
      return reply([
        '◈ DATA & BACKUP', line,
        `Vault           : ${d.vault}`,
        `Vault enabled   : ${status.enabled === undefined ? 'tidak diketahui' : status.enabled}`,
        `Snapshot count  : ${status.count === undefined ? 'tidak diketahui' : status.count}`,
        `Owner analytics : ${dbSize}`,
        '',
        'Catatan: halaman ini hanya menampilkan status. Gunakan perintah backup bawaan bot untuk membuat/memulihkan snapshot.',
        `Kembali: ${prefix}owneraccess`
      ].join('\n'))
    }
    return reply(`Bagian tidak dikenal: ${section}\nGunakan: ${prefix}owneraccess [home|status|ai|plugins|backup]`)
  }
}
