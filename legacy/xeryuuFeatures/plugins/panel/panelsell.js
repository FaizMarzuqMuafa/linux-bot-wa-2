/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const C = require('../../lib/panelcore'), UI = require('../../lib/panelui'), DV = require('../../lib/dev')
const { B } = require('../../lib/style')

const DEFAULT_KEYS = ['1gb', '2gb', '3gb', '4gb', '5gb', '6gb', '7gb', '8gb', '9gb', '10gb', 'unli']
const keys = (global.panel && global.panel.plans && Object.keys(global.panel.plans).length ? Object.keys(global.panel.plans) : DEFAULT_KEYS).map(k => String(k).toLowerCase())
const ADMIN_CMDS = ['createadmin', 'cadmin', 'createadmin2', 'cadmin2']
const busy = new Set()

const parseCmd = (cmd) => {
  if (keys.includes(cmd)) return { n: 1, key: cmd }
  if (cmd.startsWith('srv2') && keys.includes(cmd.slice(4))) return { n: 2, key: cmd.slice(4) }
  return null
}
const NOROLE = () => `𓂀 ${B('AKSES DITOLAK')}\nPerintah ini khusus *Reseller Panel* ke atas.\nHubungi owner untuk menjadi reseller.`
const fail = (title, detail, extra) => ['𓂀 ' + B(title), UI.LINE, detail, ...(extra ? ['', extra] : [])].join('\n')

function parseTarget(m, text) {
  const i = text.indexOf(','), username = (i < 0 ? text : text.slice(0, i)).trim(), rest = i < 0 ? '' : text.slice(i + 1).trim()
  const R = DV.resolve(m, rest.split(/\s+/).filter(Boolean))
  return { username, buyer: R.jids[0] || null }
}

function dmText({ kind, username, password, domain, plan, key, server }) {
  const s = C.store(), terms = s.terms.map(t => '• ' + t)
  const head = kind === 'admin' ? 'AKUN ADMIN PANEL KAMU' : 'PAKET KAMU SUDAH SAMPAI'
  const spec = plan ? [`Paket    : ${C.planTitle(key)}`, `RAM      : ${C.mbLabel(plan.ram)}`, `Disk     : ${C.mbLabel(plan.disk)}`, `CPU      : ${C.cpuLabel(plan.cpu)}`] : []
  return [
    `𓂀 ${B(head)}`, UI.LINE, `Username : ${username}`, `Password : ${password}`, `Login    : ${domain}`, ...spec, UI.LINE,
    kind === 'admin' ? 'Owner hanya mengirim data ini 1x. Simpan baik-baik; kalau hilang, owner tidak bisa mengirim ulang.' : `Masa aktif ${s.expired} • garansi ${s.garansi}`,
    ...(terms.length ? ['', B('Syarat & Ketentuan'), ...terms] : []),
    '', `Terima kasih telah membeli di ${s.name}`, ...(s.contact ? [`Kontak : ${s.contact}`] : []), ...(s.web ? [`Web    : ${s.web}`] : []),
  ].join('\n')
}

