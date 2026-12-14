/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const J = require('./jid')
const dns = require('dns').promises, net = require('net'), crypto = require('crypto')
const GS = require('./grupstat'), { cls } = require('./flowui')

const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36'
const http = (o) => require('axios')({ timeout: 9000, validateStatus: () => true, headers: { 'User-Agent': UA, 'Accept-Language': 'id,en;q=0.8' }, ...o })
const num = (j) => String(j || '').split('@')[0].split(':')[0]
const fmt = (ts) => ts ? new Date(ts).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'
const KV = ['Data', 'Nilai']
const priv = (ip) => /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1$|fc|fd|fe80)/i.test(ip)
const safeHost = async (h) => { const ips = await dns.lookup(h, { all: true }).catch(() => []); if (!ips.length) throw new Error('Host tidak ditemukan'); if (ips.some(x => priv(x.address))) throw new Error('Alamat internal/privat ditolak'); return ips.map(x => x.address) }

const OP62 = [['Telkomsel', '811 812 813 821 822 823 851 852 853'], ['Indosat', '814 815 816 855 856 857 858'], ['XL', '817 818 819 859 877 878'], ['Axis', '831 832 833 838'], ['Tri', '895 896 897 898 899'], ['Smartfren', '881 882 883 884 885 886 887 888 889']]
const CC = { '62': 'Indonesia', '60': 'Malaysia', '65': 'Singapura', '63': 'Filipina', '66': 'Thailand', '84': 'Vietnam', '91': 'India', '44': 'Inggris', '61': 'Australia', '966': 'Arab Saudi', '971': 'Uni Emirat Arab', '81': 'Jepang', '82': 'Korea Selatan', '86': 'Tiongkok', '1': 'AS / Kanada', '7': 'Rusia / Kazakhstan', '92': 'Pakistan', '880': 'Bangladesh', '234': 'Nigeria' }
function phoneParse(d) {
  const o = { intl: '+' + d, region: '', country: '', valid: null, type: '', op: '' }
  try {
    const { parsePhoneNumber } = require('awesome-phonenumber'), p = parsePhoneNumber('+' + d)
    o.valid = !!p.valid; o.region = p.regionCode || ''
    if (p.number && p.number.international) o.intl = p.number.international
    o.type = p.typeIsMobile ? 'Seluler' : p.typeIsFixedLine ? 'Telepon rumah/kantor' : (p.type || '')
  } catch {}
  const k = Object.keys(CC).sort((a, b) => b.length - a.length).find(c => d.startsWith(c)); if (k) o.country = CC[k]
  if (d.startsWith('62')) { const pre = d.slice(2, 5); const f = OP62.find(x => x[1].split(' ').includes(pre)); if (f) o.op = f[0] }
  return o
}
async function nomor(sock, d, info) {
  const jid = d + '@s.whatsapp.net', ph = phoneParse(d), rows = [], wa = []
  rows.push(['Nomor', ph.intl], ['Negara', [ph.country, ph.region].filter(Boolean).join(' / ') || '-'], ['Format valid', ph.valid === null ? 'tidak diketahui' : ph.valid ? 'Ya' : 'Tidak'], ['Jenis', ph.type || '-'], ['Operator (dari prefix)', ph.op || '-'])
  let exists = false
  try { const r = await sock.onWhatsApp(jid); exists = !!(r && r[0] && r[0].exists) } catch {}
  wa.push(['Terdaftar di WhatsApp', cls(exists ? 'ADA' : 'TIDAK ADA', exists ? 'ADA' : 'TIDAKADA')])
  if (exists) {
    try { const s = await sock.fetchStatus(jid); const x = Array.isArray(s) ? (s[0] && (s[0].status || s[0])) : s; const t = x && (x.status || (typeof x === 'string' ? x : '')); wa.push(['Bio / info', t || '(kosong atau disembunyikan)'], ['Bio diatur pada', x && x.setAt ? fmt(new Date(x.setAt).getTime()) : '-']) } catch { wa.push(['Bio / info', '(disembunyikan)']) }
    try { const u = await sock.profilePictureUrl(jid, 'image'); wa.push(['Foto profil', u ? 'Terlihat publik' : 'Tidak ada']) } catch { wa.push(['Foto profil', 'Tidak ada / disembunyikan']) }
    try { const b = await sock.getBusinessProfile(jid); if (b && (b.description || b.category || b.address || b.email || (b.website && b.website.length))) wa.push(['Akun bisnis', 'Ya'], ['Kategori', b.category || '-'], ['Deskripsi', b.description || '-'], ['Email bisnis', b.email || '-'], ['Situs', (b.website || []).join(', ') || '-'], ['Alamat', b.address || '-']); else wa.push(['Akun bisnis', 'Bukan / tidak terbaca']) } catch { wa.push(['Akun bisnis', 'Bukan / tidak terbaca']) }
  }
  const pi = GS.personInfo(jid), loc = []
  if (pi.p) loc.push(['Nama tampilan (dari chat)', pi.p.name || '-'], ['Total online terpantau', GS.dur(pi.p.on)], ['Total offline terpantau', GS.dur(pi.p.off)], ['Terakhir terlihat online', pi.p.lo ? GS.ago(pi.p.lo) : '-'])
  for (const g of pi.groups.slice(0, 8)) loc.push([`Grup: ${g.name}`, `${g.n} pesan, terakhir ${GS.ago(g.last)}${g.admin ? ', admin' : ''}`])
  if (!loc.length) loc.push(['Rekam bot', 'Belum pernah terlihat di grup yang dipantau bot'])
  const sections = [{ h: 'Analisis nomor', head: KV, rows }, { h: 'Data WhatsApp (yang terbuka)', note: 'Bio, foto, dan bisnis hanya muncul bila pemiliknya mengizinkan.', head: KV, rows: wa }, { h: 'Rekam bot sendiri', head: KV, rows: loc }]
  return { title: 'OSINT NOMOR', sections, text: `Nomor ${ph.intl}${ph.country ? ' (' + ph.country + ')' : ''}${ph.op ? ', prefix operator ' + ph.op : ''}. ${exists ? 'Terdaftar di WhatsApp.' : 'Tidak terdaftar di WhatsApp.'} Operator hanya perkiraan dari prefix; nomor yang sudah porting bisa berbeda.` }
}

