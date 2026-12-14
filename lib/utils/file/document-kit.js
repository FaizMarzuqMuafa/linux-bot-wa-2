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

import { require } from './zip.js'
import { reactTo } from './config-media.js'
import { dokGetMedia, du, ffm } from './convert-media.js'


const __pool = (() => {

const userOf = (s) => String(s || '').split('@')[0].split(':')[0]

const MAX_ITEMS = 20
const MAX_BYTES = 80 * 1024 * 1024
const TTL = 60 * 60 * 1000
const pools = new Map()

function sweep() {
  const now = Date.now()
  for (const [k, v] of pools) if (now - v.at > TTL) pools.delete(k)
}
const key = (sender) => userOf(sender)

const pool = {
  list(sender) {
    sweep()
    return pools.get(key(sender))?.items || []
  },
  add(sender, item) {
    sweep()
    const k = key(sender)
    const p = pools.get(k) || { items: [], at: Date.now() }
    if (p.items.length >= MAX_ITEMS) throw Object.assign(new Error('penuh'), { userMessage: `Keranjang penuh (maks ${MAX_ITEMS} file). Olah dulu atau kosongkan dengan .kumpul reset` })
    if (p.items.reduce((s, i) => s + i.buffer.length, 0) + item.buffer.length > MAX_BYTES) throw Object.assign(new Error('besar'), { userMessage: 'Total ukuran keranjang melebihi 80 MB.' })
    p.items.push(item)
    p.at = Date.now()
    pools.set(k, p)
    return p.items.length
  },
  remove(sender, n) {
    const p = pools.get(key(sender))
    if (!p || n < 1 || n > p.items.length) return false
    p.items.splice(n - 1, 1)
    return true
  },
  clear(sender) {
    pools.delete(key(sender))
  }
}

return { pool, MAX_ITEMS }

})()
export const pool = __pool.pool