async function sell(ctx, role, { n, key }) {
  const { sock, m, text, prefix, command, reply } = ctx
  if (!role) return reply(NOROLE())
  if ((global.panel || {}).onlyGroup !== false && !ctx.isGroup) return reply(global.mess.group)
  const { username, buyer } = parseTarget(m, text)
  if (!username) return reply(`𓂀 ${B('FORMAT')}\n${prefix}${command} username,nomor\nContoh : ${prefix}${command} budi,628123456789\n\nAtau reply pesan pembeli lalu ketik: ${prefix}${command} budi`)
  if (!C.validUser(username)) return reply('Username hanya boleh huruf, angka, titik, minus, garis bawah (3–32 karakter, tanpa spasi).')
  if (!buyer) return reply('Pembeli belum jelas. Tulis nomornya, tag orangnya, atau reply pesannya.')
  const c = C.cfg(n); if (!c.ready) return reply(C.notReadyMsg(n))
  const plan = C.planOf(key); if (!plan) return reply('Paket tidak ditemukan di config.')
  const lock = n + ':' + username.toLowerCase()
  if (busy.has(lock)) return reply('Pesanan dengan username itu sedang diproses.')
  busy.add(lock)
  try {
    const a = await UI.anim(sock, m, `PESANAN PANEL ${C.planTitle(key)}${n === 2 ? ' • SERVER 2' : ''}`, ['Menghubungi panel', 'Membuat akun pembeli', 'Memasang server', 'Mengirim paket ke pembeli', 'Menyegel pesanan'], `Pembeli : +${C.num(buyer)}`)
    const ping = await C.call(c, 'app', 'GET', '/api/application/users', null, { per_page: 1 })
    if (!ping.ok) return a.fail(fail('PANEL TIDAK BISA DIHUBUNGI', C.why(ping), 'Cek domain, PLTA, dan koneksi di config.js'))
    await a.step(1)
    const u = await C.createUser(c, { username })
    if (!u.ok) return a.fail(fail('GAGAL MEMBUAT AKUN', u.error, 'Belum ada yang dibuat. Coba username lain.'))
    await a.step(2)
    const sv = await C.createServer(c, { name: username, userId: u.user.id, plan })
    if (!sv.ok) { await C.deleteUser(c, u.user.id); return a.fail(fail('GAGAL MEMASANG SERVER', sv.error, 'Akun yang sempat dibuat sudah dihapus otomatis. Aman diulang.')) }
    await a.step(3)

    const st = C.store()
    let card = null
    try { card = await UI.planCard({ store: st.name, title: `PAKET ${C.planTitle(key)}`, plan, labels: { ram: C.mbLabel(plan.ram), disk: C.mbLabel(plan.disk), cpu: C.cpuLabel(plan.cpu) }, username, status: 'AKTIF', expired: st.expired, garansi: st.garansi, line: st.web || st.contact || '' }) } catch (e) { console.log('[panel card]', e.message) }
    const dm = { image: card, body: dmText({ kind: 'plan', username, password: u.password, domain: c.domain, plan, key }), footer: st.name,
      buttons: [UI.copy('Salin Password', u.password, 'copy_pw'), UI.copy('Salin Username', username, 'copy_user'), UI.url('Buka Panel', c.domain)] }
    const sent = await UI.deliver(sock, C.pn(buyer), dm)
    await a.step(4)

    const s = sv.server
    await a.done([
      `𓂀 ${B('PESANAN SELESAI')}`, UI.LINE,
      `Paket   : ${C.planTitle(key)}${n === 2 ? ' (server 2)' : ''}`, `Pembeli : +${C.num(buyer)}`, `Akun    : ${u.user.username} (ID ${u.user.id})`, `Server  : ID ${s.id}`,
      `RAM     : ${C.mbLabel(s.limits.memory)}`, `Disk    : ${C.mbLabel(s.limits.disk)}`, `CPU     : ${C.cpuLabel(s.limits.cpu)}`, UI.LINE,
      sent ? 'Data login sudah dikirim ke chat pribadi pembeli.' : 'DM ke pembeli gagal. Data login dikirim ke chat pribadimu, teruskan manual.',
    ].join('\n'))
    if (!sent) await sock.sendMessage(C.pn(m.sender), { text: dm.body }).catch(() => {})
    try { DV.log(m.sender, 'panel', `${key} s${n} ${username}`) } catch {}
  } finally { busy.delete(lock) }
}