async function ip(q) {
  let addr = q; if (!net.isIP(q)) addr = (await safeHost(q))[0]
  if (priv(addr)) throw new Error('Alamat privat tidak bisa dicari')
  const r = await http({ url: `http://ip-api.com/json/${addr}?fields=status,message,country,regionName,city,zip,timezone,isp,org,as,reverse,proxy,hosting,mobile,query` })
  const d = r.data || {}; if (d.status !== 'success') throw new Error(d.message || 'IP tidak ditemukan')
  const yn = (v) => v ? 'Ya' : 'Tidak'
  const rows = [['IP', d.query], ['Negara', d.country], ['Wilayah / kota (perkiraan)', `${d.regionName || '-'} / ${d.city || '-'}`], ['Kode pos (perkiraan)', d.zip || '-'], ['Zona waktu', d.timezone || '-'], ['ISP', d.isp || '-'], ['Organisasi', d.org || '-'], ['ASN', d.as || '-'], ['Reverse DNS', d.reverse || '-'], ['Proxy / VPN', yn(d.proxy)], ['Hosting / datacenter', yn(d.hosting)], ['Jaringan seluler', yn(d.mobile)]]
  return { title: 'OSINT IP', sections: [{ h: 'Informasi IP', note: 'Lokasi IP hanya perkiraan tingkat kota, bukan lokasi orangnya.', head: KV, rows }], text: `IP ${d.query} milik ${d.isp || d.org || 'tidak diketahui'} di ${d.city || '-'}, ${d.country}. ${d.proxy ? 'Terdeteksi proxy/VPN. ' : ''}${d.hosting ? 'Berasal dari datacenter/hosting.' : ''}` }
}

async function domain(q) {
  const d = String(q).replace(/^https?:\/\//i, '').split(/[/?#]/)[0].toLowerCase()
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) throw new Error('Domain tidak valid')
  const R = async (f) => { try { return await f() } catch { return [] } }
  const [A, AAAA, MX, NS, TXT, CN] = await Promise.all([R(() => dns.resolve4(d)), R(() => dns.resolve6(d)), R(() => dns.resolveMx(d)), R(() => dns.resolveNs(d)), R(() => dns.resolveTxt(d)), R(() => dns.resolveCname(d))])
  const rec = [['A', A.join(', ') || '-'], ['AAAA', AAAA.join(', ') || '-'], ['CNAME', CN.join(', ') || '-'], ['MX', MX.sort((a, b) => a.priority - b.priority).map(x => `${x.priority} ${x.exchange}`).join('; ') || '-'], ['NS', NS.join(', ') || '-']]
  const txt = TXT.map(x => x.join('')); const spf = txt.find(x => /^v=spf1/i.test(x)), dmarc = await R(() => dns.resolveTxt('_dmarc.' + d))
  rec.push(['SPF', spf || 'tidak ada'], ['DMARC', dmarc.length ? dmarc.map(x => x.join('')).join(' | ') : 'tidak ada'])
  const who = []
  try {
    const r = await http({ url: 'https://rdap.org/domain/' + d, maxRedirects: 5 }), j = r.data
    if (r.status === 200 && j && j.ldhName) {
      const ev = (a) => { const e = (j.events || []).find(x => x.eventAction === a); return e ? fmt(Date.parse(e.eventDate)) : '-' }
      const reg = (j.entities || []).find(e => (e.roles || []).includes('registrar')); let rn = '-'
      try { rn = reg.vcardArray[1].find(x => x[0] === 'fn')[3] } catch {}
      who.push(['Registrar', rn], ['Didaftarkan', ev('registration')], ['Terakhir diubah', ev('last changed')], ['Kedaluwarsa', ev('expiration')], ['Status', (j.status || []).join(', ') || '-'])
    } else who.push(['RDAP', 'Data pendaftaran tidak tersedia untuk TLD ini'])
  } catch { who.push(['RDAP', 'Tidak dapat dijangkau']) }
  return { title: 'OSINT DOMAIN', sections: [{ h: `Catatan DNS ${d}`, head: ['Jenis', 'Isi'], rows: rec }, { h: 'Pendaftaran domain (RDAP)', head: KV, rows: who }], text: `Domain ${d} ${A.length ? 'mengarah ke ' + A[0] : 'tidak punya catatan A'}. ${spf ? 'SPF ada.' : 'SPF tidak ada (rawan dipalsukan untuk email).'} ` + (who[1] ? `Didaftarkan ${who[1][1]}, kedaluwarsa ${who[3] ? who[3][1] : '-'}.` : '') }
}

