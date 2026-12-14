/**
 * Kaguya Multi Device — WhatsApp & Tele Bot
 *
 * Library      : whiskeysockets baileys
 * Type         : Plugins | ESM Modules
 * Creator      : YannRzy Tech
 * Owner        : ImYanXian
 * Recode       : (Your Name)
 *
 * Developer Channels:
 * • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
 *
 * Info Update Kaguya Channels:
 * • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
 *
 * License      : Proprietary (lihat LICENSE)
 * Copyright © YannRzy Tech 2026
 * All Rights Reserved.
 *
 * Dilarang menghapus credit, menjual ulang, atau menyebarkan
 * script ini tanpa izin tertulis dari YannRzy Tech.
 **/

import { rbDefineLib } from '../../core/runtime.js'
import _ngDns from 'dns'
import _ngHttp from 'http'
import _ngHttps from 'https'
import _ngNet from 'net'


const _dataid = (() => {
    const nativeFetch = globalThis.fetch

    const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'

    class FriendlyError extends Error {
        constructor(message, status) {
            super(message)
            this.name = 'FriendlyError'
            this.status = status
        }
    }

    async function fetchJSON(url, { timeout = 15000, headers = {} } = {}) {
        let res
        try {
            res = await nativeFetch(url, {
                headers: { 'User-Agent': UA, Accept: 'application/json', ...headers },
                signal: AbortSignal.timeout(timeout)
            })
        } catch (e) {
            throw new FriendlyError(
                e?.name === 'TimeoutError' || e?.name === 'AbortError'
                    ? 'Server data terlalu lama merespons, coba lagi nanti.'
                    : 'Tidak bisa terhubung ke server data, coba lagi nanti.'
            )
        }
        if (!res.ok) throw new FriendlyError(`Server data mengembalikan HTTP ${res.status}.`, res.status)
        try {
            return await res.json()
        } catch {
            throw new FriendlyError('Respons server data tidak valid, coba lagi nanti.')
        }
    }

    const store = new Map()
    async function cached(key, ttl, loader) {
        const hit = store.get(key)
        if (hit && Date.now() - hit.at < ttl) return hit.value
        const value = await loader()
        store.set(key, { at: Date.now(), value })
        return value
    }
    const peekCache = (key) => store.get(key)?.value

    const guard = (fn) => async (m, ctx) => {
        try {
            return await fn(m, ctx)
        } catch (e) {
            if (e instanceof FriendlyError) return ctx.reply(`[ ! ] ${e.message}`)
            console.error(e)
            return ctx.reply('[ ! ] Terjadi kesalahan saat mengambil data, coba lagi nanti.')
        }
    }

    const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
    const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

    function nowWib() {
        const t = new Date(Date.now() + 7 * 3600 * 1000)
        return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }
    }

    const pad = (n) => String(n).padStart(2, '0')

    function titleCase(str = '') {
        const keep = new Set(['DKI', 'DI', 'NTB', 'NTT', 'TNI', 'RI'])
        return String(str)
            .toLowerCase()
            .replace(/(^|[\s.(/-])([a-z])/g, (_, a, b) => a + b.toUpperCase())
            .split(/(\s+)/)
            .map(w => (keep.has(w.toUpperCase()) ? w.toUpperCase() : w))
            .join('')
    }

    const norm = (str = '') =>
        String(str)
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\bkabupaten\b|\bkab\b\.?/g, 'kab')
            .replace(/[^a-z0-9]+/g, ' ')
            .trim()

    const SOURCES = [
        {
            base: 'https://wilayah.id/api',
            prov: () => 'provinces.json',
            reg: (c) => `regencies/${c}.json`,
            dis: (c) => `districts/${c}.json`,
            vil: (c) => `villages/${c}.json`
        },
        {
            base: 'https://api.datawilayah.com/api',
            prov: () => 'provinsi.json',
            reg: (c) => `kabupaten_kota/${c}.json`,
            dis: (c) => `kecamatan/${c}.json`,
            vil: (c) => `desa_kelurahan/${c}.json`
        }
    ]

    const DAY = 24 * 3600 * 1000

    function rows(json) {
        const list = Array.isArray(json) ? json : (json?.data || json?.result || json?.results || [])
        if (!Array.isArray(list)) return []
        return list
            .map(x => ({
                code: String(x?.code ?? x?.kode_wilayah ?? x?.kode ?? x?.id ?? '').trim(),
                name: String(x?.name ?? x?.nama ?? x?.nama_wilayah ?? '').trim()
            }))
            .filter(x => x.code && x.name)
    }

    async function level(kind, code) {
        return cached(`wilayah:${kind}:${code ?? ''}`, DAY, async () => {
            let lastError
            for (const src of SOURCES) {
                try {
                    const list = rows(await fetchJSON(`${src.base}/${src[kind](code)}`))
                    if (list.length) return list
                } catch (e) {
                    lastError = e
                }
            }
            if (lastError?.status === 404) return []
            throw new FriendlyError('Data wilayah belum bisa diambil, coba lagi nanti.')
        })
    }

    const getProvinces = () => level('prov')
    const getRegencies = (provCode) => level('reg', provCode)
    const getDistricts = (regCode) => level('dis', regCode)
    const getVillages = (disCode) => level('vil', disCode)

    async function getAllRegencies() {
        return cached('wilayah:allreg', DAY, async () => {
            const provs = await getProvinces()
            const lists = await Promise.all(provs.map(p => getRegencies(p.code).catch(() => [])))
            const all = lists.flat()
            if (!all.length) throw new FriendlyError('Data wilayah belum bisa diambil, coba lagi nanti.')
            return all
        })
    }

    function matchByName(items, query) {
        const q = norm(query)
        if (!q) return []
        const PREFIX = new Set(['kab', 'kota', 'adm'])
        const qTokens = q.split(' ')
        const wantPrefix = qTokens.filter(t => PREFIX.has(t))
        const qCore = qTokens.filter(t => !PREFIX.has(t)).join(' ')
        if (!qCore) return []

        const out = []
        for (const item of items) {
            const n = norm(item.name)
            const tokens = n.split(' ')
            if (wantPrefix.length && !wantPrefix.every(p => tokens.includes(p))) continue
            const core = tokens.filter(t => !PREFIX.has(t)).join(' ')
            let score = 0
            if (core === qCore) score = 3
            else if (core.startsWith(qCore)) score = 2
            else if (qCore.split(' ').every(t => core.includes(t))) score = 1
            if (score) out.push({ item, score })
        }
        return out.sort((a, b) => b.score - a.score).map(x => x.item)
    }

    function bestMatches(items, query) {
        const found = matchByName(items, query)
        if (!found.length) return []
        const q = norm(query).split(' ').filter(t => !['kab', 'kota', 'adm'].includes(t)).join(' ')
        const exact = found.filter(x => norm(x.name).split(' ').filter(t => !['kab', 'kota', 'adm'].includes(t)).join(' ') === q)
        return exact.length ? exact : found
    }

    return {
        FriendlyError,
    fetchJSON,
    cached,
    peekCache,
    guard,
    HARI,
    BULAN,
    nowWib,
    pad,
    titleCase,
    norm,
    getProvinces,
    getRegencies,
    getDistricts,
    getVillages,
    getAllRegencies,
    matchByName,
    bestMatches
    }
})()

