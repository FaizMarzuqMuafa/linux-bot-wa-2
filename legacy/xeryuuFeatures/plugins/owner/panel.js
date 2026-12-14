/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const DATA = require('../../lib/ownerdata')
const UI = require('../../lib/ownerui')
const ST = require('../../lib/style')
const { fmt, bar, sleep } = UI

const SECTIONS = {
  analitik: { label: 'ANALITIK', desc: 'Tren, jam sibuk, pertumbuhan', rows: [
    ['Hari Ini', 'today', 'Ringkasan aktivitas hari ini'], ['Tren Harian', 'trend', 'Grafik 7 hari terakhir'], ['Jam Sibuk', 'jam', 'Distribusi aktivitas 24 jam'],
    ['Pertumbuhan', 'growth', 'Dibanding periode sebelumnya'], ['Kesehatan Bot', 'health', 'Skor keaktifan & stabilitas'], ['Ringkasan Umum', 'overview', 'Dashboard utama'] ] },
  pengguna: { label: 'PENGGUNA', desc: 'Segmen, top user, dormant, risiko', rows: [
    ['Segmentasi', 'segmen', 'Aktif, dormant, hilang'], ['Top User', 'top', '10 pengguna paling aktif'], ['User Baru', 'baru', 'Bergabung 7 hari terakhir'],
    ['Dormant', 'dormant', 'Lama tidak aktif'], ['Berisiko Hilang', 'risiko', 'Dulu aktif, mulai sepi'], ['Retensi & Stickiness', 'retensi', 'Balik lagi atau tidak'] ] },
  fitur: { label: 'FITUR', desc: 'Kategori, game, RPG, error', rows: [
    ['Sebaran Kategori', 'kategori', 'Porsi tiap kategori'], ['Fitur Sepi', 'dingin', 'Jarang dipakai'], ['Error Plugin', 'error', 'Riwayat kegagalan'],
    ['Analitik Game', 'game', 'Game terpopuler'], ['Analitik RPG', 'rpg', 'Aktivitas RPG'], ['Analitik Fun', 'fun', 'Fitur hiburan'] ] },
  kendali: { label: 'GRUP & KENDALI', desc: 'Grup, ekspor, tag, catatan', rows: [
    ['Grup Teraktif', 'grup', 'Ranking grup'], ['Ekspor Data', 'export', 'JSON lengkap (chat pribadi)'], ['Profil Pengguna', 'user', 'Cari nomor/nama'],
    ['Beri Tag', 'tag', 'vip, donatur, dll'], ['Beri Catatan', 'catat', 'Catatan report'], ['Cari Perintah', 'cari', 'Statistik per perintah'] ] },
}

const maskNum = (jid) => { const n = String(jid || '').split('@')[0].split(':')[0]; return n.length > 7 ? n.slice(0, 4) + '****' + n.slice(-3) : n }
const rowId = (prefix, v) => `${prefix}report ${v}`
const qr = (label, id) => ({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: ST.cut(label, 22), id }) })
const sel = (title, sections) => ({ name: 'single_select', buttonParamsJson: JSON.stringify({ title, sections }) })

function sysStatus() {
  let shield = 'n/a', vault = 'n/a', plugins = 0
  try { const s = require('../../lib/shield').status(); shield = !s.enabled ? 'OFF' : s.locked ? 'LOCKDOWN' : 'ACTIVE' } catch {}
  try { const s = require('../../lib/backup').status(); vault = s.enabled ? `${s.count} snapshot` : 'OFF' } catch {}
  try { plugins = require('../../lib/pluginloader').list().length } catch {}
  return { shield, vault, plugins }
}

function snapshot(prefix) {
  const o = DATA.overview(), h = DATA.health(), sy = sysStatus(), t = o.today
  return [
    `𓂀 ${ST.B('OWNER PANEL')}`, UI.HR,
    `Hari ini   : ${fmt(t.commands)} cmd • ${fmt(t.activeUsers)} aktif • +${fmt(t.newUsers)} baru`,
    `Terpantau  : ${fmt(o.users)} user • ${fmt(o.groups)} grup • ${fmt(o.totals.commands)} cmd`,
    `Kesehatan  : ${bar(h.score, 100, 10)} ${h.score}/100`,
    `Error      : ${fmt(t.errors)} hari ini • ${fmt(o.totals.errors)} total`,
    `Shield     : ${sy.shield} • Vault: ${sy.vault}`, UI.HR,
    'Pilih bagian lewat tombol di bawah.',
    `Cepat: ${prefix}report today • ${prefix}report health • ${prefix}report error`,
  ].join('\n')
}

const mono = (lines) => '```\n' + lines.join('\n') + '\n```'

