/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const fs = require('fs'), path = require('path')
const axios = require('axios')
const B = require('../../lib/baileys'), ST = require('../../lib/style'), ui = require('../../lib/menuui'), S = require('../../lib/settingsdb')

const API = 'https://api.vercel.com'
const DBF = path.join(__dirname, '..', '..', 'lib', 'database', 'vercel.json')
const LINE = '━━━━━━━━━━━━━━━━━━━━'
const MAX_DOC = 10 * 1024 * 1024, MAX_TOTAL = 20 * 1024 * 1024, MAX_FILES = 300
const busy = new Set()

const first = (v) => (Array.isArray(v) ? v[0] : v)
const token = () => String(first(global.apikey && global.apikey.vercel) || '')
const team = () => String(first(global.apikey && global.apikey.vercelTeam) || '')
const qs = (extra = {}) => { const o = { ...extra }; if (team()) o.teamId = team(); const s = new URLSearchParams(o).toString(); return s ? '?' + s : '' }
const http = (method, url, data) => axios({ method, url: API + url, data, timeout: 45000, maxBodyLength: Infinity, maxContentLength: Infinity, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' } })
const errMsg = (e) => (e && e.response && e.response.data && e.response.data.error && e.response.data.error.message) || (e && e.message) || 'tidak diketahui'

const readDb = () => { try { return JSON.parse(fs.readFileSync(DBF, 'utf8')) } catch { return {} } }
const writeDb = (o) => { try { fs.mkdirSync(path.dirname(DBF), { recursive: true }); fs.writeFileSync(DBF, JSON.stringify(o, null, 2)) } catch (e) { console.log('[vercel] gagal simpan db:', e.message) } }

const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 52).replace(/-+$/, '')
const isName = (s) => /^[a-z0-9][a-z0-9_-]{1,50}$/i.test(s) && !/[<>]/.test(s)
const looksHtml = (s) => /<\s*(!doctype|html|head|body|div|p|h[1-6]|span|a|img|section|main|script|style|svg|canvas|button|form|ul|table)\b/i.test(String(s || ''))
const unfence = (s) => String(s || '').trim().replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/, '').trim()
const kb = (n) => n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'

function findDoc(m) {
  for (const n of [m.quoted, m.msg]) {
    const d = n && (n.message && n.message.documentMessage ? n.message.documentMessage : n)
    if (!d || d.fileName === undefined) continue
    const ext = path.extname(String(d.fileName)).toLowerCase(), mime = String(d.mimetype || '')
    if (['.html', '.htm', '.zip', '.txt'].includes(ext) || /text\/html|application\/(zip|x-zip)/.test(mime)) return { node: d, ext, name: String(d.fileName) }
  }
  return null
}
async function download(node) {
  const stream = await B.downloadContentFromMessage(node, 'document'), chunks = []
  let size = 0
  for await (const c of stream) { size += c.length; if (size > MAX_DOC) throw new Error('file lebih dari 10 MB'); chunks.push(c) }
  return Buffer.concat(chunks)
}