const SITES = [['GitHub', 'https://github.com/{u}'], ['GitLab', 'https://gitlab.com/{u}'], ['Reddit', 'https://www.reddit.com/user/{u}/about.json'], ['TikTok', 'https://www.tiktok.com/@{u}'], ['YouTube', 'https://www.youtube.com/@{u}'], ['Pinterest', 'https://www.pinterest.com/{u}/'], ['Medium', 'https://medium.com/@{u}'], ['SoundCloud', 'https://soundcloud.com/{u}'], ['Dev.to', 'https://dev.to/{u}'], ['npm', 'https://www.npmjs.com/~{u}'], ['Docker Hub', 'https://hub.docker.com/v2/users/{u}'], ['Keybase', 'https://keybase.io/{u}'], ['Gravatar', 'https://en.gravatar.com/{u}.json'], ['Replit', 'https://replit.com/@{u}'], ['Telegram', 'https://t.me/{u}']]
async function username(u) {
  if (!/^[A-Za-z0-9._-]{3,32}$/.test(u)) throw new Error('Username 3-32 karakter (huruf, angka, titik, minus, garis bawah)')
  const rows = await Promise.all(SITES.map(async ([n, t]) => {
    const url = t.replace('{u}', encodeURIComponent(u))
    try {
      const r = await http({ url, timeout: 8000, maxRedirects: 3, responseType: 'text' })
      let st = r.status === 200 ? 'ADA' : r.status === 404 ? 'TIDAK ADA' : 'TIDAK PASTI'
      if (n === 'Telegram') st = /tgme_page_extra|tgme_page_photo/.test(String(r.data)) ? 'ADA' : 'TIDAK ADA'
      return [n, cls(st, st.replace(/\s/g, '')), url.replace('/about.json', '').replace('/v2/users', '/u')]
    } catch { return [n, cls('TIDAK PASTI'), url] }
  }))
  const ada = rows.filter(r => r[1].t === 'ADA').length
  return { title: 'OSINT USERNAME', sections: [{ h: `Jejak username "${u}"`, note: 'Hanya memeriksa halaman profil publik. Username sama belum tentu orang yang sama. "Tidak pasti" = situs memblokir pemeriksaan.', head: ['Situs', 'Status', 'Tautan'], rows, min: 520 }], text: `Username "${u}" ditemukan di ${ada} dari ${rows.length} situs yang diperiksa. Ini hanya kecocokan nama, bukan bukti identitas yang sama.` }
}