export const kit = (() => {
  const getMedia = dokGetMedia

const MB = 1024 * 1024
const LIMITS = { image: 15 * MB, audio: 30 * MB, video: 60 * MB }

let running = 0
const waiting = []
async function queue(fn, max = 2) {
  if (running >= max) await new Promise((r) => waiting.push(r))
  running++
  try {
    return await fn()
  } finally {
    running--
    const next = waiting.shift()
    if (next) next()
  }
}

const IMG_TYPES = ['imageMessage', 'stickerMessage', 'documentMessage']
async function getImage(sock, msg) {
  const m = await getMedia(sock, msg, IMG_TYPES)
  if (!m) return null
  const mime = String(m.info?.mimetype || '')
  if (m.type === 'documentMessage' && !/^image\//i.test(mime)) return null
  if (m.buffer.length > LIMITS.image) throw new Error(`Gambar terlalu besar (maks ${LIMITS.image / MB} MB).`)
  return m
}
async function getAudio(sock, msg) {
  const m = await getMedia(sock, msg, ['audioMessage', 'videoMessage', 'documentMessage'])
  if (!m) return null
  const mime = String(m.info?.mimetype || '')
  if (m.type === 'documentMessage' && !/^(audio|video)\//i.test(mime)) return null
  if (m.buffer.length > LIMITS.audio * 2) throw new Error(`File terlalu besar (maks ${LIMITS.audio * 2 / MB} MB).`)
  return m
}
async function getVideo(sock, msg) {
  const m = await getMedia(sock, msg, ['videoMessage', 'documentMessage'])
  if (!m) return null
  const mime = String(m.info?.mimetype || '')
  if (m.type === 'documentMessage' && !/^video\//i.test(mime)) return null
  if (m.buffer.length > LIMITS.video) throw new Error(`Video terlalu besar (maks ${LIMITS.video / MB} MB).`)
  return m
}

function probe(buffer) {
  const fs = require('fs')
  const os = require('os')
  const path = require('path')
  const { spawn } = require('child_process')
  const f = path.join(os.tmpdir(), `kit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.in`)
  fs.writeFileSync(f, buffer)
  return new Promise((resolve) => {
    const p = spawn('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', f])
    let out = ''
    p.stdout.on('data', (d) => (out += d))
    p.on('error', () => resolve(null))
    p.on('close', () => {
      fs.rmSync(f, { force: true })
      try {
        const j = JSON.parse(out)
        const v = (j.streams || []).find((s) => s.codec_type === 'video')
        const a = (j.streams || []).find((s) => s.codec_type === 'audio')
        const fr = v?.avg_frame_rate && v.avg_frame_rate.includes('/') ? v.avg_frame_rate.split('/').map(Number) : null
        resolve({
          duration: parseFloat(j.format?.duration) || parseFloat(v?.duration) || parseFloat(a?.duration) || 0,
          bitrate: parseInt(j.format?.bit_rate, 10) || 0,
          size: parseInt(j.format?.size, 10) || buffer.length,
          format: j.format?.format_long_name || j.format?.format_name || '',
          video: v ? { codec: v.codec_name, width: v.width, height: v.height, fps: fr && fr[1] ? Math.round((fr[0] / fr[1]) * 100) / 100 : 0 } : null,
          audio: a ? { codec: a.codec_name, rate: parseInt(a.sample_rate, 10) || 44100, channels: a.channels, bitrate: parseInt(a.bit_rate, 10) || 0 } : null
        })
      } catch {
        resolve(null)
      }
    })
  })
}

function parseTime(s) {
  s = String(s || '').trim().toLowerCase()
  if (!s) return null
  let m = s.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+(?:\.\d+)?)s?)?$/)
  if (m && /[hms]/.test(s)) return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0)
  m = s.match(/^(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)$/)
  if (m) return Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3])
  m = s.match(/^(\d+(?:[.,]\d+)?)$/)
  return m ? Number(m[1].replace(',', '.')) : null
}
const fmtTime = (sec) => {
  sec = Math.max(0, Math.round(sec))
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`
}
const fmtSize = (b) => (b >= MB ? `${(b / MB).toFixed(2)} MB` : `${(b / 1024).toFixed(1)} KB`)

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const numArg = (v, def, lo, hi) => {
  const n = Number(String(v ?? '').replace(',', '.'))
  return Number.isFinite(n) && String(v ?? '').trim() !== '' ? clamp(n, lo, hi) : def
}

const sendImage = (sock, from, msg, image, caption = '') => sock.sendMessage(from, { image, caption }, { quoted: msg })
const sendVideo = (sock, from, msg, video, caption = '', gif = false) => sock.sendMessage(from, { video, caption, ...(gif ? { gifPlayback: true } : {}) }, { quoted: msg })
const sendAudio = (sock, from, msg, audio, ptt = false) =>
  sock.sendMessage(from, ptt ? { audio, mimetype: 'audio/ogg; codecs=opus', ptt: true } : { audio, mimetype: 'audio/mpeg' }, { quoted: msg })

const explain = (err) => (err && ['nff', 'timeout'].includes(err.message) ? ffm.explain(err) : err && /terlalu besar/.test(err.message) ? err.message : 'Gagal memproses file. Pastikan formatnya benar.')

const rest = (body) => String(body || '').replace(/^\S+[ \t]*/, '')

return { MB, LIMITS, queue, getImage, getAudio, getVideo, probe, parseTime, fmtTime, fmtSize, clamp, numArg, sendImage, sendVideo, sendAudio, explain, rest, ffm }

})()

export const pdfdoc = (() => {

const MAP = { '“': '"', '”': '"', '‘': "'", '’': "'", '–': '-', '—': '-', '…': '...', '•': '-', '×': 'x', '→': '->', '₹': 'Rp', ' ': ' ' }
const safe = (t) => String(t ?? '').replace(/[“”‘’–—…•×→ ]/g, (c) => MAP[c]).replace(/[^\x09\x0a\x20-\x7e\xa0-\xff]/g, '')

async function create() {
  const { PDFDocument, StandardFonts, rgb } = require('pdf-lib')
  const doc = await PDFDocument.create()
  const F = { r: await doc.embedFont(StandardFonts.Helvetica), b: await doc.embedFont(StandardFonts.HelveticaBold), i: await doc.embedFont(StandardFonts.HelveticaOblique), bi: await doc.embedFont(StandardFonts.HelveticaBoldOblique) }
  return { doc, F, rgb }
}
const hex = (rgb, h) => { const n = parseInt(h.replace('#', ''), 16); return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255) }

function wrap(font, size, maxW, text) {
  const lines = []
  for (const para of safe(text).split('\n')) {
    let cur = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const t = cur ? `${cur} ${word}` : word
      if (font.widthOfTextAtSize(t, size) <= maxW) cur = t
      else {
        if (cur) lines.push(cur)
        cur = word
        while (font.widthOfTextAtSize(cur, size) > maxW && cur.length > 1) {
          let k = cur.length - 1
          while (k > 1 && font.widthOfTextAtSize(cur.slice(0, k), size) > maxW) k--
          lines.push(cur.slice(0, k))
          cur = cur.slice(k)
        }
      }
    }
    lines.push(cur)
  }
  return lines
}

class Pen {
  constructor(ctx, { w = 595.28, h = 841.89, left = 60, right = 60, top = 60, bottom = 60 } = {}) {
    Object.assign(this, ctx, { W: w, H: h, left, right, top, bottom })
    this.newPage()
  }
  newPage() {
    this.page = this.doc.addPage([this.W, this.H])
    this.y = this.H - this.top
    return this.page
  }
  get width() { return this.W - this.left - this.right }
  need(h) { if (this.y - h < this.bottom) this.newPage() }
  gap(n = 8) { this.y -= n }
  text(str, { size = 11, font = 'r', color = '#111111', align = 'left', x = this.left, width = this.width, lh = 1.4, after = 0 } = {}) {
    const f = this.F[font]
    const lines = wrap(f, size, width, str)
    for (const ln of lines) {
      this.need(size * lh)
      const tw = f.widthOfTextAtSize(ln, size)
      const px = align === 'center' ? x + (width - tw) / 2 : align === 'right' ? x + width - tw : x
      this.page.drawText(ln, { x: px, y: this.y - size, size, font: f, color: hex(this.rgb, color) })
      this.y -= size * lh
    }
    this.y -= after
    return lines.length
  }
  line(color = '#cccccc', t = 0.8, gapAfter = 8) {
    this.page.drawLine({ start: { x: this.left, y: this.y }, end: { x: this.W - this.right, y: this.y }, thickness: t, color: hex(this.rgb, color) })
    this.y -= gapAfter
  }
  rect(x, y, w, h, color, opts = {}) { this.page.drawRectangle({ x, y, width: w, height: h, color: color ? hex(this.rgb, color) : undefined, borderColor: opts.border ? hex(this.rgb, opts.border) : undefined, borderWidth: opts.bw || 0 }) }
  row(cols, { size = 10, pad = 6, bg, minH = 0, border } = {}) {
    const cells = cols.map((c) => ({ ...c, lines: wrap(this.F[c.font || 'r'], size, c.w - pad * 2, c.text) }))
    const h = Math.max(minH, ...cells.map((c) => c.lines.length * size * 1.35 + pad * 2))
    this.need(h)
    let x = this.left
    const top = this.y
    for (const c of cells) {
      if (bg) this.rect(x, top - h, c.w, h, bg)
      if (border) this.rect(x, top - h, c.w, h, null, { border, bw: 0.6 })
      let ty = top - pad
      for (const ln of c.lines) {
        const f = this.F[c.font || 'r']
        const tw = f.widthOfTextAtSize(ln, size)
        const px = c.align === 'right' ? x + c.w - pad - tw : c.align === 'center' ? x + (c.w - tw) / 2 : x + pad
        this.page.drawText(ln, { x: px, y: ty - size, size, font: f, color: hex(this.rgb, c.color || '#111111') })
        ty -= size * 1.35
      }
      x += c.w
    }
    this.y = top - h
    return h
  }
  async save() { return Buffer.from(await this.doc.save()) }
}

return { create, Pen, safe, wrap, hex }

})()

export const numwords = (() => {
const S = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']
function say(n) {
  n = Math.floor(n)
  if (n < 12) return S[n]
  if (n < 20) return `${say(n - 10)} belas`
  if (n < 100) return `${S[Math.floor(n / 10)]} puluh${n % 10 ? ` ${S[n % 10]}` : ''}`
  if (n < 200) return `seratus${n - 100 ? ` ${say(n - 100)}` : ''}`
  if (n < 1000) return `${S[Math.floor(n / 100)]} ratus${n % 100 ? ` ${say(n % 100)}` : ''}`
  if (n < 2000) return `seribu${n - 1000 ? ` ${say(n - 1000)}` : ''}`
  if (n < 1e6) return `${say(Math.floor(n / 1000))} ribu${n % 1000 ? ` ${say(n % 1000)}` : ''}`
  for (const [v, w] of [[1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta']]) if (n >= v) return `${say(Math.floor(n / v))} ${w}${n % v ? ` ${say(n % v)}` : ''}`
  return ''
}
const terbilang = (n) => (Math.floor(n) === 0 ? 'nol' : say(Math.abs(Math.floor(n))))
return { terbilang }

})()

export const uitext = (() => {
const line = '──────────────────────'

function panel(title, sections = [], { intro, tip } = {}) {
  const out = [`> ―――《 ❝ ${title} ❞ 》―――`]
  if (intro) out.push(...[].concat(intro).map((l) => `> ${l}`))
  for (const s of sections.filter((x) => x && x.lines && x.lines.length)) {
    out.push('')
    if (s.head) out.push(`> [ ${s.head} ]`)
    for (const l of s.lines) out.push(s.plain ? `> ${l}` : `> ${s.bullet || '➥'} ${l}`)
  }
  if (tip) out.push('', `> ${line}`, `> ${tip}`)
  return out.join('\n')
}

const rp = (n) => `Rp${Math.round(n).toLocaleString('id-ID')}`
const num = (n, d = 2) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: d })

const UNIT = { k: 1e3, rb: 1e3, ribu: 1e3, jt: 1e6, juta: 1e6, m: 1e9, miliar: 1e9, t: 1e12, triliun: 1e12 }
function parseMoney(raw) {
  let s = String(raw ?? '').toLowerCase().replace(/rp\.?/g, '').replace(/\s+/g, '')
  const m = s.match(/^([\d.,]+)(k|rb|ribu|jt|juta|m|miliar|t|triliun)?$/)
  if (!m) return null
  let n = m[1]
  if (/^\d{1,3}(\.\d{3})+$/.test(n)) n = n.replace(/\./g, '')
  else if (/^\d{1,3}(,\d{3})+$/.test(n)) n = n.replace(/,/g, '')
  else n = n.replace(',', '.')
  const v = Number(n) * (UNIT[m[2]] || 1)
  return Number.isFinite(v) && v >= 0 ? v : null
}

const parseNum = (raw) => {
  const v = Number(String(raw ?? '').replace(',', '.'))
  return Number.isFinite(v) ? v : null
}

return { line, panel, rp, num, parseMoney, parseNum }

})()

export const io = {
    async blurFit(b, W, H) {
        const sharp = require('sharp')
        const n = await sharp(b).rotate().resize({ width: 3000, height: 3000, fit: 'inside', withoutEnlargement: true }).toBuffer()
        const bg = await sharp(n).resize(W, H, { fit: 'cover' }).blur(40).modulate({ brightness: 0.75 }).toBuffer()
        const fg = await sharp(n).resize(W, H, { fit: 'inside' }).toBuffer()
        const fm = await sharp(fg).metadata()
        return sharp(bg).composite([{ input: fg, left: Math.floor((W - fm.width) / 2), top: Math.floor((H - fm.height) / 2) }]).jpeg({ quality: 92 }).toBuffer()
    }
}

export function dokumenMulti({ name, specs, alias = {} }) {
    const NEED = { image: 'gambar/stiker', audio: 'audio/VN/video', video: 'video', file: 'file/dokumen', pdf: 'file PDF' }
    const getPdf = async (sock, msg) => {
        const f = await du.getFile(sock, msg)
        if (f && f.sniff.kind !== 'pdf') throw Object.assign(new Error('bukan pdf'), { userMessage: 'File itu bukan PDF.' })
        return f
    }
    const GET = { image: kit.getImage, audio: kit.getAudio, video: kit.getVideo, file: du.getFile, pdf: getPdf }

    const handler = async (m, ctx) => {
        const { sock, text = '', prefix, command, reply, sender, isOwner, isAdmin } = ctx
        const key = specs[command] ? command : alias[command]
        const spec = specs[key]
        if (!spec) return
        const c = {
            sock, msg: m, from: m.chat, command, prefix, reply, sender, isOwner, isAdmin, isGroup: m.isGroup,
            react: e => reactTo(sock, m, e), text, body: `${prefix}${command} ${text}`,
            args: String(text).trim().split(/\s+/).filter(Boolean), config: {}
        }
        let media = null
        if (spec.needs) {
            try { media = await GET[spec.needs](sock, m) } catch (err) { return reply(`❌ ${err.userMessage || kit.explain(err)}`) }
            if (!media) return reply(`Kirim atau reply ${NEED[spec.needs]} dengan caption ${prefix}${command}${spec.usage ? ` ${spec.usage}` : ''}\n\n${spec.desc}${spec.example ? `\nContoh: ${prefix}${command} ${spec.example}` : ''}`)
        } else if (spec.args && !text.trim() && !spec.optional) {
            return reply(`${spec.desc}\n\nCara pakai: ${prefix}${command} ${spec.usage || ''}${spec.example ? `\nContoh: ${prefix}${command} ${spec.example}` : ''}`)
        }
        if (spec.heavy) await c.react('⏳')
        let res
        try {
            res = await (spec.heavy ? kit.queue(() => spec.run(c, media)) : spec.run(c, media))
        } catch (err) {
            console.log(`[${name.toUpperCase()}] ${command}:`, err.message)
            return reply(`❌ ${err.userMessage || kit.explain(err)}`)
        }
        if (res == null) return
        if (typeof res === 'string') return reply(res)
        const q = { quoted: m }
        const to = m.chat
        const pause = () => new Promise(r => setTimeout(r, 700))
        if (res.text) return reply(res.text)
        if (res.images) {
            for (let i = 0; i < res.images.length; i++) {
                await sock.sendMessage(to, { image: res.images[i], caption: res.captions ? res.captions[i] : res.caption || '' }, q)
                if (res.images.length > 1) await pause()
            }
            return
        }
        if (res.documents) {
            for (const d of res.documents) {
                await sock.sendMessage(to, { document: d.buffer, mimetype: d.mime, fileName: d.name, caption: d.caption || '' }, q)
                if (res.documents.length > 1) await pause()
            }
            return
        }
        if (res.image) return sock.sendMessage(to, { image: res.image, caption: res.caption || '' }, q)
        if (res.document) return sock.sendMessage(to, { document: res.document, mimetype: res.mimetype, fileName: res.fileName, caption: res.caption || '' }, q)
        if (res.audio) return kit.sendAudio(sock, to, m, res.audio, !!res.ptt)
        if (res.video) return kit.sendVideo(sock, to, m, res.video, res.caption || '', !!res.gif)
    }
    handler.command = [...Object.keys(specs), ...Object.keys(alias)]
    handler.help = Object.keys(specs)
    handler.tags = ['convert']
    return handler
}