function filesFromZip(buf) {
  let fflate; try { fflate = require('fflate') } catch { throw new Error('modul fflate belum terpasang (jalankan: npm install)') }
  const raw = fflate.unzipSync(new Uint8Array(buf), { filter: (f) => f.originalSize <= MAX_DOC })
  let list = Object.entries(raw).map(([p, d]) => [p.replace(/\\/g, '/').replace(/^\.?\/+/, ''), d]).filter(([p, d]) => p && !p.endsWith('/') && d.length && !/(^|\/)(__MACOSX|\.git|node_modules)\//.test(p) && !/(^|\/)(\.DS_Store|Thumbs\.db)$/.test(p))
  if (list.some(([p]) => p.split('/').includes('..'))) throw new Error('isi ZIP tidak aman')
  const roots = new Set(list.map(([p]) => p.split('/')[0]))
  if (roots.size === 1 && list.every(([p]) => p.includes('/'))) list = list.map(([p, d]) => [p.slice(p.indexOf('/') + 1), d])
  if (!list.length) throw new Error('ZIP kosong')
  if (list.length > MAX_FILES) throw new Error(`terlalu banyak berkas (maks ${MAX_FILES})`)
  if (!list.some(([p]) => p.toLowerCase() === 'index.html')) {
    const htmls = list.filter(([p]) => /\.html?$/i.test(p) && !p.includes('/'))
    if (htmls.length === 1) list = list.map(([p, d]) => (p === htmls[0][0] ? ['index.html', d] : [p, d]))
    else throw new Error('ZIP harus berisi index.html di bagian atas')
  }
  return list.map(([file, d]) => ({ file, buf: Buffer.from(d) }))
}

async function gather(m, rest) {
  const doc = findDoc(m)
  if (doc) {
    const buf = await download(doc.node)
    if (doc.ext === '.zip' || /zip/.test(String(doc.node.mimetype || ''))) return { files: filesFromZip(buf), label: doc.name }
    const html = buf.toString('utf8')
    if (!looksHtml(html)) throw new Error('isi file itu tidak terlihat seperti HTML')
    return { files: [{ file: 'index.html', buf: Buffer.from(html, 'utf8') }], label: doc.name }
  }
  const code = unfence(rest) || unfence(m.quoted && m.quoted.text)
  if (!code) return null
  if (!looksHtml(code)) throw new Error('teks itu tidak terlihat seperti kode HTML')
  return { files: [{ file: 'index.html', buf: Buffer.from(code, 'utf8') }], label: 'kode HTML' }
}

async function deploy(name, files, creating) {
  const payload = { name, target: 'production', projectSettings: { framework: null }, files: files.map(f => ({ file: f.file, data: f.buf.toString('base64'), encoding: 'base64' })) }
  const { data: d } = await http('post', '/v13/deployments' + qs({ skipAutoDetectionConfirmation: 1 }), payload)
  let cur = d
  for (let i = 0; i < 30 && !['READY', 'ERROR', 'CANCELED'].includes(cur.readyState); i++) {
    await new Promise(r => setTimeout(r, 2000))
    try { cur = (await http('get', `/v13/deployments/${d.id}` + qs())).data } catch {}
  }
  if (cur.readyState === 'ERROR' || cur.readyState === 'CANCELED') throw new Error('Vercel gagal membangun situs (' + (cur.errorMessage || cur.readyState) + ')')
  if (creating) http('patch', `/v9/projects/${encodeURIComponent(name)}` + qs(), { ssoProtection: null }).catch(() => {})
  const aliases = (cur.alias || []).filter(a => /\.vercel\.app$/i.test(a))
  const alias = aliases.find(a => a.startsWith(name + '.')) || aliases.find(a => a.startsWith(name)) || aliases[0]
  return { url: 'https://' + (alias || cur.url || (name + '.vercel.app')), ready: cur.readyState === 'READY' }
}

const urlBtn = (u) => ({ name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: 'Buka Situs', url: u, merchant_url: u }) })
const copyBtn = (u) => ({ name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: 'Salin Tautan', id: 'copy_vercel', copy_code: u }) })

