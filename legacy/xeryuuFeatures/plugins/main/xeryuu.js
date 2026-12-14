/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const DM = require('../../lib/xeryuumenu')
const ST = require('../../lib/style')
const menuui = require('../../lib/menuui')

const BAR = '━━━━━━━━━━━━━━━━━━'
const quote = (text) => String(text).split('\n').map(l => '> ' + (l === '' ? '⠀' : l)).join('\n')

function dashboardText(prefix, viewer) {
  const lines = [
    `╭━━━〔 ${ST.B('XERYUU')} 〕━━━╮`,
    '┃ UNIFIED ADVANCED PROTOCOL SYSTEM',
    `┃ Satu command, semua fitur baru`,
    `╰${BAR}━━━`, '',
  ]
  DM.CATS.forEach((c, i) => {
    const n = DM.entriesFor(c, viewer).length
    lines.push(`┃ ${String(i + 1).padStart(2, '0')} ${c.glyph} ${c.title} — ${n} fitur`)
  })
  lines.push(`╰${BAR}`, '')
  lines.push(`◈ ${prefix}xeryuu <nama|no> — buka satu kategori`)
  lines.push(`◈ Contoh: ${prefix}xeryuu dmsg   •   ${prefix}xeryuu 7   •   ${prefix}xeryuu social`)
  lines.push(`◈ ${prefix}menu — menu lengkap semua command lama`)
  return quote(lines.join('\n'))
}

function categoryText(prefix, cat, viewer) {
  const entries = DM.entriesFor(cat, viewer)
  const lines = [
    `╭━━〔 ${cat.glyph} ${ST.B(cat.title)} 〕`,
    `┃ ${cat.desc}`,
    `╰${BAR}`, '',
  ]
  for (const e of entries) {
    lines.push(`◈ ${prefix}${e.cmd} — ${e.title}`)
    if (e.desc) lines.push(`   ${e.desc}`)
  }
  if (cat.more) lines.push('', cat.more)
  if (cat.note) lines.push('', `⚠ ${cat.note}`)
  lines.push('', `◈ ${prefix}xeryuu — kembali ke dashboard`)
  return quote(lines.join('\n'))
}

function dashboardButtons(viewer) {
  const rows = DM.CATS.map((c, i) => ({
    header: '', title: ST.cut(`${String(i + 1).padStart(2, '0')} ${c.glyph} ${c.title}`, 24),
    description: ST.cut(`${DM.entriesFor(c, viewer).length} fitur • ${c.desc}`, 72), id: `.xeryuu ${c.id}`,
  }))
  return [{ name: 'single_select', buttonParamsJson: JSON.stringify({ title: `𓂀 ${ST.B('Xeryuu Dashboard')}`, sections: [{ title: ST.B('Kategori Fitur'), rows }] }) }]
}
function categoryButtons(cat, viewer) {
  const rows = DM.entriesFor(cat, viewer).map(e => ({
    header: '', title: ST.cut(e.title, 24), description: ST.cut(e.desc || '', 72), id: `.${e.cmd}`,
  }))
  rows.push({ header: '', title: ST.cut('⟵ Dashboard', 24), description: 'Kembali ke menu kategori', id: '.xeryuu' })
  return [{ name: 'single_select', buttonParamsJson: JSON.stringify({ title: `${cat.glyph} ${ST.B(cat.title)}`, sections: [{ title: ST.B('Pilih Fitur'), rows }] }) }]
}

module.exports = {
  name: 'xeryuu',
  alias: [],
  category: 'main',
  desc: 'Dashboard terpadu: satu command utama untuk Protocol Lab, DMSG, Event Monitor, dan fitur baru lainnya',
  noLimit: true,
  run: async (ctx) => {
    const { sock, m, reply, args, prefix, isCreator, isDev } = ctx
    const viewer = { isOwner: !!isCreator, isDev: !!isDev }
    const topic = args.join(' ').trim()

    if (!topic) {
      const body = dashboardText(prefix, viewer)
      try { await menuui.sendInteractive(sock, m, null, body, 'XERYUU • Unified Advanced Protocol System', dashboardButtons(viewer), { viewer }) }
      catch (e) { console.log('[xeryuu dashboard]', e.message); await reply(body) }
      return
    }

    const cat = DM.resolve(topic)
    if (!cat) {
      return reply(quote([
        `✕ "${topic}" bukan kategori yang dikenal di dashboard .xeryuu.`,
        '',
        `Kategori: ${DM.CATS.map((c, i) => `${i + 1}.${c.id}`).join('  ')}`,
        `Contoh  : ${prefix}xeryuu dmsg   •   ${prefix}xeryuu 3`,
      ].join('\n')))
    }
    const body = categoryText(prefix, cat, viewer)
    try { await menuui.sendInteractive(sock, m, null, body, `XERYUU • ${cat.title}`, categoryButtons(cat, viewer), { viewer }) }
    catch (e) { console.log('[xeryuu category]', e.message); await reply(body) }
  },
}
