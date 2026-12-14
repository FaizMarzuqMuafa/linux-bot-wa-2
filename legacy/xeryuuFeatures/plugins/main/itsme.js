/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const fs = require('fs')
const os = require('os')
const path = require('path')
const crypto = require('crypto')
const RV = require('../../lib/roundvid')

const DIR = path.join(__dirname, '..', '..', 'assets', 'itsme')
const CACHE = path.join(os.tmpdir(), 'itsme-cache')
const EXT = /\.(mp4|mov|mkv|webm)$/i
const MAX_MB = 16
const list = () => (fs.existsSync(DIR) ? fs.readdirSync(DIR) : []).filter(f => EXT.test(f)).sort()
const last = new Map(), busy = new Set()

const LINES = ['Ini aku~ lihat baik-baik ya 🖤', 'Hehe, kamu nyariin aku? Nih, aku datang~ 💗', 'Sengaja kirim ini khusus buat kamu 🌸', 'Jangan dilihat sekali aja, ya... aku nggak keberatan diputar ulang 👁️', 'Satu video, sepenuh hati~ ✨']
const hourNow = () => { try { return Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: require('../../lib/settingsdb').get('timezone') || 'Asia/Jakarta' }).format(new Date())) % 24 } catch { return new Date().getHours() } }
const salam = () => { const h = hourNow(); return h < 4 ? 'Selamat malam' : h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam' }
async function sendCard(sock, m, { name, pick, total, prefix, pushname }) {
  const S = require('../../lib/settingsdb'); if (S.get('itsmecard') === false) return
  const ST = require('../../lib/style'), UI = require('../../lib/menuui'), O = global.ownerInfo || {}
  const who = pushname && pushname !== 'no name' ? pushname : ''
  const body = ST.fx([`𓂀 ${ST.B('ITSME')}`, `${salam()}${who ? ', ' + who : ''}~`, LINES[Math.floor(Math.random() * LINES.length)], '', `◈ Video : ${pick.replace(EXT, '')}${total > 1 ? ` (${total} tersedia)` : ''}`, `◈ Ketik  : itsme  — video lainnya`].join('\n'))
  const btns = [{ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: `🎬 ${ST.B('Itsme Lagi')}`, id: `${prefix}itsme` }) }]
  if (O.number) btns.push(UI.linkButton({ key: 'owner', g: '𓂀', title: 'Chat Owner', short: 'Owner', url: 'wa.me/' + O.number }))
  btns.push({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: `◈ ${ST.B('Menu')}`, id: `${prefix}menu` }) })
  try { await UI.sendInteractive(sock, m, null, body, S.get('footer'), btns, { biz: false }) }
  catch (e) { console.log('[itsme kartu]', e.message); await sock.sendMessage(m.chat, { text: body }).catch(() => {}) }
}

async function prepared(file) {
  const src = path.join(DIR, file), st = fs.statSync(src)
  const key = crypto.createHash('sha1').update(src + st.size + st.mtimeMs).digest('hex').slice(0, 16), out = path.join(CACHE, key + '.mp4')
  try { if (fs.existsSync(out)) { fs.utimesSync(out, new Date(), new Date()); return fs.readFileSync(out) } } catch {}
  const buf = await RV.crop(fs.readFileSync(src))
  try { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(out, buf) } catch {}
  try { for (const f of fs.readdirSync(CACHE)) { const p = path.join(CACHE, f); if (Date.now() - fs.statSync(p).mtimeMs > 6 * 3600e3) fs.unlinkSync(p) } } catch {}
  return buf
}

module.exports = {
  name: 'itsme', alias: ['itsmevn', 'videobulat'], category: 'main', noLimit: true, anyNoPrefix: true,

  desc: 'Kirim video bulat (video note) dari assets/itsme/',
  run: async ({ sock, m, reply, args, prefix, pushname }) => {
    const files = list(), sub = String(args[0] || '').toLowerCase()
    if (sub === 'cek') {
      return reply(['*ITSME — isi assets/itsme/*', ...(files.length ? files.map((f, i) => `${i + 1}. ${f} (${(fs.statSync(path.join(DIR, f)).size / 1048576).toFixed(1)} MB)`) : ['(kosong)']), '', 'Taruh file .mp4 di: assets/itsme/'].join('\n'))
    }
    if (!files.length) return reply(`❌ Belum ada video di assets/itsme/\nTaruh file .mp4 di sana, lalu kirim ${prefix}itsme lagi.`)
    let pick
    if (sub) {
      const q = args.join(' ').toLowerCase().replace(EXT, '')
      pick = files.find(f => f.toLowerCase().replace(EXT, '') === q) || files.find(f => f.toLowerCase().includes(q))
      if (!pick) return reply(`❌ Video "${q}" tidak ada. Cek: ${prefix}itsme cek`)
    } else {
      const pool = files.length > 1 ? files.filter(f => f !== last.get(m.chat)) : files
      pick = pool[Math.floor(Math.random() * pool.length)]
    }
    if (fs.statSync(path.join(DIR, pick)).size > MAX_MB * 1048576) return reply(`❌ ${pick} terlalu besar (maks ${MAX_MB} MB).`)
    if (busy.has(m.chat)) return
    busy.add(m.chat)
    try {
      sock.sendPresenceUpdate('recording', m.chat).catch(() => {})
      await RV.send(sock, m, await prepared(pick))
      last.set(m.chat, pick)
      await sendCard(sock, m, { pick, total: files.length, prefix: prefix || '.', pushname })
    } catch (e) { console.log('[itsme]', e.message); reply('❌ Gagal mengirim video: ' + e.message) }
    finally { busy.delete(m.chat); sock.sendPresenceUpdate('paused', m.chat).catch(() => {}) }
  },
}
