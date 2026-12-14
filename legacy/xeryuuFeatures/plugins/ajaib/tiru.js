/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const AJ = require('../../lib/ajaib'), K = require('../../lib/praktis'), { B } = require('../../lib/style')
const DB = AJ.store('tiru.json', {}), MIN = 40, CAP = 400
const users = () => DB.get()
const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim()
const bad = (w) => /https?:|www\.|@|\.com\b|\.id\b/i.test(w)

function chainOf(msgs) {
  const next = new Map(), starts = []
  for (const msg of msgs) {
    const w = msg.split(' '); if (w.length < 2) continue
    starts.push([w[0], w[1]])
    for (let i = 0; i < w.length; i++) { const key = (w[i - 1] || '^') + ' ' + w[i]; (next.get(key) || next.set(key, []).get(key)).push(w[i + 1] === undefined ? '$' : w[i + 1]) }
  }
  return { next, starts }
}
function gen(msgs, max = 26) {
  const { next, starts } = chainOf(msgs), set = new Set(msgs); let best = ''
  if (!starts.length) return ''
  for (let tries = 0; tries < 40; tries++) {
    const s = starts[Math.floor(Math.random() * starts.length)], out = [s[0], s[1]]
    while (out.length < max) { const opts = next.get(out[out.length - 2] + ' ' + out[out.length - 1]); if (!opts) break; const n = opts[Math.floor(Math.random() * opts.length)]; if (n === '$') break; out.push(n) }
    const line = out.join(' ')
    if (set.has(line) || out.length < 4) continue
    if (out.length > best.split(' ').length || !best) best = line
    if (out.length >= 8) break
  }
  return best
}
module.exports = {
  name: 'tiru', alias: ['tiruon', 'tiruoff', 'tirustat', 'meniru'], category: 'ajaib', noLimit: true, cmds: ['tiru', 'tiruon', 'tiruoff', 'tirustat'],
  desc: 'Bot meniru gaya bicara temanmu (opt-in): .tiruon, .tiru @user, .tiruoff untuk hapus data',
  run: async ({ sock, m, command, args, prefix, isGroup, reply }) => {
    const U = users(), me = m.sender
    if (command === 'tiruon') {
      if (!U[me]) U[me] = { name: m.pushName || me.split('@')[0], msgs: [] }; DB.save()
      return reply(`𓂀 ${B('TIRU AKTIF')}\nMulai sekarang aku mengingat *teks pesan biasamu di grup* (maks ${CAP} terakhir; bukan chat pribadi, media, atau perintah). Setelah ${MIN} pesan, temanmu bisa memakai ${prefix}tiru @kamu untuk membuat kalimat baru bergaya kamu.\n\n_Hapus semuanya kapan saja: ${prefix}tiruoff_`)
    }
    if (command === 'tiruoff') { const had = !!U[me]; delete U[me]; DB.save(); return reply(had ? '𓋹 Semua data gaya bicaramu sudah dihapus dan perekaman dihentikan.' : 'Kamu memang tidak sedang direkam.') }
    if (command === 'tirustat') { const u = U[me]; return reply(u ? `𓂀 Pesanmu terekam: *${u.msgs.length}/${CAP}*. ${u.msgs.length >= MIN ? 'Sudah cukup untuk ditiru.' : `Butuh ${MIN - u.msgs.length} lagi.`}` : `Kamu belum aktif. Ketik ${prefix}tiruon`) }
    const target = (K.mentions(m)[0]) || (m.quoted && m.quoted.sender) || me, u = U[target]
    if (!u) return reply(`@${target.split('@')[0]} belum mengaktifkan ${prefix}tiruon, jadi aku tidak merekam dan tidak bisa meniru.`.replace(/@\d+/, target === me ? 'Kamu' : '*orang itu*'))
    if (u.msgs.length < MIN) return reply(`Aku baru mengenal ${u.msgs.length} pesan ${target === me ? 'kamu' : 'orang itu'}; butuh minimal ${MIN} untuk bisa meniru.`)
    const lines = [gen(u.msgs), gen(u.msgs)].filter(Boolean)
    if (!lines.length) return reply('Belum bisa menyusun kalimat baru, pesannya terlalu beragam/pendek. Coba lagi nanti.')
    return sock.sendMessage(m.chat, { text: `𓂀 ${B('TIRUAN')} • gaya ${u.name}\n\n${[...new Set(lines)].map(l => `“${l}”`).join('\n')}\n\n_Kalimat karangan bot dari pola bicara, bukan kutipan asli._` }, { quoted: m })
  },
  before: async ({ m, budy, isGroup }) => {
    if (!isGroup || m.key.fromMe) return false
    const u = users()[m.sender]; if (!u || !budy) return false
    const t = clean(budy), w = t.split(' ')
    if (w.length < 3 || t.length > 200 || w.some(bad) || /^[.!#/]/.test(t)) return false
    u.name = m.pushName || u.name; u.msgs.push(t); if (u.msgs.length > CAP) u.msgs.splice(0, u.msgs.length - CAP); DB.save()
    return false
  },
  _internals: { gen, chainOf },
}