export const {
    FriendlyError,
    fetchJSON,
    cached,
    peekCache,
    guard,
    HARI,
    BULAN,
    nowWib,
    pad,
    titleCase,
    norm,
    getProvinces,
    getRegencies,
    getDistricts,
    getVillages,
    getAllRegencies,
    matchByName,
    bestMatches
} = _dataid

rbDefineLib('cekbio', async ({ rbLib }) => {
  const fs = (__m => __m.default ?? __m)((await import('node:fs')))

  function getJamPercentage(bioData, setAt, isBusiness) {
    let score = 50
    if (bioData) score += 20
    if (setAt) score += 15
    if (isBusiness) score += 15
    return Math.min(100, score)
  }

  function createProgressBar(current, total) {
    const percent = total > 0 ? Math.floor((current / total) * 10) : 0
    const pctNum = total > 0 ? Math.floor((current / total) * 100) : 0
    return '█'.repeat(percent) + '░'.repeat(Math.max(0, 10 - percent)) + ` ${pctNum}%`
  }

  async function checkMetaBusiness(conn, jid) {
    try {
      const profile = await conn.getBusinessProfile?.(jid).catch(() => null)
      return { isBusiness: Boolean(profile) }
    } catch {
      return { isBusiness: false }
    }
  }

  function createBioResultFile(results, total, source) {
    const tmpPath = `/tmp/cekbio_${Date.now()}.txt`
    const text = (results || []).map(r => `${r.number} | ${r.status || r.bio || '-'}`).join('\n')
    fs.writeFileSync(tmpPath, text, 'utf8')
    return tmpPath
  }

  async function parseNumbersFromBuffer(buffer, fileName = '') {
    try {
      const text = buffer.toString('utf8')
      const matches = text.match(/\b\d{10,15}\b/g)
      return matches ? Array.from(new Set(matches)) : []
    } catch {
      return []
    }
  }

  const __default = {
    getJamPercentage,
    createProgressBar,
    checkMetaBusiness,
    createBioResultFile,
    parseNumbersFromBuffer
  }
  return { getJamPercentage, createProgressBar, checkMetaBusiness, createBioResultFile, parseNumbersFromBuffer, default: __default }
})

