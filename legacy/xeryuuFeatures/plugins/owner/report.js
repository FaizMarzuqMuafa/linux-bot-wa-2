/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const DATA = require('../../lib/ownerdata')
const RPG = require('../../lib/rpg')
const { bar, spark, fmt, box, ago } = require('../../lib/ownerui')

const num = (jid) => String(jid || '').split('@')[0].split(':')[0]
const mask = (n) => n.length > 7 ? n.slice(0, 4) + '***' + n.slice(-3) : n
const who = (u, hide) => `${u.name || 'tanpa nama'} (${hide ? mask(num(u.id)) : num(u.id)})`
const pctTxt = (p) => (p > 0 ? '▲ +' : p < 0 ? '▼ ' : '■ ') + p + '%'
const CATN = { group: 'Group', game: 'Game', rpg: 'RPG', fun: 'Fun', other: 'Lainnya' }

function pickTarget(ctx, raw) {
  const { m } = ctx
  if (m.mentionedJid && m.mentionedJid[0]) return DATA.userProfile(m.mentionedJid[0])
  if (m.quoted && m.quoted.sender && !raw) return DATA.userProfile(m.quoted.sender)
  const f = DATA.findUser(raw); return f ? DATA.userProfile(f.id) : null
}

const SUBS = [
  'overview', 'grup', 'game', 'rpg', 'fun', 'today', 'trend', 'jam', 'growth', 'retensi', 'stiky', 'segmen', 'top', 'baru', 'dormant',
  'power', 'risiko', 'user', 'cmd', 'cari', 'dingin', 'error', 'health', 'kategori', 'tag', 'catat', 'tagged', 'export', 'reset',
]