async function intro(ctx, who, role) {
  const { sock, m } = ctx
  const o = DATA.overview(), sy = sysStatus()
  const W = 20, prog = (p) => `[${'█'.repeat(Math.round(W * p))}${'░'.repeat(W - Math.round(W * p))}] ${String(Math.round(p * 100)).padStart(3)}%`
  const steps = [
    ['handshake ', 'TLS 1.3 / AES-256-GCM ........ OK'],
    ['identity  ', `${maskNum(m.sender)} ........ ${role}`],
    ['shield    ', `${sy.shield} ........ OK`],
    ['vault     ', `${sy.vault} ........ OK`],
    ['activity.db', `${fmt(o.users)} user / ${fmt(o.groups)} grup`],
    ['modules   ', `${sy.plugins} plugin loaded`],
  ]
  const head = ['root@xeryuu:~# ./report --owner --secure', '']
  const frame = (i) => mono([
    ...head,
    ...steps.slice(0, i).map(s => `[+] ${s[0]}: ${s[1]}`),
    ...(i < steps.length ? ['[*] working...'] : ['[✓] semua modul siap']),
    '', prog(i / steps.length),
  ])
  const final = mono([
    '╔══════════════════════════════════╗',
    '║         ACCESS  GRANTED          ║',
    '╠══════════════════════════════════╣',
    `║  Selamat datang, ${String(who).toUpperCase().slice(0, 14).padEnd(14)}  ║`,
    `║  Role : ${String(role).padEnd(24)} ║`,
    '║  Status : PANEL OWNER TERBUKA    ║',
    '╚══════════════════════════════════╝',
  ])
  let sent
  try { sent = await sock.sendMessage(m.chat, { text: frame(0) }, { quoted: m }) } catch { return }
  for (let i = 1; i <= steps.length; i++) {
    await sleep(650)
    try { await sock.sendMessage(m.chat, { text: frame(i), edit: sent.key }) } catch { return }
  }
  await sleep(700)
  try { await sock.sendMessage(m.chat, { text: final, edit: sent.key }) } catch { await sock.sendMessage(m.chat, { text: final }).catch(() => {}) }
  await sleep(900)
}

async function mainPanel(ctx, who, role) {
  const { sock, m, prefix } = ctx, o = DATA.overview(), h = DATA.health()
  const body = snapshot(prefix), footer = (global.settingsDefault && global.settingsDefault.footer) || ''
  const sections = [{ title: ST.B('Owner Panel'), rows: Object.entries(SECTIONS).map(([k, s]) => ({ header: '', title: ST.cut(`𓂀 ${s.label}`, 24), description: s.desc, id: `${prefix}panel ${k}` })) }]
  const btns = [sel(`𓂀 ${ST.B('Buka Panel')}`, sections), qr(`𓋹 ${ST.B('Refresh')}`, `${prefix}panel skip`), qr(`𓆃 ${ST.B('Intro')}`, `${prefix}panel`)]
  let image = null
  try { image = await UI.logoCard({ name: who, role, stats: { users: fmt(o.users), commands: fmt(o.totals.commands), health: h.score } }) } catch (e) { console.log('[panel logo]', e.message) }
  try { await require('../../lib/menuui').sendInteractive(sock, m, image ? { image } : null, body, footer, btns) }
  catch (e) {
    console.log('[panel interactive]', e.message)
    if (image) await sock.sendMessage(m.chat, { image, caption: body }, { quoted: m }); else await sock.sendMessage(m.chat, { text: body }, { quoted: m })
    await sock.sendMessage(m.chat, { text: Object.entries(SECTIONS).map(([k, s]) => `${prefix}panel ${k} — ${s.desc}`).join('\n') })
  }
}

async function subPanel(ctx, key) {
  const { sock, m, prefix } = ctx, s = SECTIONS[key], footer = (global.settingsDefault && global.settingsDefault.footer) || ''
  const body = [`𓂀 ${ST.B(s.label)}`, UI.HR, s.desc, '', ...s.rows.map(r => `• ${r[0]} — ${r[2]}`)].join('\n')
  const sections = [{ title: ST.B(s.label), rows: s.rows.map(r => ({ header: '', title: ST.cut(r[0], 24), description: ST.cut(r[2], 72), id: rowId(prefix, r[1]) })) }]
  try { await require('../../lib/menuui').sendInteractive(sock, m, null, body, footer, [sel(`𓂀 ${ST.B(s.label)}`, sections), qr(`↩ ${ST.B('Panel Utama')}`, `${prefix}panel skip`)]) }
  catch (e) { await sock.sendMessage(m.chat, { text: body + '\n\n' + s.rows.map(r => rowId(prefix, r[1])).join('\n') }, { quoted: m }) }
}

module.exports = {
  name: 'panel', alias: ['kontrol', 'konsol'], category: 'owner', menuCat: 'report', owner: true, noLimit: true,
  desc: 'Panel operasional owner: ringkasan, analitik, pengguna, fitur, dan kendali',
  cmds: ['panel', 'kontrol', 'konsol'],
  run: async (ctx) => {
    const { args, pushname, isDev } = ctx, sub = String(args[0] || '').toLowerCase()
    if (SECTIONS[sub]) return subPanel(ctx, sub)
    const who = pushname && pushname !== 'no name' ? pushname : 'Owner', role = isDev ? 'DEV' : 'OWNER'
    if (!['skip', 'menu', 'panel', 'refresh'].includes(sub)) await intro(ctx, who, role)
    return mainPanel(ctx, who, role)
  },
}
