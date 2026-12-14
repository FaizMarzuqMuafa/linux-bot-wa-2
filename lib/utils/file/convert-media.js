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

import path from 'path'
import os from 'os'
import fs from 'fs'
import { spawn, spawnSync } from 'child_process'
import { pickMedia } from './config-media.js'


export const TOFILE_MIME = {
    js: 'application/javascript',
    mjs: 'application/javascript',
    cjs: 'application/javascript',
    ts: 'application/typescript',
    json: 'application/json',
    yml: 'text/yaml',
    yaml: 'text/yaml',
    env: 'text/plain',
    txt: 'text/plain',
    md: 'text/markdown',
    log: 'text/plain',
    csv: 'text/csv',
    html: 'text/html',
    css: 'text/css',
    xml: 'application/xml',
    sql: 'application/sql',
    db: 'application/octet-stream',
    sqlite: 'application/octet-stream',
    sqlite3: 'application/octet-stream',
    bin: 'application/octet-stream',
    dat: 'application/octet-stream',
    pdf: 'application/pdf'
}

export const KODE_BAHASA = `
af          Afrikaans
ak          Akan
sq          Albanian
am          Amharic
ar          Arabic
hy          Armenian
az          Azerbaijani
eu          Basque
be          Belarusian
bem         Bemba
bn          Bengali
bh          Bihari
xx-bork     Bork, bork, bork!
bs          Bosnian
br          Breton
bg          Bulgarian
km          Cambodian
ca          Catalan
chr         Cherokee
ny          Chichewa
zh-CN       Chinese (Simplified)
zh-TW       Chinese (Traditional)
co          Corsican
hr          Croatian
cs          Czech
da          Danish
nl          Dutch
xx-elmer    Elmer Fudd
en          English
eo          Esperanto
et          Estonian
ee          Ewe
fo          Faroese
tl          Filipino
fi          Finnish
fr          French
fy          Frisian
gaa         Ga
gl          Galician
ka          Georgian
de          German
el          Greek
gn          Guarani
gu          Gujarati
xx-hacker   Hacker
ht          Haitian Creole
ha          Hausa
haw         Hawaiian
iw          Hebrew
hi          Hindi
hu          Hungarian
is          Icelandic
ig          Igbo
id          Indonesian
ia          Interlingua
ga          Irish
it          Italian
ja          Japanese
jw          Javanese
kn          Kannada
kk          Kazakh
rw          Kinyarwanda
rn          Kirundi
xx-klingon  Klingon
kg          Kongo
ko          Korean
kri         Krio (Sierra Leone)
ku          Kurdish
ckb         Kurdish (Soranî)
ky          Kyrgyz
lo          Laothian
la          Latin
lv          Latvian
ln          Lingala
lt          Lithuanian
loz         Lozi
lg          Luganda
ach         Luo
mk          Macedonian
mg          Malagasy
ms          Malay
ml          Malayalam
mt          Maltese
mi          Maori
mr          Marathi
mfe         Mauritian Creole
mo          Moldavian
mn          Mongolian
sr-ME       Montenegrin
ne          Nepali
pcm         Nigerian Pidgin
nso         Northern Sotho
no          Norwegian
nn          Norwegian (Nynorsk)
oc          Occitan
or          Oriya
om          Oromo
ps          Pashto
fa          Persian
xx-pirate   Pirate
pl          Polish
pt-BR       Portuguese (Brazil)
pt-PT       Portuguese (Portugal)
pa          Punjabi
qu          Quechua
ro          Romanian
rm          Romansh
nyn         Runyakitara
ru          Russian
gd          Scots Gaelic
sr          Serbian
sh          Serbo-Croatian
st          Sesotho
tn          Setswana
crs         Seychellois Creole
sn          Shona
sd          Sindhi
si          Sinhalese
sk          Slovak
sl          Slovenian
so          Somali
es          Spanish
es-419      Spanish (Latin American)
su          Sundanese
sw          Swahili
sv          Swedish
tg          Tajik
ta          Tamil
tt          Tatar
te          Telugu
th          Thai
ti          Tigrinya
to          Tonga
lua         Tshiluba
tum         Tumbuka
tr          Turkish
tk          Turkmen
tw          Twi
ug          Uighur
uk          Ukrainian
ur          Urdu
uz          Uzbek
vi          Vietnamese
cy          Welsh
wo          Wolof
xh          Xhosa
yi          Yiddish
yo          Yoruba
zu          Zulu
`