const H = {
  overview({ prefix, d, since }) {
    const top = DATA.topCommands(null, 8)
    return box('RINGKASAN AKTIVITAS BOT', [
      `Periode data sejak: ${since}`,
      `Total pesan terpantau: ${fmt(d.totals.messages)}`,
      `Total perintah berhasil: ${fmt(d.totals.commands)}`,
      `Pengguna terpantau: ${fmt(d.users)}`,
      `Grup terpantau: ${fmt(d.groups)}`,
      '', 'Aktivitas kategori:',
      `Group : ${fmt(d.categories.group)}`,
      `Game  : ${fmt(d.categories.game)}`,
      `RPG   : ${fmt(d.categories.rpg)}`,
      `Fun   : ${fmt(d.categories.fun)}`,
      `Lainnya: ${fmt(d.categories.other)}`,
      '', 'Perintah paling sering digunakan:',
      ...(top.length ? top.map((x, i) => `${i + 1}. ${prefix}${x.name} — ${fmt(x.count)}x [${x.category}]`) : ['Belum ada pemakaian perintah tercatat.']),
      `Hari ini: ${fmt(d.today.commands)} cmd • ${fmt(d.today.activeUsers)} aktif • +${fmt(d.today.newUsers)} baru • ${fmt(d.today.errors)} error`,
      '', `Submenu: ${prefix}report grup | game | rpg | fun | top | risiko | health`,
      `Panel interaktif: ${prefix}panel`,
      `Reset statistik: ${prefix}report reset ya`,
    ])
  },
  grup({ prefix, d }) {
    const groups = DATA.topGroups(10)
    return box('GRUP', [
      `Grup terpantau: ${fmt(d.groups)}`,
      `Pesan grup (top 10): ${fmt(d.groupMessages)}`,
      `Perintah dari grup: ${fmt(d.groupCommands)}`,
      '', 'Grup paling aktif (ID internal):',
      ...(groups.length ? groups.map((g, i) => `${i + 1}. ${g.id}\n   Pesan ${fmt(g.messages)} • Perintah ${fmt(g.commands)} • ${ago(g.last)}`) : ['Belum ada aktivitas tercatat.']),
    ])
  },
  game({ prefix, d }) {
    const rows = DATA.topCommands('game', 12)
    return box('GAME', [
      `Total aktivitas game: ${fmt(d.categories.game)}`, `Game terdata: ${rows.length}`, '',
      ...(rows.length ? rows.map((x, i) => `${i + 1}. ${prefix}${x.name} — ${fmt(x.count)}x | terakhir: ${ago(x.last)}`) : ['Belum ada pemakaian game yang tercatat.']),
    ])
  },
  rpg({ d }) {
    const users = RPG.allUsers(), totalLevel = users.reduce((n, u) => n + (Number(u.level) || 0), 0)
    const top = [...users].sort((a, b) => (b.level || 0) - (a.level || 0)).slice(0, 8)
    return box('RPG', [
      `Karakter terdaftar: ${fmt(users.length)}`, `Total level seluruh karakter: ${fmt(totalLevel)}`, `Pemakaian perintah RPG: ${fmt(d.categories.rpg)}`,
      '', 'Karakter level tertinggi:', ...(top.length ? top.map((u, i) => `${i + 1}. ${u.name || u.id} — Lv.${fmt(u.level)} • ${fmt(u.gold)} gold`) : ['Belum ada karakter RPG.']),
    ])
  },
  fun({ prefix, d }) {
    const rows = DATA.topCommands('fun', 12)
    return box('FUN', [
      `Total pemakaian fitur fun: ${fmt(d.categories.fun)}`, '',
      ...(rows.length ? rows.map((x, i) => `${i + 1}. ${prefix}${x.name} — ${fmt(x.count)}x`) : ['Belum ada pemakaian fitur fun yang tercatat.']),
    ])
  },
  today({ prefix, d }) {
    const tr = DATA.trend(2)[0]
    return box('HARI INI', [
      `Pesan masuk     : ${fmt(d.today.messages)}  (kemarin ${fmt(tr.messages)})`,
      `Perintah jalan  : ${fmt(d.today.commands)}  (kemarin ${fmt(tr.commands)})`,
      `Pengguna aktif  : ${fmt(d.today.activeUsers)}  (kemarin ${fmt(tr.active)})`,
      `Pengguna baru   : ${fmt(d.today.newUsers)}`,
      `Error plugin    : ${fmt(d.today.errors)}`,
      '', `Detail: ${prefix}report trend • ${prefix}report jam • ${prefix}report health`,
    ])
  },
  trend({ args, prefix }) {
    const n = Math.max(3, Math.min(30, parseInt(args[0]) || 7)), t = DATA.trend(n), mx = Math.max(1, ...t.map(x => x.commands))
    const rows = t.map(x => `${x.day.slice(5)} ${bar(x.commands, mx, 10)} ${fmt(x.commands)} cmd • ${fmt(x.active)} aktif${x.newUsers ? ' • +' + x.newUsers + ' baru' : ''}`)
    return box(`TREN ${n} HARI`, [
      `Perintah  ${spark(t.map(x => x.commands))}`, `Pesan     ${spark(t.map(x => x.messages))}`, `Aktif     ${spark(t.map(x => x.active))}`, '',
      ...rows, '', `Rata-rata: ${fmt(Math.round(t.reduce((s, x) => s + x.commands, 0) / n))} perintah/hari`, `Ubah rentang: ${prefix}report trend 14`,
    ])
  },
  jam() {
    const h = DATA.hourly(), mx = Math.max(1, ...h), tot = h.reduce((a, b) => a + b, 0)
    const top = h.map((v, i) => ({ i, v })).sort((a, b) => b.v - a.v).slice(0, 3).filter(x => x.v)
    const rows = []
    for (let i = 0; i < 24; i += 2) rows.push(`${String(i).padStart(2, '0')}:00 ${bar(h[i] + h[i + 1], mx * 2, 12)} ${fmt(h[i] + h[i + 1])}`)
    return box('JAM SIBUK (WIB)', [
      `24 jam  ${spark(h)}`, '', ...rows, '',
      top.length ? 'Puncak: ' + top.map(x => `${String(x.i).padStart(2, '0')}:00 (${Math.round(x.v / tot * 100)}%)`).join(' • ') : 'Belum ada data jam.',
      'Tip: jadwalkan broadcast/event 1 jam sebelum jam puncak.',
    ])
  },
  growth() {
    const g7 = DATA.growth(7), g30 = DATA.growth(30), line = (l, o) => `${l.padEnd(10)} ${fmt(o.cur)} vs ${fmt(o.prev)}  ${pctTxt(o.pct)}`
    return box('PERTUMBUHAN', [
      '7 hari terakhir vs 7 hari sebelumnya', line('Pesan', g7.messages), line('Perintah', g7.commands), line('User baru', g7.newUsers),
      '', '30 hari terakhir vs 30 hari sebelumnya', line('Pesan', g30.messages), line('Perintah', g30.commands), line('User baru', g30.newUsers),
    ])
  },
  retensi({ prefix }) {
    const r = DATA.retention()
    return box('RETENSI MINGGUAN', [
      `Pengguna lama (sudah ada sebelum 7 hari lalu): ${fmt(r.base)}`,
      `Masih terlihat 7 hari terakhir: ${fmt(r.kept)} (${r.pct}%)`,
      '', r.pct >= 60 ? 'Retensi sehat.' : r.pct >= 35 ? 'Retensi sedang, perlu dorongan (event/pengumuman).' : 'Retensi rendah — banyak user lama yang menghilang.',
      `Lihat siapa yang mulai sepi: ${prefix}report risiko`,
    ])
  },
  stiky() {
    const s = DATA.stickiness()
    return box('STICKINESS (DAU/WAU/MAU)', [
      `DAU (aktif hari ini)   : ${fmt(s.dau)}`, `WAU (aktif 7 hari)     : ${fmt(s.wau)}`, `MAU (aktif 30 hari)    : ${fmt(s.mau)}`,
      '', `DAU/MAU : ${s.dauMau}%`, `WAU/MAU : ${s.wauMau}%`,
      '', 'Semakin tinggi persentase, semakin rutin pengguna kembali (bukan cuma numpang sekali lalu pergi).',
    ])
  },
  segmen({ prefix }) {
    const s = DATA.segments(), p = (v) => s.total ? Math.round(v / s.total * 100) : 0
    return box('SEGMENTASI PENGGUNA', [
      `Total terpantau : ${fmt(s.total)}`, '',
      `Aktif 24 jam    ${bar(s.active24h, s.total, 10)} ${fmt(s.active24h)} (${p(s.active24h)}%)`,
      `Aktif 7 hari    ${bar(s.active7d, s.total, 10)} ${fmt(s.active7d)} (${p(s.active7d)}%)`,
      `Aktif 30 hari   ${bar(s.active30d, s.total, 10)} ${fmt(s.active30d)} (${p(s.active30d)}%)`,
      `Dormant 14-30h  ${fmt(s.dormant)}  → ${prefix}report dormant`,
      `Hilang >30 hari ${fmt(s.lost)}`, '',
      `Baru minggu ini ${fmt(s.newWeek)}  → ${prefix}report baru`,
      `Power user (50+ cmd) ${fmt(s.power)}  → ${prefix}report power`,
      `Pengamat (chat tanpa perintah) ${fmt(s.silent)}`,
    ])
  },
  top({ args, prefix, isGroup }) {
    const by = /^(pesan|msg|chat)/i.test(args[0] || '') ? 'messages' : 'commands'
    const rows = DATA.topUsers(10, by).map((u, i) => `${i + 1}. ${who(u, isGroup)}\n   ${fmt(u.commands)} cmd • ${fmt(u.messages)} pesan • ${ago(u.last)}${u.tag ? ' • #' + u.tag : ''}`)
    return box(`TOP USER (${by === 'messages' ? 'PESAN' : 'PERINTAH'})`, [...(rows.length ? rows : ['Belum ada data.']), '', `Urut pesan: ${prefix}report top pesan`])
  },
  baru({ isGroup }) {
    const rows = DATA.listUsers('new', 12).map((u, i) => `${i + 1}. ${who(u, isGroup)} — gabung ${ago(u.first)}`)
    return box('USER BARU (7 HARI)', rows.length ? rows : ['Belum ada pengguna baru minggu ini.'])
  },
  dormant({ isGroup }) {
    const rows = DATA.listUsers('dormant', 12).map((u, i) => `${i + 1}. ${who(u, isGroup)}\n   ${fmt(u.commands)} cmd • terakhir ${ago(u.last)}`)
    return box('DORMANT (>14 HARI)', [...(rows.length ? rows : ['Tidak ada pengguna dormant.']), '', 'Saran: sapa ulang user bernilai tinggi lewat chat pribadi atau event.'])
  },
  power({ isGroup }) {
    const rows = DATA.listUsers('power', 12).map((u, i) => `${i + 1}. ${who(u, isGroup)} — ${fmt(u.commands)} cmd`)
    return box('POWER USER (50+ CMD)', rows.length ? rows : ['Belum ada power user.'])
  },
  risiko({ prefix, isGroup }) {
    const rows = DATA.atRisk(12).map((u, i) => `${i + 1}. ${who(u, isGroup)}\n   ${fmt(u.commands)} cmd • mulai sepi ${u.idleDays} hari${u.tag ? ' • #' + u.tag : ''}`)
    return box('BERISIKO HILANG (dulu aktif, mulai sepi)', [
      ...(rows.length ? rows : ['Tidak ada kandidat risiko saat ini. Bagus.']),
      '', 'Ini user yang DULU cukup aktif lalu mendadak sepi 10-45 hari — beda dari dormant biasa, ini sinyal lebih awal.',
      `Tandai lalu sapa: ${prefix}report tag <nomor> | vip-lama`,
    ])
  },
  user(ctx) {
    const { text, args, prefix, isGroup } = ctx, p = pickTarget(ctx, args.join(' '))
    if (!text && !ctx.m.quoted && !(ctx.m.mentionedJid || []).length) return `Format: ${prefix}report user <nomor/nama> atau balas/mention pengguna.`
    if (!p) return 'Pengguna tidak ditemukan di data.'
    const fav = p.favs.length ? p.favs.map(([c, n]) => `${prefix}${c} (${n}x)`).join(', ') : '-'
    const cat = p.cats.length ? p.cats.map(([c, n]) => `${CATN[c] || c} ${n}`).join(' • ') : '-'
    return box('PROFIL PENGGUNA', [
      `Nama       : ${p.name || 'tanpa nama'}`, `Nomor      : ${isGroup ? mask(num(p.id)) : num(p.id)}`,
      `Pertama    : ${ago(p.first)}`, `Terakhir   : ${ago(p.last)}`,
      `Pesan      : ${fmt(p.messages)}`, `Perintah   : ${fmt(p.commands)}`,
      `Kategori   : ${cat}`, `Favorit    : ${fav}`,
      `Tag        : ${p.tag || '-'}`, `Catatan    : ${p.note || '-'}`,
    ])
  },
  cmd({ args, prefix }) {
    if (!args[0]) return `Format: ${prefix}report cmd <nama perintah>`
    const c = DATA.command(args[0]); if (!c) return `Perintah "${args[0]}" belum tercatat. Coba ${prefix}report cari ${args[0]}`
    return box(`PERINTAH ${prefix}${c.name}`, [
      `Kategori : ${CATN[c.category] || c.category}`, `Dipakai  : ${fmt(c.count)}x oleh ${fmt(c.users)} pengguna`, `Terakhir : ${ago(c.last)}`,
      ...(c.top.length ? ['', 'Pengguna terbanyak:', ...c.top.map((x, i) => `${i + 1}. ${x.name || 'tanpa nama'} — ${x.n}x`)] : []),
    ])
  },
  cari({ args, prefix }) {
    if (!args[0]) return `Format: ${prefix}report cari <kata kunci perintah>`
    const r = DATA.searchCommands(args[0], 12)
    return box(`CARI "${args[0]}"`, r.length ? r.map((x, i) => `${i + 1}. ${prefix}${x.name} — ${fmt(x.count)}x [${x.category}] • ${ago(x.last)}`) : ['Tidak ada perintah yang cocok.'])
  },
  dingin({ prefix }) {
    const r = DATA.coldCommands(14, 12)
    return box('FITUR SEPI (>14 HARI)', [...(r.length ? r.map((x, i) => `${i + 1}. ${prefix}${x.name} — ${fmt(x.count)}x • ${ago(x.last)}`) : ['Tidak ada fitur yang sepi.']), '', 'Kandidat untuk dipromosikan, diperbaiki, atau dibuang.'])
  },
  error({ prefix, d }) {
    const r = DATA.recentErrors(8), st = DATA.errorStats().slice(0, 5)
    return box('ERROR PLUGIN', [
      `Total error tercatat: ${fmt(d.totals.errors)} • hari ini: ${fmt(d.today.errors)}`, '',
      ...(st.length ? ['Perintah paling sering error:', ...st.map(x => `• ${prefix}${x.cmd} — ${x.n}x`), ''] : []),
      ...(r.length ? ['Terbaru:', ...r.map(e => `• ${prefix}${e.cmd} (${ago(e.t)})\n  ${e.msg || 'tanpa pesan'}`)] : ['Bersih. Belum ada error tercatat.']),
    ])
  },
  health() {
    const h = DATA.health(), grade = h.score >= 85 ? 'Prima' : h.score >= 65 ? 'Sehat' : h.score >= 40 ? 'Perlu perhatian' : 'Kritis'
    return box('KESEHATAN BOT', [
      `Skor   ${bar(h.score, 100, 14)} ${h.score}/100 — ${grade}`, '',
      `Keaktifan 7 hari : ${h.act}/100`, `Stabilitas       : ${h.errScore}/100 (error ${h.errRate}%)`, `Momentum         : ${h.grow}/100`,
      '', 'Bobot: keaktifan 45% • stabilitas 35% • momentum 20%.',
    ])
  },
  kategori() {
    const o = DATA.overview(), tot = Object.values(o.categories).reduce((a, b) => a + b, 0) || 1
    return box('SEBARAN KATEGORI', [
      ...Object.entries(o.categories).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${(CATN[k] || k).padEnd(8)} ${bar(v, tot, 12)} ${fmt(v)} (${Math.round(v / tot * 100)}%)`),
      '', `Total perintah: ${fmt(tot)}`,
    ])
  },
  tagged({ isGroup }) {
    const r = DATA.listUsers('tagged', 15).map((u, i) => `${i + 1}. ${who(u, isGroup)}${u.tag ? ' #' + u.tag : ''}${u.note ? '\n   ' + u.note : ''}`)
    return box('BERTAG / BERCATATAN', r.length ? r : ['Belum ada tag atau catatan. Gunakan .report tag dan .report catat.'])
  },
  catat(ctx) {
    const { text, prefix } = ctx, [who1, ...rest] = String(text || '').split('|'), body = rest.join('|').trim()
    const reply = !!(ctx.m.quoted && ctx.m.quoted.sender), raw = reply ? '' : who1.trim(), val = reply ? String(text || '').trim() : body
    const p = pickTarget(ctx, raw); if (!p) return `Format: ${prefix}report catat <nomor/nama> | <catatan>\nAtau balas pesan pengguna: ${prefix}report catat <catatan>\nKosongkan catatan dengan tanda "-".`
    DATA.setNote(p.id, val === '-' ? '' : val); return `Catatan untuk ${p.name || num(p.id)} ${val === '-' ? 'dihapus' : 'disimpan'}.`
  },
  tag(ctx) {
    const { text, prefix } = ctx, [who1, ...rest] = String(text || '').split('|'), body = rest.join('|').trim()
    const reply = !!(ctx.m.quoted && ctx.m.quoted.sender), raw = reply ? '' : who1.trim(), val = (reply ? String(text || '').trim() : body).replace(/^#/, '').replace(/\s+/g, '-')
    const p = pickTarget(ctx, raw); if (!p) return `Format: ${prefix}report tag <nomor/nama> | <tag>\nContoh tag: vip, donatur, tester, waspada. Hapus dengan "-".`
    DATA.setTag(p.id, val === '-' ? '' : val); return `Tag ${p.name || num(p.id)} ${val === '-' ? 'dihapus' : '→ #' + val}.`
  },
}

module.exports = {
  name: 'report', alias: ['ownerreport'], category: 'owner', menuCat: 'report', owner: true, noLimit: true,
  desc: 'Laporan operasional dan analitik pengguna untuk owner: ringkasan, tren, segmentasi, user berisiko, tag/catatan, ekspor',
  cmds: ['report', 'ownerreport'],
  run: async (ctx) => {
    const { sock, m, reply, args, prefix, isGroup } = ctx
    const sub = String(args[0] || 'overview').toLowerCase()
    const a = args.slice(1), text = a.join(' ')
    const d = DATA.overview(), since = new Date(d.since).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })

    if (sub === 'reset' || sub === 'resetdata') {
      if (!/^(ya|yes|confirm|ok)$/i.test(a[0] || '')) return reply(`⚠️ Ini menghapus SEMUA statistik (tren, tag, catatan, error).\nKetik *${prefix}report reset ya* untuk melanjutkan. Disarankan ekspor dulu: ${prefix}report export (chat pribadi).`)
      DATA.reset()
      return reply('Statistik berhasil direset. Penghitungan dimulai lagi dari sekarang; data RPG dan data grup lama tidak dihapus.')
    }
    if (sub === 'export') {
      if (isGroup) return reply('Ekspor memuat nomor pengguna. Jalankan di chat pribadi bot.')
      const file = DATA.exportAll(), fs = require('fs'), path = require('path')
      await sock.sendMessage(m.chat, { document: fs.readFileSync(file), fileName: path.basename(file), mimetype: 'application/json', caption: '𓂀 Ekspor selesai. Simpan dengan aman, berisi nomor pengguna.' }, { quoted: m })
      try { fs.unlinkSync(file) } catch {}
      return
    }
    if (!H[sub]) return reply(box('DAFTAR BAGIAN', [...SUBS.map(s => `${prefix}report ${s}`), '', `Panel interaktif: ${prefix}panel`]))
    return reply(H[sub]({ ...ctx, args: a, text, prefix, isGroup, d, since }))
  },
}
