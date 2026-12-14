/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { B } = require('../../lib/style'), AJ = require('../../lib/ajaib')

const MAX = 50 * 1024 * 1024, COOLDOWN = 10000
const last = new Map()
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'video/mp4': 'mp4', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'application/pdf': 'pdf', 'application/zip': 'zip' }
const size = (b) => b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : b >= 1024 ? (b / 1024).toFixed(1) + ' KB' : b + ' B'
// Catbox saja (alur Mornye: fetch + FormData/Blob, timeout 90 dtk), tanpa fallback.
const HOSTS = [
  { name: 'catbox.moe', note: 'permanen', up: async (b, n, mt) => {
    const f = new FormData(); f.append('reqtype', 'fileupload'); f.append('fileToUpload', new Blob([b], { type: mt }), n)
    const r = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: f, signal: AbortSignal.timeout(90000) })
    if (!r.ok) throw new Error('HTTP ' + r.status)
    const u = String(await r.text()).trim()
    if (!/^https?:\/\//.test(u)) throw new Error(u.slice(0, 80) || 'respons kosong')
    return u
  } },
]

module.exports = {
  name: 'tourl', alias: ['upload', 'jadiurl', 'tolink', 'mediaurl'], category: 'tools', cmds: ['tourl'], noLimit: false,
  desc: 'Ubah foto / video / audio / dokumen / stiker jadi tautan publik (catbox)',
  HOSTS,
  run: async ({ sock, m, prefix, reply }) => {
    const media = AJ.pickNode(m, ['image', 'video', 'audio', 'document', 'sticker'])
    if (!media) return reply(`${B('TO URL')}\nKirim atau reply media dengan ${prefix || '.'}tourl\nBisa foto, video, audio, dokumen, atau stiker (maks ${size(MAX)}).\n\n_Tautan bersifat publik — jangan unggah data pribadi._`)
    const declared = Number(media.node.fileLength || 0)
    if (declared > MAX) return reply(`✕ Ukuran ${size(declared)} melebihi batas ${size(MAX)}.`)
    const now = Date.now(), prev = last.get(m.sender) || 0
    if (now - prev < COOLDOWN) return reply(`⏳ Tunggu ${Math.ceil((COOLDOWN - (now - prev)) / 1000)} detik lagi.`)
    last.set(m.sender, now)
    sock.sendMessage(m.chat, { react: { text: '🕕', key: m.key } }).catch(() => {})
    try {
      const buf = await AJ.download(media)
      if (!buf || !buf.length) throw new Error('media gagal diunduh dari WhatsApp')
      if (buf.length > MAX) return reply(`✕ Ukuran ${size(buf.length)} melebihi batas ${size(MAX)}.`)
      const mime = String(media.mime || 'application/octet-stream').split(';')[0].trim()
      let name = String(media.node.fileName || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 80)
      if (!name) name = `xeryuu_${Date.now()}.${EXT[mime] || mime.split('/')[1] || 'bin'}`
      const errs = []
      for (const h of HOSTS) {
        try {
          const url = await h.up(buf, name, mime)
          sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
          return reply([B('TO URL'), `${url}`, '', `Nama   : ${name}`, `Ukuran : ${size(buf.length)}`, `Layanan: ${h.name} (${h.note})`].join('\n'))
        } catch (e) { errs.push(`${h.name}: ${e.message}`); console.log('[tourl]', h.name, e.message) }
      }
      sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
      return reply(`✕ Gagal mengunggah ke Catbox. Coba lagi beberapa saat lagi.\n_${errs.map(x => x.slice(0, 60)).join('\n')}_`)
    } catch (e) {
      console.log('[tourl]', e.message)
      sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
      return reply('✕ Gagal memproses media: ' + e.message)
    }
  },
}
