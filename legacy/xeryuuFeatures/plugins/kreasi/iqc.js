/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const axios = require('axios')
const { B } = require('../../lib/style')
const MAX_LEN = 500, COOLDOWN = 8000, last = new Map()

module.exports = {
  name: 'iqc', alias: ['iphonequote', 'quoteiphone'], category: 'kreasi', cmds: ['iqc'], noLimit: false,
  desc: 'Kutipan bergaya chat iPhone dari teks',
  run: async ({ sock, m, text, prefix, reply }) => {
    const q = String(text || (m.quoted && (m.quoted.text || m.quoted.caption)) || '').trim()
    if (!q) return reply(`${B('IQC')}\nContoh: ${prefix || '.'}iqc Halo, apa kabar?\n(atau reply pesan teks dengan ${prefix || '.'}iqc)`)
    if (q.length > MAX_LEN) return reply(`✕ Teks terlalu panjang (maks ${MAX_LEN} karakter).`)
    const now = Date.now(), prev = last.get(m.sender) || 0
    if (now - prev < COOLDOWN) return reply(`⏳ Tunggu ${Math.ceil((COOLDOWN - (now - prev)) / 1000)} detik lagi.`)
    last.set(m.sender, now)
    sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
    try {
      const r = await axios.get('https://api-faa.my.id/faa/iqc', { params: { prompt: q }, responseType: 'arraybuffer', timeout: 45000, validateStatus: () => true })
      const buf = Buffer.from(r.data || [])
      const type = String(r.headers['content-type'] || '')
      if (r.status !== 200 || !buf.length || !/^image\//.test(type)) throw new Error(`layanan tidak mengembalikan gambar (status ${r.status})`)
      await sock.sendMessage(m.chat, { image: buf, caption: B('IQC') }, { quoted: m })
      sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
    } catch (e) {
      last.delete(m.sender)
      sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
      throw e
    }
  },
}