async function makeAdmin(ctx, role, n) {
  const { sock, m, text, prefix, command, reply } = ctx
  const allowed = n === 2 ? role === 'bot' : ['bot', 'pt', 'owner'].includes(role)
  if (!allowed) return reply(`𓂀 ${B('AKSES DITOLAK')}\n${n === 2 ? 'Khusus owner bot.' : 'Khusus PT Panel, Owner Panel, atau owner bot.'}`)
  if ((global.panel || {}).onlyGroup !== false && !ctx.isGroup) return reply(global.mess.group)
  const { username, buyer } = parseTarget(m, text)
  if (!username) return reply(`𓂀 ${B('FORMAT')}\n${prefix}${command} username,nomor\nContoh : ${prefix}${command} budi,@tag`)
  if (!C.validUser(username)) return reply('Username hanya boleh huruf, angka, titik, minus, garis bawah (3–32 karakter, tanpa spasi).')
  if (!buyer) return reply('Penerima belum jelas. Tulis nomornya, tag orangnya, atau reply pesannya.')
  const c = C.cfg(n); if (!c.ready) return reply(C.notReadyMsg(n))
  const lock = 'adm' + n + ':' + username.toLowerCase()
  if (busy.has(lock)) return reply('Permintaan dengan username itu sedang diproses.')
  busy.add(lock)
  try {
    const a = await UI.anim(sock, m, `AKUN ADMIN PANEL${n === 2 ? ' • SERVER 2' : ''}`, ['Menghubungi panel', 'Menerbitkan akun admin', 'Mengirim data ke penerima'], `Penerima : +${C.num(buyer)}`)
    const ping = await C.call(c, 'app', 'GET', '/api/application/users', null, { per_page: 1 })
    if (!ping.ok) return a.fail(fail('PANEL TIDAK BISA DIHUBUNGI', C.why(ping), 'Cek domain, PLTA, dan koneksi di config.js'))
    await a.step(1)
    const u = await C.createUser(c, { username, admin: true })
    if (!u.ok) return a.fail(fail('GAGAL MEMBUAT ADMIN', u.error))
    await a.step(2)
    const st = C.store()
    const sent = await UI.deliver(sock, C.pn(buyer), { body: dmText({ kind: 'admin', username, password: u.password, domain: c.domain }), footer: st.name,
      buttons: [UI.copy('Salin Password', u.password, 'copy_pw'), UI.copy('Salin Username', username, 'copy_user'), UI.url('Buka Panel', c.domain)] })
    await a.done([
      `𓂀 ${B('ADMIN PANEL DITERBITKAN')}`, UI.LINE, `ID       : ${u.user.id}`, `UUID     : ${u.user.uuid}`, `Username : ${u.user.username}`, `Email    : ${u.user.email}`,
      `Admin    : ${u.user.root_admin ? 'ya' : 'tidak'}`, `Dibuat   : ${u.user.created_at}`, `Login    : ${c.domain}`, UI.LINE,
      sent ? 'Data login sudah dikirim ke chat pribadi penerima.' : 'DM ke penerima gagal. Data login dikirim ke chat pribadimu, teruskan manual.',
    ].join('\n'))
    if (!sent) await sock.sendMessage(C.pn(m.sender), { text: dmText({ kind: 'admin', username, password: u.password, domain: c.domain }) }).catch(() => {})
    try { DV.log(m.sender, 'paneladmin', `s${n} ${username}`) } catch {}
  } finally { busy.delete(lock) }
}

module.exports = {
  name: 'panelsell', category: 'panel', menuCat: 'hosting', alwaysAllow: true, noLimit: true, noReg: false,
  alias: [...keys, ...keys.map(k => 'srv2' + k), ...ADMIN_CMDS],
  cmds: [...keys, 'createadmin', 'createadmin2'],
  desc: 'Jualan panel: buat akun + server untuk pembeli (paket dari config) dan akun admin panel',
  run: async (ctx) => {
    const role = C.roleOf(ctx.m.sender, ctx.isCreator)
    if (ADMIN_CMDS.includes(ctx.command)) return makeAdmin(ctx, role, ctx.command.endsWith('2') ? 2 : 1)
    const pc = parseCmd(ctx.command)
    if (pc) return sell(ctx, role, pc)
  },
}
