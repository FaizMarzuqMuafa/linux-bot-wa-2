/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const C = require('../../lib/panelcore'), UI = require('../../lib/panelui')
const { B, cut } = require('../../lib/style')

const recentPanelRuns = new Map()
const activePanelGates = new Set()
function claimPanelCommand(m) {
  const id = String(m?.key?.id || '')
  if (!id) return true
  const key = `${String(m?.chat || m?.key?.remoteJid || '')}:${id}`
  const now = Date.now()
  for (const [entry, at] of recentPanelRuns) {
    if (now - at > 120000) recentPanelRuns.delete(entry)
  }
  if (recentPanelRuns.has(key)) return false
  recentPanelRuns.set(key, now)
  while (recentPanelRuns.size > 2000) recentPanelRuns.delete(recentPanelRuns.keys().next().value)
  return true
}

function claimPanelGate(m) {
  const chat = String(m?.chat || m?.key?.remoteJid || '')
  const sender = String(m?.sender || m?.key?.participant || m?.key?.remoteJid || 'unknown')
  const key = `${chat}:${sender}`
  if (activePanelGates.has(key)) return null
  activePanelGates.add(key)
  return () => activePanelGates.delete(key)
}

const keys = () => C.planKeys()
const planLines = () => {
  const w = Math.max(...keys().map(k => C.planTitle(k).length), 5), row = (a, b, c, d) => `${a.padEnd(w)}  ${b.padEnd(9)} ${c.padEnd(9)} ${d}`
  return [row('PAKET', 'RAM', 'DISK', 'CPU'), ...keys().map(k => { const p = C.planOf(k); return row(C.planTitle(k), C.mbLabel(p.ram), C.mbLabel(p.disk), C.cpuLabel(p.cpu)) })]
}

function paketText(prefix) {
  const c2 = C.cfg(2), ex = keys()[1] || keys()[0] || '1gb'
  return [
    `𓂀 ${B('DAFTAR PAKET PANEL')}`, UI.LINE, UI.mono(planLines()), UI.LINE,
    `${B('Server 1')}  ${prefix}${ex} username,nomor`,
    ...(c2.ready ? [`${B('Server 2')}  tersedia melalui katalog toko Xeryuu`] : []),
    `Pilih paket dari menu toko; server dikirim setelah pembayaran terkonfirmasi.`, '',
    `Admin panel : ${prefix}cadmin username,nomor`,
  ].join('\n')
}

function caraText(prefix) {
  const s = C.store(), ex = keys()[1] || '2gb'
  return [
    `𓂀 ${B('CARA ORDER PANEL')}`, UI.LINE,
    `1. Pastikan kamu terdaftar sebagai penjual (Reseller Panel ke atas).`,
    `2. Buka ${prefix}panelstore dan pilih paket yang ingin dibeli.`,
    `3. Selesaikan pembayaran melalui alur toko Xeryuu. Setelah order terkonfirmasi, data panel dikirim ke pembeli.`,
    `4. Ringkasan pesanan (tanpa password) muncul di grup.`, UI.LINE,
    `Masa aktif ${s.expired} • garansi ${s.garansi}`,
    `Mau jadi reseller? Hubungi owner.`,
  ].join('\n')
}

function tutorialText(who) {
  return [
    `𓂀 ${B('TUTORIAL MENJALANKAN BOT DI PANEL')}`, UI.LINE,
    `Halo @${who}`, '',
    `1. ${B('Versi Node')} : minimal v22.12 (cek di menu Startup).`,
    `2. ${B('Upload')} : unggah file bot .zip ke menu Files, klik kanan lalu Unarchive.`,
    `3. ${B('Install')} : buka Console, ketik: npm install`,
    `4. ${B('Jalankan')} : ketik: npm start`,
    `5. ${B('Sambungkan')} : masukkan nomor HP di Console, tunggu kode pairing 8 karakter, lalu masukkan di WhatsApp (Perangkat Tertaut > Tautkan dengan nomor telepon).`, '',
    B('Pengaturan owner'),
    `1. Buka config.js, ubah global.owner dan global.dev ke nomormu (628xxx).`,
    `2. Isi apikey yang dipakai di global.apikey.`,
    `3. Wajib Restart dari panel setelah mengubah config.`, UI.LINE,
  ].join('\n')
}

async function statusLines(c, n) {
  if (!c.ready) return [`Server ${n}  : belum diatur di config.js`]
  const o = await C.overview(c, 10000)
  if (!o.online) return [`Server ${n}  : OFFLINE`, `Sebab     : ${o.error}`]
  const cap = o.node && o.node.memory ? `${Math.round((o.node.memAlloc || 0) / o.node.memory * 100)}% RAM • ${o.node.disk ? Math.round((o.node.diskAlloc || 0) / o.node.disk * 100) : '?'}% disk` : 'tidak tersedia'
  return [`Server ${n}  : ONLINE • ${o.ms} ms`, `Akun      : ${o.users} user • ${o.servers} server`, `Terpakai  : ${cap}`]
}