export async function dokGetMedia(sock, m, types) {
    const p = pickMedia(m)
    if (!p || (types && !types.includes(p.mtype))) return null
    const buffer = await p.download()
    if (!buffer || !buffer.length) return null
    return { buffer, info: { mimetype: p.mime || p.node?.mimetype || '', fileName: p.node?.fileName || '' }, type: p.mtype }
}

export const ffm = (() => {

async function run(buffer, outExt, buildArgs, timeoutMs = 90000) {
  const id = `ffm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const input = path.join(os.tmpdir(), `${id}.in`)
  const output = path.join(os.tmpdir(), `${id}.${outExt}`)
  try {
    fs.writeFileSync(input, buffer)
    await new Promise((resolve, reject) => {
      const p = spawn('ffmpeg', ['-y', ...buildArgs(input, output)], { stdio: ['ignore', 'ignore', 'pipe'] })
      let err = ''
      p.stderr.on('data', (d) => { err = (err + d).slice(-600) })
      const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('timeout')) }, timeoutMs)
      p.on('error', (e) => { clearTimeout(t); reject(e.code === 'ENOENT' ? new Error('nff') : e) })
      p.on('close', (c) => { clearTimeout(t); c === 0 ? resolve() : reject(new Error(`ffmpeg ${c}: ${err.trim().split('\n').slice(-3).join(' | ')}`)) })
    })
    return fs.readFileSync(output)
  } finally {
    for (const f of [input, output]) fs.rmSync(f, { force: true })
  }
}
const explain = (e) => (e.message === 'nff' ? 'ffmpeg belum terpasang di server (sudo apt install ffmpeg).' : e.message === 'timeout' ? 'Proses terlalu lama.' : 'Gagal memproses media.')

async function runMulti(buffers, outExt, buildArgs, timeoutMs = 120000) {
  const id = `ffm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const inputs = buffers.map((_, i) => path.join(os.tmpdir(), `${id}.in${i}`))
  const output = path.join(os.tmpdir(), `${id}.${outExt}`)
  try {
    buffers.forEach((b, i) => fs.writeFileSync(inputs[i], b))
    await new Promise((resolve, reject) => {
      const p = spawn('ffmpeg', ['-y', ...buildArgs(inputs, output)], { stdio: ['ignore', 'ignore', 'pipe'] })
      let err = ''
      p.stderr.on('data', (d) => { err = (err + d).slice(-600) })
      const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('timeout')) }, timeoutMs)
      p.on('error', (e) => { clearTimeout(t); reject(e.code === 'ENOENT' ? new Error('nff') : e) })
      p.on('close', (c) => { clearTimeout(t); c === 0 ? resolve() : reject(new Error(`ffmpeg ${c}: ${err.trim().split('\n').slice(-3).join(' | ')}`)) })
    })
    return fs.readFileSync(output)
  } finally {
    for (const f of [...inputs, output]) fs.rmSync(f, { force: true })
  }
}

async function duration(buffer) {
  const f = path.join(os.tmpdir(), `ffp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.in`)
  try {
    fs.writeFileSync(f, buffer)
    return await new Promise((resolve) => {
      const p = spawn('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f])
      let out = ''
      p.stdout.on('data', (d) => (out += d))
      p.on('error', () => resolve(0))
      p.on('close', () => resolve(Math.round(parseFloat(out)) || 0))
    })
  } finally {
    fs.rmSync(f, { force: true })
  }
}

return { run, runMulti, explain, duration }

})()

