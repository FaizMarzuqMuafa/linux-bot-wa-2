/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const sharp = require('sharp')
const ST = require('./style')
const { B } = ST

const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const plain = (s) => ST.plain ? ST.plain(s) : String(s ?? '')
const LINE = '━━━━━━━━━━━━━━━━━━━━'
const SPIN = ['𓇳', '𓂀', '𓋹', '𓆣']
const bar = (p, w = 14) => { const n = Math.max(0, Math.min(w, Math.round(w * p))); return '▰'.repeat(n) + '▱'.repeat(w - n) }
const pct = (p) => String(Math.round(Math.max(0, Math.min(1, p)) * 100)).padStart(3) + '%'

function box(title, rows, foot) {
  const w = Math.max(...rows.map(r => String(r[0]).length), 4)
  const body = rows.map(r => r.length === 1 ? String(r[0]) : `${String(r[0]).padEnd(w)} : ${r[1]}`)
  return ['𓂀 ' + B(title), LINE, ...body, LINE, ...(foot ? [foot] : [])].join('\n')
}
const mono = (lines) => '```\n' + lines.join('\n') + '\n```'

async function anim(sock, m, title, steps, sub) {
  const MIN_EDIT_INTERVAL_MS = 2500
  const st = { i: 0, tick: 0, key: null, dead: false, failed: false, pending: '', last: '', lastEditAt: 0 }
  const render = () => {
    const done = st.i, total = steps.length, p = done / total
    const lines = steps.map((s, k) => k < done ? `✓ ${s}` : k === done ? `${SPIN[st.tick % SPIN.length]} ${s}${'.'.repeat(1 + (st.tick % 3))}` : `· ${s}`)
    return ['𓂀 ' + B(title), sub ? sub : '', LINE, ...lines, LINE, `${bar(p)} ${pct(p)}`].filter((x, k) => x !== '' || k > 1).join('\n')
  }
  let timer = null
  let flushPromise = null
  const stopTimer = () => {
    if (timer) clearInterval(timer)
    timer = null
  }
  const flush = () => {
    if (flushPromise) return flushPromise
    if (st.dead || st.failed || !st.key || !st.pending) return Promise.resolve()

    flushPromise = (async () => {
      while (!st.dead && !st.failed && st.key && st.pending) {
        const waitMs = Math.max(0, MIN_EDIT_INTERVAL_MS - (Date.now() - st.lastEditAt))
        if (waitMs) await sleep(waitMs)
        if (st.dead || st.failed || !st.pending) break

        const text = st.pending
        st.pending = ''
        if (!text || text === st.last) continue

        try {
          await sock.sendMessage(m.chat, { text, edit: st.key })
          st.last = text
          st.lastEditAt = Date.now()
        } catch (error) {
          st.failed = true
          st.pending = ''
          stopTimer()
          console.warn('[PANEL PROGRESS] Edit pesan gagal; animasi dihentikan:', error?.message || error)
        }
      }
    })().finally(() => { flushPromise = null })
    return flushPromise
  }
  const push = async (text, waitForFlush = false) => {
    if (st.dead || st.failed || !st.key || text === st.last) return
    st.pending = text
    const queued = flush()
    if (waitForFlush) await queued
  }

  try {
    const sent = await sock.sendMessage(m.chat, { text: render() }, { quoted: m })
    st.key = sent?.key || null
    st.last = st.key ? render() : ''
    if (!st.key) st.failed = true
  } catch (error) {
    st.failed = true
    console.warn('[PANEL PROGRESS] Pesan awal gagal dikirim:', error?.message || error)
  }

  if (st.key) {
    timer = setInterval(() => {
      st.tick++
      push(render()).catch(() => {})
    }, 3000)
    if (timer.unref) timer.unref()
  }

  const stop = () => {
    st.dead = true
    stopTimer()
    st.pending = ''
  }
  return {
    async step(i) {
      st.i = Math.max(st.i, Math.min(i === undefined ? st.i + 1 : i, steps.length))
      st.tick++
      await push(render())
      await sleep(100)
    },
    async done(text) {
      stopTimer()
      st.i = steps.length
      st.dead = false
      if (text && st.key && !st.failed) await push(text, true)
      else await push(render(), true)
      st.dead = true
      st.pending = ''
    },
    async fail(text) {
      stopTimer()
      st.dead = false
      if (text && st.key && !st.failed) await push(text, true)
      st.dead = true
      st.pending = ''
    },
    async remove() {
      stop()
      if (flushPromise) await flushPromise
      try { if (st.key) await sock.sendMessage(m.chat, { delete: st.key }) }
      catch (error) { console.warn('[PANEL PROGRESS] Hapus pesan progres gagal:', error?.message || error) }
    },
  }
}

