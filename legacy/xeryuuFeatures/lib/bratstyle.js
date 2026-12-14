/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const sharp = require('sharp')

const THEMES = {
  obsidian: { bg1: '#23242b', bg2: '#050506', fg: '#ECEEF4', glow: '#8E9BC4', line: '#AEB4C6' },
  emerald: { bg1: '#14543F', bg2: '#04150F', fg: '#F6DC8B', glow: '#C9A23A', line: '#D9B95A' },
  ivory: { bg1: '#FBF6E8', bg2: '#E4D8BA', fg: '#1D1A16', glow: null, line: '#4A3F2E' },
}
const FONT = 'Playfair Display, Cinzel, DejaVu Serif, Serif Bold'
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const clean = (t) => String(t || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
const hex = (h) => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) || 0) }
const lum = (h) => { const [r, g, b] = hex(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255 }
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')

function frameSvg(s, T) {
  const k = s / 512, L = T.line, d = (n) => (n * k).toFixed(1)
  const corner = (x, y, sx, sy) => `<g transform="translate(${d(x)} ${d(y)}) scale(${sx * k} ${sy * k})"><path d="M0 52 Q0 0 52 0" fill="none" stroke="${L}" stroke-width="2.4"/><path d="M0 34 Q0 8 26 8" fill="none" stroke="${L}" stroke-opacity=".55" stroke-width="1.2"/><rect x="-4" y="-4" width="8" height="8" transform="rotate(45)" fill="${L}"/></g>`
  const mid = (y, f) => `<g transform="translate(${d(256)} ${d(y)}) scale(${k} ${f * k})"><path d="M-84 0 H-12 M12 0 H84" stroke="${L}" stroke-width="1.6"/><rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" fill="${L}"/><circle cx="-92" r="2.4" fill="${L}"/><circle cx="92" r="2.4" fill="${L}"/></g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><defs><radialGradient id="g" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="${T.bg1}"/><stop offset="1" stop-color="${T.bg2}"/></radialGradient></defs>
<rect width="${s}" height="${s}" fill="url(#g)"/>
<rect x="${d(11)}" y="${d(11)}" width="${d(490)}" height="${d(490)}" rx="${d(6)}" fill="none" stroke="${L}" stroke-opacity=".6" stroke-width="${d(1.6)}"/>
<rect x="${d(19)}" y="${d(19)}" width="${d(474)}" height="${d(474)}" rx="${d(3)}" fill="none" stroke="${L}" stroke-opacity=".28" stroke-width="${d(1)}"/>
${corner(11, 11, 1, 1)}${corner(501, 11, -1, 1)}${corner(11, 501, 1, -1)}${corner(501, 501, -1, -1)}${mid(36, 1)}${mid(476, 1)}</svg>`
}

async function textPng(text, w, h, color) {
  return sharp({ text: { text: `<span foreground="${color}">${esc(text)}</span>`, font: FONT, width: w, height: h, align: 'centre', rgba: true } }).png().toBuffer()
}

async function render(text, theme = 'obsidian', size = 512) {
  const t = clean(text)
  let T
  if (typeof theme === 'string') T = THEMES[theme] || THEMES.obsidian
  else {
    const bg = theme.bg || '#111111', dark = lum(bg) < 0.55, fg = theme.fg || (dark ? '#F4F4F6' : '#16161A')
    T = { bg1: mix(bg, dark ? '#ffffff' : '#ffffff', dark ? 0.1 : 0.35), bg2: mix(bg, '#000000', dark ? 0.55 : 0.12), fg, glow: dark ? mix(fg, bg, 0.45) : null, line: mix(fg, bg, 0.2) }
  }
  const px = Math.round(size * 0.115), py = Math.round(size * 0.165), bw = size - px * 2, bh = size - py * 2
  const layer = await textPng(t, bw, bh, T.fg), { width: lw, height: lh } = await sharp(layer).metadata()
  const left = Math.round((size - lw) / 2), top = Math.round((size - lh) / 2), comp = []
  if (T.glow) {
    const tint = await textPng(t, bw, bh, T.glow)
    comp.push({ input: await sharp(tint).blur(Math.max(2, 7 * size / 512)).png().toBuffer(), left, top })
  } else comp.push({ input: await sharp(layer).blur(0.5).png().toBuffer(), left: left + Math.round(size / 512), top: top + Math.round(size / 512) })
  comp.push({ input: layer, left, top })
  return sharp(Buffer.from(frameSvg(size, T))).composite(comp).png().toBuffer()
}
module.exports = { render, THEMES }