export const du = (() => {
  const getMedia = dokGetMedia

const found = new Map()
function which(cmd) {
  if (found.has(cmd)) return found.get(cmd)
  let ok = false
  try {
    const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { stdio: 'ignore' })
    ok = r.status === 0
  } catch {}
  found.set(cmd, ok)
  return ok
}

function exec(cmd, args, { timeout = 120000, cwd, env } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd, env: { ...process.env, ...env } })
    let out = Buffer.alloc(0)
    let err = ''
    const t = setTimeout(() => { p.kill('SIGKILL'); reject(Object.assign(new Error('timeout'), { code: 'TIMEOUT' })) }, timeout)
    p.stdout.on('data', (d) => { if (out.length < 20 * 1024 * 1024) out = Buffer.concat([out, d]) })
    p.stderr.on('data', (d) => { if (err.length < 8000) err += d })
    p.on('error', (e) => { clearTimeout(t); reject(e) })
    p.on('close', (code) => { clearTimeout(t); resolve({ code, out, err }) })
  })
}

async function withTmp(fn) {
  const __base = path.join(process.cwd(), 'database', 'tmp')
  fs.mkdirSync(__base, { recursive: true })
  const dir = fs.mkdtempSync(path.join(__base, 'vx-'))
  try {
    return await fn(dir)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

function sniff(b) {
  if (!b || b.length < 4) return { ext: 'bin', mime: 'application/octet-stream', kind: 'unknown', label: 'Tidak dikenali' }
  const h = b.subarray(0, 16)
  const s = (from, str) => h.subarray(from, from + str.length).toString('latin1') === str
  if (s(0, '%PDF')) return { ext: 'pdf', mime: 'application/pdf', kind: 'pdf', label: 'Dokumen PDF' }
  if (s(0, '\x89PNG')) return { ext: 'png', mime: 'image/png', kind: 'image', label: 'Gambar PNG' }
  if (h[0] === 0xff && h[1] === 0xd8) return { ext: 'jpg', mime: 'image/jpeg', kind: 'image', label: 'Gambar JPEG' }
  if (s(0, 'GIF8')) return { ext: 'gif', mime: 'image/gif', kind: 'image', label: 'Gambar GIF' }
  if (s(0, 'RIFF') && b.subarray(8, 12).toString('latin1') === 'WEBP') return { ext: 'webp', mime: 'image/webp', kind: 'image', label: 'Gambar WebP' }
  if (s(0, 'RIFF') && b.subarray(8, 12).toString('latin1') === 'WAVE') return { ext: 'wav', mime: 'audio/wav', kind: 'audio', label: 'Audio WAV' }
  if (s(0, 'BM')) return { ext: 'bmp', mime: 'image/bmp', kind: 'image', label: 'Gambar BMP' }
  if (s(0, 'ID3') || (h[0] === 0xff && (h[1] & 0xe0) === 0xe0)) return { ext: 'mp3', mime: 'audio/mpeg', kind: 'audio', label: 'Audio MP3' }
  if (s(0, 'OggS')) return { ext: 'ogg', mime: 'audio/ogg', kind: 'audio', label: 'Audio OGG' }
  if (s(0, 'fLaC')) return { ext: 'flac', mime: 'audio/flac', kind: 'audio', label: 'Audio FLAC' }
  if (s(4, 'ftyp')) return { ext: /M4A/.test(b.subarray(8, 12).toString('latin1')) ? 'm4a' : 'mp4', mime: /M4A/.test(b.subarray(8, 12).toString('latin1')) ? 'audio/mp4' : 'video/mp4', kind: /M4A/.test(b.subarray(8, 12).toString('latin1')) ? 'audio' : 'video', label: 'Video/Audio MP4' }
  if (h[0] === 0x1a && h[1] === 0x45 && h[2] === 0xdf && h[3] === 0xa3) return { ext: 'webm', mime: 'video/webm', kind: 'video', label: 'Video WebM/MKV' }
  if (s(0, 'PK\x03\x04')) {
    const head = b.subarray(0, 4000).toString('latin1')
    if (head.includes('word/')) return { ext: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', kind: 'office', label: 'Word (DOCX)' }
    if (head.includes('xl/')) return { ext: 'xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', kind: 'office', label: 'Excel (XLSX)' }
    if (head.includes('ppt/')) return { ext: 'pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', kind: 'office', label: 'PowerPoint (PPTX)' }
    return { ext: 'zip', mime: 'application/zip', kind: 'zip', label: 'Arsip ZIP' }
  }
  if (s(0, 'Rar!')) return { ext: 'rar', mime: 'application/vnd.rar', kind: 'archive', label: 'Arsip RAR' }
  if (s(0, '7z')) return { ext: '7z', mime: 'application/x-7z-compressed', kind: 'archive', label: 'Arsip 7z' }
  if (h[0] === 0x1f && h[1] === 0x8b) return { ext: 'gz', mime: 'application/gzip', kind: 'archive', label: 'Arsip GZIP' }
  if (s(0, 'SQLite')) return { ext: 'db', mime: 'application/vnd.sqlite3', kind: 'data', label: 'Database SQLite' }
  const text = b.subarray(0, 2000)
  if (!text.includes(0)) {
    const t = text.toString('utf8').trimStart()
    if (/^[{[]/.test(t)) return { ext: 'json', mime: 'application/json', kind: 'text', label: 'Teks JSON' }
    if (/^<(!doctype html|html)/i.test(t)) return { ext: 'html', mime: 'text/html', kind: 'text', label: 'Halaman HTML' }
    if (/^<\?xml|^<[a-z]/i.test(t)) return { ext: 'xml', mime: 'application/xml', kind: 'text', label: 'Teks XML' }
    return { ext: 'txt', mime: 'text/plain', kind: 'text', label: 'Teks biasa' }
  }
  return { ext: 'bin', mime: 'application/octet-stream', kind: 'unknown', label: 'Biner / tidak dikenali' }
}

const safeName = (n, fallback = 'file') => String(n || fallback).replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 80) || fallback

async function getFile(sock, msg) {
  const m = await getMedia(sock, msg, ['documentMessage', 'imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage'])
  if (!m) return null
  if (m.buffer.length > 80 * 1024 * 1024) throw Object.assign(new Error('file besar'), { userMessage: 'File terlalu besar (maks 80 MB).' })
  const sn = sniff(m.buffer)
  const mime = m.info?.mimetype || sn.mime
  const name = safeName(m.info?.fileName || `file.${sn.ext}`)
  return { buffer: m.buffer, name, mime, sniff: sn, type: m.type }
}

function parseRange(spec, total) {
  const out = []
  const s = String(spec || '').replace(/\s+/g, '')
  if (!s || /^(semua|all)$/i.test(s)) return Array.from({ length: total }, (_, i) => i + 1)
  for (const part of s.split(',')) {
    const m = part.match(/^(\d+)(?:-(\d*))?$/)
    if (!m) throw Object.assign(new Error('range'), { userMessage: `Rentang halaman "${part}" tidak valid. Contoh: 1-3,5` })
    const a = Number(m[1])
    const b = m[2] === undefined ? a : m[2] === '' ? total : Number(m[2])
    if (a < 1 || a > total || b < a || b > total) throw Object.assign(new Error('range'), { userMessage: `Halaman di luar jangkauan (dokumen punya ${total} halaman).` })
    for (let i = a; i <= b; i++) out.push(i)
  }
  return out
}

return { which, exec, withTmp, sniff, safeName, getFile, parseRange }

})()