const FONT = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif"
const GOLD = '#e8c35a', GOLD2 = '#b8902c', LAPIS = '#0b1a3d', LAPIS2 = '#142a5e', TEAL = '#2dd4bf', SAND = '#f3e3b5', RED = '#e0603a'

function defs() {
  return `<defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${LAPIS2}"/><stop offset="0.55" stop-color="${LAPIS}"/><stop offset="1" stop-color="#050912"/></linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${GOLD2}"/><stop offset="0.5" stop-color="#fff0b0"/><stop offset="1" stop-color="${GOLD2}"/></linearGradient>
    <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4f16" stop-opacity="0.9"/><stop offset="1" stop-color="#2a1d06" stop-opacity="0.95"/></linearGradient>
    <radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3b8"/><stop offset="0.55" stop-color="${GOLD}" stop-opacity="0.85"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`
}
function stars(w, h, n = 46) {
  let seed = 4242; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296
  let o = ''
  for (let i = 0; i < n; i++) o += `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h * 0.62).toFixed(0)}" r="${(0.6 + rnd() * 1.6).toFixed(1)}" fill="${SAND}" opacity="${(0.15 + rnd() * 0.5).toFixed(2)}"/>`
  return o
}
function eye(cx, cy, s = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})" fill="none" stroke="${GOLD}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)">
    <path d="M-90 0 C-50 -52 50 -52 90 0 C50 40 -50 40 -90 0 Z"/><circle cx="0" cy="-2" r="24"/><circle cx="0" cy="-2" r="9" fill="${TEAL}" stroke="${TEAL}"/>
    <path d="M-62 -34 C-70 -52 -52 -66 -34 -58" stroke="${TEAL}"/><path d="M-20 38 C-18 62 -2 76 14 70 C24 66 26 56 20 50"/><path d="M60 28 L108 42 L96 70"/>
  </g>`
}
function dunes(W, H, k = 0.5) {
  const a1 = Math.round(H - 78 - 137 * k), a2 = Math.round(H - 78 - 72 * k)
  return `<g opacity="0.95">
    <path d="M0 ${H - 70} Q ${W * 0.2} ${H - 110} ${W * 0.4} ${H - 78} T ${W * 0.8} ${H - 90} T ${W} ${H - 72} V ${H} H0 Z" fill="url(#sand)"/>
    <path d="M${W - 330} ${H - 78} L${W - 215} ${a1} L${W - 100} ${H - 78} Z" fill="#3a2a0a" stroke="${GOLD2}" stroke-width="1.5"/>
    <path d="M${W - 215} ${a1} L${W - 100} ${H - 78} L${W - 170} ${H - 78} Z" fill="#241a06" opacity="0.8"/>
    <path d="M${W - 150} ${H - 78} L${W - 90} ${a2} L${W - 30} ${H - 78} Z" fill="#3a2a0a" stroke="${GOLD2}" stroke-width="1.2"/>
  </g>`
}
function frame(W, H) {
  return `<rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="10" fill="none" stroke="url(#gold)" stroke-width="3"/>
  <rect x="28" y="28" width="${W - 56}" height="${H - 56}" rx="6" fill="none" stroke="${GOLD2}" stroke-width="1" stroke-dasharray="10 6" opacity="0.7"/>`
}
const meter = (x, y, w, label, value, p, color = TEAL) => `
  <text x="${x}" y="${y}" font-size="17" fill="${SAND}" opacity="0.8" letter-spacing="2">${esc(label)}</text>
  <text x="${x + w}" y="${y}" font-size="19" fill="#fff" font-weight="bold" text-anchor="end">${esc(value)}</text>
  <rect x="${x}" y="${y + 10}" width="${w}" height="12" rx="6" fill="#ffffff" opacity="0.1"/>
  <rect x="${x}" y="${y + 10}" width="${Math.max(10, w * Math.max(0, Math.min(1, p)))}" height="12" rx="6" fill="${color}" filter="url(#glow)"/>`

async function planCard(d) {
  const W = 1000, H = 560, big = 10240
  const ur = (v) => v ? Math.min(1, v / big) : 1, uc = (v) => v ? Math.min(1, v / 300) : 1
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}">${defs()}
  <rect width="${W}" height="${H}" fill="url(#bg)"/>${stars(W, H)}
  <circle cx="${W - 215}" cy="${H - 215}" r="150" fill="url(#sun)" opacity="0.55"/>
  ${dunes(W, H)}${frame(W, H)}
  ${eye(150, 120, 0.9)}
  <text x="270" y="92" font-size="20" fill="${TEAL}" letter-spacing="5">${esc(plain(d.store).toUpperCase().slice(0, 30))}</text>
  <text x="270" y="150" font-size="50" fill="url(#gold)" font-weight="bold" letter-spacing="3">${esc(d.title)}</text>
  <path d="M60 205 H${W - 60}" stroke="${GOLD2}" stroke-width="1.5" opacity="0.8"/>
  ${meter(70, 255, 420, 'RAM', d.labels.ram, ur(d.plan.ram))}
  ${meter(70, 325, 420, 'DISK', d.labels.disk, ur(d.plan.disk), '#7aa2ff')}
  ${meter(70, 395, 420, 'CPU', d.labels.cpu, uc(d.plan.cpu), '#f2a65a')}
  <text x="560" y="255" font-size="17" fill="${SAND}" opacity="0.8" letter-spacing="2">AKUN</text>
  <text x="560" y="288" font-size="28" fill="#fff" font-weight="bold">${esc(plain(d.username || '-').slice(0, 20))}</text>
  <text x="560" y="325" font-size="17" fill="${SAND}" opacity="0.8" letter-spacing="2">STATUS</text>
  <text x="560" y="358" font-size="26" fill="${d.ok === false ? RED : TEAL}" font-weight="bold">${esc(d.status || 'AKTIF')}</text>
  <text x="560" y="395" font-size="17" fill="${SAND}" opacity="0.8" letter-spacing="2">MASA AKTIF</text>
  <text x="560" y="428" font-size="22" fill="#fff">${esc(d.expired || '-')}  /  garansi ${esc(d.garansi || '-')}</text>
  <text x="70" y="${H - 108}" font-size="15" fill="${SAND}" opacity="0.65">${esc(plain(d.line || '').slice(0, 70))}</text>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

async function dashCard(d) {
  const W = 1000, H = 560
  const mem = d.node && d.node.memory ? (d.node.memAlloc || 0) / d.node.memory : null, dsk = d.node && d.node.disk ? (d.node.diskAlloc || 0) / d.node.disk : null
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}">${defs()}
  <rect width="${W}" height="${H}" fill="url(#bg)"/>${stars(W, H)}
  <circle cx="${W / 2}" cy="${H - 120}" r="190" fill="url(#sun)" opacity="0.5"/>
  ${dunes(W, H)}${frame(W, H)}
  ${eye(W / 2, 112, 1.1)}
  <text x="${W / 2}" y="212" font-size="44" fill="url(#gold)" font-weight="bold" text-anchor="middle" letter-spacing="6">${esc(plain(d.store).toUpperCase().slice(0, 22))}</text>
  <text x="${W / 2}" y="246" font-size="16" fill="${TEAL}" text-anchor="middle" letter-spacing="8">PTERODACTYL  GATEWAY</text>
  <path d="M120 270 H${W - 120}" stroke="${GOLD2}" stroke-width="1.5" opacity="0.8"/>
  <text x="90" y="318" font-size="16" fill="${SAND}" opacity="0.75" letter-spacing="2">PENGGUNA</text><text x="90" y="348" font-size="26" fill="#fff" font-weight="bold">${esc(plain(d.name || '-').slice(0, 18))}</text>
  <text x="90" y="384" font-size="16" fill="${SAND}" opacity="0.75" letter-spacing="2">PERAN</text><text x="90" y="414" font-size="24" fill="${GOLD}" font-weight="bold">${esc(d.role)}</text>
  <text x="400" y="318" font-size="16" fill="${SAND}" opacity="0.75" letter-spacing="2">SERVER 1</text><text x="400" y="348" font-size="26" fill="${d.online ? TEAL : RED}" font-weight="bold">${d.online ? 'ONLINE  ' + d.ms + ' ms' : 'OFFLINE'}</text>
  <text x="400" y="384" font-size="16" fill="${SAND}" opacity="0.75" letter-spacing="2">USER  /  SERVER</text><text x="400" y="414" font-size="24" fill="#fff" font-weight="bold">${d.users ?? '-'}  /  ${d.servers ?? '-'}</text>
  ${mem !== null ? meter(660, 318, 260, 'KAPASITAS RAM', Math.round(mem * 100) + '%', mem, mem > 0.85 ? RED : TEAL) : ''}
  ${dsk !== null ? meter(660, 384, 260, 'KAPASITAS DISK', Math.round(dsk * 100) + '%', dsk, dsk > 0.85 ? RED : '#7aa2ff') : ''}
  <text x="${W / 2}" y="${H - 108}" font-size="15" fill="${SAND}" opacity="0.7" text-anchor="middle">${esc(d.plans || '')}</text>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

const qr = (label, id) => ({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: ST.cut(label, 22), id }) })
const copy = (label, value, id = 'copy_panel') => ({ name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: ST.cut(label, 30), id, copy_code: String(value) }) })
const url = (label, u) => ({ name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: ST.cut(label, 30), url: u, merchant_url: u }) })
const sel = (title, sections) => ({ name: 'single_select', buttonParamsJson: JSON.stringify({ title, sections }) })

async function sendFlow(sock, jid, media, body, footer, btns) {
  const { generateWAMessageFromContent, prepareWAMessageMedia } = require('./baileys')
  const up = { upload: sock.waUploadToServer }
  let header = { hasMediaAttachment: false }
  if (media && media.image) { const h = await prepareWAMessageMedia({ image: media.image }, up); header = { hasMediaAttachment: true, imageMessage: h.imageMessage } }
  const msg = generateWAMessageFromContent(jid, { viewOnceMessage: { message: {
    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
    interactiveMessage: { body: { text: ST.fx(body) }, footer: { text: ST.fx(footer || '') }, header, nativeFlowMessage: { buttons: btns, messageParamsJson: '' } },
  } } }, { userJid: jid, upload: sock.waUploadToServer })
  await sock.relayMessage(jid, msg.message, { messageId: msg.key.id })
}
async function deliver(sock, jid, { image, body, footer, buttons, quoted }) {
  const q = quoted ? { quoted } : {}
  try { await sendFlow(sock, jid, image ? { image } : null, body, footer, buttons || []); return true } catch (e) { console.log('[panel flow]', e.message) }
  try { if (image) await sock.sendMessage(jid, { image, caption: body }, q); else await sock.sendMessage(jid, { text: body }, q); return true } catch (e) { console.log('[panel image]', e.message) }
  try { await sock.sendMessage(jid, { text: body }, q); return true } catch (e) { console.log('[panel text]', e.message); return false }
}

module.exports = { sendFlow, deliver, sleep, esc, LINE, SPIN, bar, pct, box, mono, anim, planCard, dashCard, qr, copy, url, sel }