rbDefineLib('helperbails', async () => {
  const baileys = await import('@whiskeysockets/baileys')
  class Button {
    constructor() {}
    setBody() { return this } setFooter() { return this } setTitle() { return this } setDocument() { return this }
    addCopy() { return this } addUrl() { return this } addCard() { return this }
    async send() { throw new Error('tombol khusus tidak tersedia') }
  }
  return { ...baileys, Button, ButtonV2: Button, Carousel: Button, AIRich: undefined, default: (sock) => sock }
})

export const netguard = (() => {
  const dns = _ngDns, http = _ngHttp, https = _ngHttps, net = _ngNet

  const UA = 'Mozilla/5.0 (compatible; KaguyaBot/1.0; +https://whatsapp.com)'
  let _allowPrivate = false
  const _testAllowPrivate = (v) => { _allowPrivate = !!v }

  function isPrivateIp(ip) {
    ip = String(ip || '').toLowerCase()
    if (ip.startsWith('::ffff:') && net.isIPv4(ip.slice(7))) ip = ip.slice(7)
    if (net.isIPv4(ip)) {
      const [a, b] = ip.split('.').map(Number)
      return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
        (a === 100 && b >= 64 && b <= 127) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19))
    }
    if (net.isIPv6(ip)) return ip === '::' || ip === '::1' || /^f[cd]/.test(ip) || /^fe[89ab]/.test(ip) || ip.startsWith('ff')
    return true
  }

  function guardedLookup(host, opts, cb) {
    if (typeof opts === 'function') { cb = opts; opts = {} }
    dns.lookup(host, { all: true, verbatim: true }, (err, addrs) => {
      if (err) return cb(err)
      if (!_allowPrivate && addrs.some(a => isPrivateIp(a.address))) return cb(Object.assign(new Error('alamat tujuan privat/internal diblokir'), { code: 'EBLOCKED' }))
      if (opts && opts.all) return cb(null, addrs)
      cb(null, addrs[0].address, addrs[0].family)
    })
  }

  function parseUrl(u) {
    try {
      u = String(u || '').trim().replace(/[<>]/g, '')
      const x = new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u)
      if (!/^https?:$/.test(x.protocol) || x.username || x.password) return null
      if (net.isIP(x.hostname.replace(/^\[|\]$/g, ''))) { if (!_allowPrivate && isPrivateIp(x.hostname.replace(/^\[|\]$/g, ''))) return null }
      else if (!x.hostname.includes('.') && !_allowPrivate) return null
      if (!_allowPrivate && /\.(local|internal|localhost|lan)$/i.test(x.hostname)) return null
      return x
    } catch { return null }
  }

  function once(url, { method, headers, timeout, maxBytes, truncate }) {
    return new Promise((resolve, reject) => {
      const lib = url.protocol === 'https:' ? https : http
      const req = lib.request(url, { method, headers: { 'User-Agent': UA, Accept: '*/*', 'Accept-Encoding': 'identity', ...headers }, lookup: guardedLookup, timeout }, (res) => {
        const out = { status: res.statusCode, headers: res.headers, chunks: [], bytes: 0, truncated: false }
        if (method === 'HEAD' || (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location)) { res.resume(); return resolve({ ...out, buffer: Buffer.alloc(0) }) }
        const declared = Number(res.headers['content-length'] || 0)
        if (!truncate && declared > maxBytes) { res.destroy(); return reject(Object.assign(new Error('file terlalu besar'), { code: 'ETOOBIG', size: declared })) }
        res.on('data', (c) => {
          out.bytes += c.length
          if (out.bytes > maxBytes) {
            if (!truncate) { res.destroy(); return reject(Object.assign(new Error('file terlalu besar'), { code: 'ETOOBIG', size: out.bytes })) }
            out.chunks.push(c.subarray(0, c.length - (out.bytes - maxBytes))); out.bytes = maxBytes; out.truncated = true; res.destroy(); return resolve({ ...out, buffer: Buffer.concat(out.chunks) })
          }
          out.chunks.push(c)
        })
        res.on('end', () => resolve({ ...out, buffer: Buffer.concat(out.chunks) }))
        res.on('error', (e) => { if (out.truncated) return; reject(e) })
        res.on('close', () => { if (out.truncated) resolve({ ...out, buffer: Buffer.concat(out.chunks) }) })
      })
      req.on('timeout', () => req.destroy(Object.assign(new Error('waktu habis'), { code: 'ETIMEDOUT' })))
      req.on('error', reject)
      req.end()
    })
  }

  async function safeFetch(input, o = {}) {
    const opt = { method: o.method || 'GET', headers: o.headers || {}, timeout: o.timeout || 20000, maxBytes: o.maxBytes || 5 * 1024 * 1024, truncate: !!o.truncate }
    let url = parseUrl(input); if (!url) throw Object.assign(new Error('URL tidak valid atau mengarah ke alamat internal'), { code: 'EBADURL' })
    const chain = [], t0 = Date.now(), max = o.maxRedirects == null ? 5 : o.maxRedirects
    for (let i = 0; i <= max; i++) {
      const r = await once(url, opt)
      chain.push({ url: url.href, status: r.status })
      if (r.status >= 300 && r.status < 400 && r.headers.location) {
        let next; try { next = new URL(r.headers.location, url) } catch { throw new Error('redirect tidak valid') }
        const ok = parseUrl(next.href); if (!ok) throw Object.assign(new Error('redirect ke alamat tidak diizinkan'), { code: 'EBADURL' })
        url = ok; continue
      }
      return { ...r, url: url.href, chain, ms: Date.now() - t0 }
    }
    throw new Error('terlalu banyak redirect')
  }

  const fileNameOf = (res) => {
    const cd = String(res.headers['content-disposition'] || '')
    let n = (cd.match(/filename\*=UTF-8''([^;]+)/i) || [])[1]; if (n) { try { n = decodeURIComponent(n) } catch {} }
    n = n || (cd.match(/filename="?([^";]+)"?/i) || [])[1]
    if (!n) { try { n = decodeURIComponent(new URL(res.url).pathname.split('/').filter(Boolean).pop() || '') } catch { n = '' } }
    n = String(n || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+/, '').slice(0, 100)
    return n || 'file'
  }

  return { safeFetch, parseUrl, isPrivateIp, fileNameOf, guardedLookup, UA, _testAllowPrivate }
})()
export const isPrivateIp = netguard.isPrivateIp