async function gate(ctx, who, role) {
  const { sock, m } = ctx
  const a = await UI.anim(sock, m, 'GERBANG XERYUU', ['Membuka gerbang', 'Memeriksa lencana peranmu', 'Menghubungi server panel', 'Menghitung persediaan paket'], `Selamat datang, ${String(who).slice(0, 18)}`)
  await UI.sleep(350); await a.step(1)
  await UI.sleep(300); await a.step(2)
  const c = C.cfg(1)
  let ov = null
  if (c.ready) {
    try { ov = await C.overview(c, 9000) }
    catch { ov = { online: false, timedOut: true, error: 'status server tidak dapat diperiksa' } }
  }
  await a.step(3)
  await a.step(4)
  const serverLabel = !ov ? 'belum diatur' : ov.online ? 'online' : ov.timedOut ? 'belum terkonfirmasi • timeout' : 'offline'
  await a.done(['𓂀 ' + B('GERBANG TERBUKA'), UI.LINE, `Peran : ${role}`, `Server: ${serverLabel}`].join('\n'))
  await UI.sleep(350)
  try { await a.remove() } catch {}
  return ov
}

async function dashboard(ctx, who, role, ov, roleKey) {
  const { sock, m, prefix } = ctx, st = C.store(), c = C.cfg(1)
  if (!ov && c.ready) { try { ov = await C.overview(c, 9000) } catch {} }
  const rank = C.rankOf(roleKey), isBot = roleKey === 'bot'
  const body = [
    `𓂀 ${B(st.name)}`, UI.LINE,
    `Peran   : ${role}`,
    `Server  : ${!c.ready ? 'belum diatur (config.js)' : ov?.online ? `online • ${ov.ms} ms` : ov?.timedOut ? 'belum terkonfirmasi • timeout' : 'offline'}`,
    ...(ov && ov.online ? [`Akun    : ${ov.users} user • ${ov.servers} server`] : []),
    `Paket   : ${keys().map(C.planTitle).join(' ')}`, UI.LINE,
    rank >= 1 ? 'Pilih menu lewat tombol di bawah.' : 'Kamu belum terdaftar sebagai penjual. Hubungi owner untuk menjadi reseller.',
  ].join('\n')
  let image = null
  try { image = await UI.dashCard({ store: st.name, role, name: who, online: !!(ov && ov.online), ms: ov && ov.ms, users: ov && ov.users, servers: ov && ov.servers, node: ov && ov.node, plans: keys().map(C.planTitle).join('  ') }) } catch (e) { console.log('[panel dash]', e.message) }

  const row = (title, desc, id) => ({ header: '', title: cut(title, 24), description: cut(desc, 72), id })
  const sections = [{ title: B('Jualan'), rows: [row('Daftar Paket', 'Spesifikasi RAM, disk, CPU', `${prefix}ramlist`), row('Cara Order', 'Langkah menjual panel', `${prefix}xeryuupanel cara`), row('Tutorial Run Bot', 'Menjalankan bot di panel', `${prefix}tutorial`)] }]
  if (rank >= 2) sections.push({ title: B('Penjual'), rows: [row('Daftar Penjual', 'Reseller, admin, PT, owner panel', `${prefix}listseller`)] })
  if (isBot) sections.push({ title: B('Kelola Panel'), rows: [row('Daftar User', 'User di panel', `${prefix}listusr`), row('Daftar Server', 'Server + status', `${prefix}listsrv`), row('Daftar Admin', 'Akun admin', `${prefix}listadm`)] })
  sections.push({ title: B('Info'), rows: [row('Status Server', 'Latensi, akun, kapasitas', `${prefix}xeryuupanel status`)] })
  const btns = [UI.sel(`𓂀 ${B('Buka Menu Panel')}`, sections), UI.qr(`𓋹 ${B('Muat Ulang')}`, `${prefix}xeryuupanel skip`), ...(st.web ? [UI.url(`𓊖 ${B('Website')}`, st.web)] : [])]
  const ok = await UI.deliver(sock, m.chat, { image, body, footer: st.name, buttons: btns, quoted: m })
  return ok
}

module.exports = {
  name: 'xeryuupanel', category: 'panel', menuCat: 'hosting', alwaysAllow: true, noLimit: true,
  alias: ['dpanel', 'panelmenu', 'ramlist', 'tutorial'],
  cmds: ['xeryuupanel', 'ramlist', 'tutorial'],
  desc: 'Gerbang jualan panel: dasbor animasi, daftar paket, cara order, tutorial run bot',
  run: async (ctx) => {
    const { sock, m, command, args, prefix, pushname, reply, isCreator } = ctx, sub = String(args[0] || '').toLowerCase()
    if (!claimPanelCommand(m)) return
    if (command === 'ramlist') return reply(paketText(prefix))
    if (command === 'tutorial') return sock.sendMessage(m.chat, { text: tutorialText(C.num(m.sender)), mentions: [C.pn(m.sender)] }, { quoted: m })
    if (sub === 'paket') return reply(paketText(prefix))
    if (sub === 'cara') return reply(caraText(prefix))
    if (sub === 'status') {
      if (!isCreator && !C.roleOf(m.sender, false)) return reply('Status server hanya untuk penjual panel.')
      const lines = [...await statusLines(C.cfg(1), 1)]
      if (C.cfg(2).domain) lines.push('', ...await statusLines(C.cfg(2), 2))
      return reply(['𓂀 ' + B('STATUS SERVER'), UI.LINE, ...lines].join('\n'))
    }
    const roleKey = C.roleOf(m.sender, isCreator), role = C.roleName(roleKey)
    const who = pushname && pushname !== 'no name' ? pushname : 'Tamu'
    const needsGate = !['skip', 'menu', 'refresh'].includes(sub)
    const releaseGate = needsGate ? claimPanelGate(m) : null
    if (needsGate && !releaseGate) return true
    try {
      const ov = needsGate ? await gate(ctx, who, role) : null
      return await dashboard(ctx, who, role, ov, roleKey)
    } finally {
      if (releaseGate) releaseGate()
    }
  },
}