const DISPOSABLE = new Set(['mailinator.com', 'guerrillamail.com', '10minutemail.com', 'tempmail.com', 'temp-mail.org', 'yopmail.com', 'trashmail.com', 'sharklasers.com', 'getnada.com', 'maildrop.cc', 'throwawaymail.com', 'dispostable.com'])
const FREE = new Set(['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'proton.me', 'protonmail.com', 'live.com', 'ymail.com', 'gmx.com'])
async function email(e) {
  e = String(e).trim().toLowerCase()
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(e)) throw new Error('Format email tidak valid')
  const dom = e.split('@')[1]
  const mx = await dns.resolveMx(dom).catch(() => [])
  let grav = 'tidak ada'
  try { const r = await http({ url: `https://www.gravatar.com/avatar/${crypto.createHash('md5').update(e).digest('hex')}?d=404`, timeout: 8000, responseType: 'arraybuffer' }); grav = r.status === 200 ? 'Ada foto Gravatar' : 'tidak ada' } catch { grav = 'tidak terperiksa' }
  const rows = [['Email', e], ['Format', 'Valid'], ['Domain', dom], ['Penerima email (MX)', mx.length ? mx.sort((a, b) => a.priority - b.priority).slice(0, 3).map(x => x.exchange).join(', ') : 'TIDAK ADA: domain tidak bisa menerima email'], ['Jenis penyedia', DISPOSABLE.has(dom) ? 'Email sekali pakai (disposable)' : FREE.has(dom) ? 'Email gratis publik' : 'Domain pribadi/organisasi'], ['Gravatar', grav]]
  return { title: 'OSINT EMAIL', sections: [{ h: 'Pemeriksaan email', note: 'Tidak mengirim email dan tidak mengecek apakah kotak surat benar-benar ada.', head: KV, rows }], text: `Email ${e}: ${mx.length ? 'domain mampu menerima email' : 'domain TIDAK punya MX'}, ${DISPOSABLE.has(dom) ? 'tergolong email sekali pakai' : FREE.has(dom) ? 'email gratis publik' : 'domain pribadi/organisasi'}.` }
}

async function url(u) {
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u
  const chain = []; let cur = u, last = null
  for (let i = 0; i < 8; i++) {
    const host = new URL(cur).hostname; await safeHost(host)
    const r = await http({ url: cur, maxRedirects: 0, responseType: 'text', maxContentLength: 200000, timeout: 9000 })
    chain.push([String(i + 1), String(r.status), cur]); last = r
    if (r.status >= 300 && r.status < 400 && r.headers.location) { cur = new URL(r.headers.location, cur).toString(); continue }
    break
  }
  const h = (last && last.headers) || {}, body = typeof (last && last.data) === 'string' ? last.data : ''
  const title = (body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]
  const ips = await dns.lookup(new URL(cur).hostname, { all: true }).catch(() => [])
  const rows = [['Tautan awal', u], ['Tujuan akhir', cur], ['Jumlah lompatan', String(chain.length - 1)], ['Status akhir', String(last ? last.status : '-')], ['Judul halaman', title ? title.replace(/\s+/g, ' ').trim().slice(0, 120) : '-'], ['Server', h.server || '-'], ['Tipe isi', h['content-type'] || '-'], ['IP', ips.map(x => x.address).slice(0, 3).join(', ') || '-'], ['HSTS', h['strict-transport-security'] ? 'Ada' : 'Tidak ada']]
  return { title: 'OSINT URL', sections: [{ h: 'Hasil penelusuran tautan', head: KV, rows }, { h: 'Rantai pengalihan', head: ['#', 'Status', 'Alamat'], rows: chain, min: 520 }], text: `Tautan berakhir di ${new URL(cur).hostname} setelah ${chain.length - 1} pengalihan (status ${last ? last.status : '-'}). Halaman tidak dijalankan, hanya dibaca header dan judulnya.` }
}

async function grup(sock, link) {
  const code = (String(link).match(/chat\.whatsapp\.com\/([A-Za-z0-9]{10,})/) || [])[1]; if (!code) throw new Error('Tautan grup tidak valid')
  const i = await sock.groupGetInviteInfo(code)
  const rows = [['Nama grup', i.subject || '-'], ['ID grup', i.id || '-'], ['Pembuat', i.owner ? J.label(i.ownerPn || i.owner, '-') : '-'], ['Dibuat', i.creation ? fmt(i.creation * 1000) : '-'], ['Jumlah anggota', String(i.size || (i.participants || []).length || '-')], ['Pesan', i.announce ? 'Hanya admin' : 'Semua anggota'], ['Edit info', i.restrict ? 'Hanya admin' : 'Semua anggota'], ['Persetujuan masuk', i.joinApprovalMode ? 'Aktif' : 'Nonaktif'], ['Deskripsi', (i.desc || '-').slice(0, 300)]]
  const adm = (i.participants || []).filter(p => p.admin).map(p => [J.label(p.phoneNumber || p.id, '-'), p.admin === 'superadmin' ? 'Pemilik' : 'Admin'])
  const sections = [{ h: 'Info grup dari tautan undangan', note: 'Bot tidak bergabung ke grup.', head: KV, rows }]
  if (adm.length) sections.push({ h: 'Admin yang terlihat', head: ['Nomor', 'Peran'], rows: adm })
  return { title: 'OSINT GRUP', sections, text: `Grup "${i.subject}" berisi ${i.size || '-'} anggota${i.owner ? ', dibuat oleh +' + num(i.owner) : ''}. Bot hanya membaca info undangan, tidak masuk ke grup.` }
}
module.exports = { nomor, ip, domain, username, email, url, grup, isPrivateAddress: priv }