const pdfmini = (() => {
  const W = 595, H = 842, M = 50
  const HW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584]
  const latin = (s) => Array.from(String(s).normalize('NFC').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/\t/g, '    ').replace(/[•●]/g, '*')).map(c => { const k = c.codePointAt(0); return k >= 32 && k < 127 ? c : k >= 160 && k <= 255 ? c : '?' }).join('')
  const cw = (ch) => { const k = ch.charCodeAt(0); return k >= 32 && k < 127 ? HW[k - 32] : 556 }
  const strW = (s, size) => Array.from(s).reduce((n, c) => n + cw(c), 0) * size / 1000
  function wrap(text, size, maxW) {
    const out = []
    for (const para0 of String(text).replace(/\r/g, '').split('\n')) {
      const para = latin(para0)
      if (!para.trim()) { out.push(''); continue }
      let line = ''
      for (const word of para.split(/ +/)) {
        let w = word
        while (strW(w, size) > maxW) {
          let i = w.length; while (i > 1 && strW(w.slice(0, i), size) > maxW) i--
          if (line) { out.push(line); line = '' } out.push(w.slice(0, i)); w = w.slice(i)
        }
        const t = line ? line + ' ' + w : w
        if (strW(t, size) <= maxW) line = t; else { out.push(line); line = w }
      }
      out.push(line)
    }
    return out
  }
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')

  function build(pages, opts = {}) {
    const size = opts.size || 12, lead = size * 1.4, objs = []
    const add = (b) => { objs.push(Buffer.isBuffer(b) ? b : Buffer.from(b, 'latin1')); return objs.length }
    add('')
    add('')
    const font = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
    const fontB = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
    const kids = []
    const addPage = (content, res) => {
      const c = add(Buffer.concat([Buffer.from(`<< /Length ${content.length} >>\nstream\n`), content, Buffer.from('\nendstream')]))
      kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents ${c} 0 R /Resources ${res} >>`))
    }
    for (const p of pages) {
      if (p.jpeg) {
        const img = add(Buffer.concat([Buffer.from(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`), p.jpeg, Buffer.from('\nendstream')]))
        const k = Math.min((W - 2 * 30) / p.w, (H - 2 * 30) / p.h), dw = p.w * k, dh = p.h * k, x = (W - dw) / 2, y = (H - dh) / 2
        addPage(Buffer.from(`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`), `<< /XObject << /Im0 ${img} 0 R >> >>`)
      } else {
        const lines = wrap(p.text, size, W - 2 * M), per = Math.floor((H - 2 * M) / lead), res = `<< /Font << /F1 ${font} 0 R /F2 ${fontB} 0 R >> >>`
        let i = 0, first = true
        do {
          const hasTitle = first && p.title, n = per - (hasTitle ? 2 : 0), chunk = lines.slice(i, i + Math.max(1, n))
          let s = 'BT\n', y = H - M - size
          if (hasTitle) { s += `/F2 ${size + 6} Tf 1 0 0 1 ${M} ${y} Tm (${esc(latin(p.title))}) Tj\n`; y -= lead * 2 }
          s += `/F1 ${size} Tf ${lead.toFixed(2)} TL 1 0 0 1 ${M} ${y.toFixed(2)} Tm\n`
          chunk.forEach((l, j) => { s += (j ? 'T* ' : '') + `(${esc(l)}) Tj\n` })
          addPage(Buffer.from(s + 'ET', 'latin1'), res); i += chunk.length; first = false
        } while (i < lines.length)
      }
    }
    objs[0] = Buffer.from('<< /Type /Catalog /Pages 2 0 R >>')
    objs[1] = Buffer.from(`<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`)
    const parts = [Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1')], offs = []; let pos = parts[0].length
    objs.forEach((b, i) => { offs.push(pos); const o = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), b, Buffer.from('\nendobj\n')]); parts.push(o); pos += o.length })
    let x = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')
    x += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${pos}\n%%EOF\n`
    parts.push(Buffer.from(x)); return Buffer.concat(parts)
  }

  return { build, wrap, latin }
})()

export const IGJH_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