module.exports = {
  name: 'vercel', alias: ['hosting', 'hostweb', 'webhost', 'deployweb', 'html2web'],
  category: 'tools', cmds: ['vercel'], noLimit: true,
  desc: 'Hosting HTML / situs ZIP ke Vercel, hasilnya tautan .vercel.app (owner & premium)',
  run: async ({ sock, m, body, reply, prefix, isCreator, isPremium }) => {
    if (!isCreator && !isPremium) return reply('Fitur ini khusus owner dan premium.')
    if (!token()) return reply('Token Vercel belum diisi. Isi `apikey.vercel` di config.js.')
    const me = m.sender, raw = String(body || m.text || '').trim()
    const rest = raw.replace(/^\S+[ \t]*/, '').replace(/^\s*\n/, '')
    const head = (rest.match(/^\S+/) || [''])[0], low = head.toLowerCase()
    const db = readDb()

    if (low === 'list' || low === 'daftar') {
      const mine = Object.entries(db).filter(([, v]) => isCreator || v.owner === me)
      if (!mine.length) return reply('Belum ada situs yang kamu host. Coba .vercel <nama> <kode html>')
      const rows = mine.sort((a, b) => b[1].updated - a[1].updated).slice(0, 30).map(([n, v], i) => `${i + 1}. *${n}*\n   ${v.url}\n   ${new Date(v.updated).toLocaleDateString('id-ID', { timeZone: S.get('timezone'), day: 'numeric', month: 'short', year: 'numeric' })}${isCreator && v.owner !== me ? ' (milik @' + String(v.owner).split('@')[0] + ')' : ''}`)
      return sock.sendMessage(m.chat, { text: `${ST.B('SITUS VERCEL')}\n${LINE}\n${rows.join('\n')}\n${LINE}\n${prefix}vercel del <nama> untuk menghapus`, mentions: mine.map(([, v]) => v.owner) }, { quoted: m })
    }
    if (['del', 'hapus', 'delete', 'remove'].includes(low)) {
      const n = slug(rest.slice(head.length)); if (!n) return reply(`Tulis nama situsnya.\nContoh: ${prefix}vercel del tokoku`)
      const rec = db[n]
      if (!rec) return reply('Situs itu tidak ada di daftarmu.')
      if (rec.owner !== me && !isCreator) return reply('Itu bukan situs milikmu.')
      try { await http('delete', `/v9/projects/${encodeURIComponent(n)}` + qs()) } catch (e) { if (!(e.response && e.response.status === 404)) return reply('Gagal menghapus di Vercel: ' + errMsg(e)) }
      delete db[n]; writeDb(db)
      return reply(`Situs *${n}* dihapus dari Vercel.`)
    }

    let name = '', code = rest
    if (head && isName(head)) { name = slug(head); code = rest.slice(head.length) }
    const doc = findDoc(m)
    if (!code.trim() && !doc && !(m.quoted && m.quoted.text)) {
      return reply(`${ST.B('HOSTING VERCEL')}\n${LINE}\nHost halaman HTML-mu jadi tautan .vercel.app.\n\n${prefix}vercel <nama> <kode html>\nReply pesan berisi kode HTML + ${prefix}vercel <nama>\nKirim / reply file .html + ${prefix}vercel <nama>\nKirim / reply file .zip (index.html + aset) + ${prefix}vercel <nama>\n\n${prefix}vercel list : daftar situsmu\n${prefix}vercel del <nama> : hapus situs\n\nContoh:\n${prefix}vercel tokoku <h1>Halo dunia</h1>\n\n_Nama yang sama dipakai lagi = situs diperbarui, tautan tetap._`)
    }
    if (!name) name = 'xeryuu-' + Math.random().toString(36).slice(2, 8)
    if (name.length < 3) return reply('Nama situs minimal 3 karakter (huruf, angka, tanda minus).')
    if (busy.has(me)) return reply('Proses sebelumnya masih berjalan. Tunggu selesai dulu ya.')
    busy.add(me)
    const t0 = Date.now()
    try {
      const rec = db[name]
      if (rec && rec.owner !== me && !isCreator) return reply('Nama itu sudah dipakai orang lain. Pilih nama lain.')
      if (!rec && !isCreator) {
        let exists = false
        try { await http('get', `/v9/projects/${encodeURIComponent(name)}` + qs()); exists = true } catch (e) { if (!(e.response && e.response.status === 404)) throw e }
        if (exists) return reply('Nama itu sudah terpakai di akun Vercel. Pilih nama lain.')
      }
      const src = await gather(m, code)
      if (!src) return reply('Kode HTML-nya tidak ditemukan. Tulis setelah nama, atau reply pesan / file-nya.')
      const total = src.files.reduce((n, f) => n + f.buf.length, 0)
      if (total > MAX_TOTAL) return reply('Ukuran situs melebihi 20 MB.')
      await reply(`Mengunggah *${name}* ke Vercel (${src.files.length} berkas, ${kb(total)})...`)
      const res = await deploy(name, src.files, !rec)
      const db2 = readDb(); db2[name] = { owner: rec ? rec.owner : me, url: res.url, created: rec ? rec.created : Date.now(), updated: Date.now(), files: src.files.length }; writeDb(db2)
      const secs = Math.max(1, Math.round((Date.now() - t0) / 1000))
      const body = `${ST.B('SITUS ONLINE')}\n${LINE}\n${ST.B('Nama')}    : ${name}\n${ST.B('Tautan')}  : ${res.url}\n${ST.B('Status')}  : ${rec ? 'diperbarui' : 'baru dibuat'}${res.ready ? '' : ' (masih memproses)'}\n${ST.B('Sumber')}  : ${src.label}\n${ST.B('Berkas')}  : ${src.files.length} (${kb(total)})\n${ST.B('Waktu')}   : ${secs} detik\n${LINE}\n_Tautan bisa belum langsung terbuka, tunggu beberapa detik._`
      try { await ui.sendInteractive(sock, m, null, body, global.settingsDefault.botname, [urlBtn(res.url), copyBtn(res.url)]) } catch (e) { console.log('[vercel tombol]', e.message); await reply(body) }
    } catch (e) {
      console.log('[vercel]', errMsg(e))
      reply('Gagal hosting ke Vercel: ' + errMsg(e))
    } finally { busy.delete(me) }
  },
  _t: { slug, isName, looksHtml, unfence, filesFromZip, findDoc },
}
