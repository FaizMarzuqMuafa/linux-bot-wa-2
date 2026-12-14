/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const K = require('../../lib/kreasi')
const S = require('../../lib/settingsdb')
const ST = require('../../lib/style')

const LANGS = new Set(['js', 'ts', 'py', 'python', 'java', 'c', 'cpp', 'cs', 'go', 'rs', 'php', 'rb', 'sql', 'html', 'css', 'json', 'sh', 'bash', 'kt', 'swift', 'lua'])
const bot = () => ST.plain(S.get('botname') || '') || 'Xeryuu'
const tanggal = () => new Date().toLocaleDateString('id-ID', { timeZone: S.get('timezone') || 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' })

module.exports = {
  name: 'carbon', alias: ['kutipan', 'sertifikat'], category: 'kreasi', cmds: ['carbon', 'kutipan', 'sertifikat'],
  desc: 'Gambar kreasi: kode jadi gambar, kartu kutipan, sertifikat',
  run: async ({ sock, m, text, command, prefix, reply }) => {
    const raw = String(text || (m.quoted && (m.quoted.text || m.quoted.caption)) || '')
    const t = raw.trim()
    try {
      if (command === 'carbon') {
        if (!t) return reply(`💻 *CARBON*\n\n> Ubah kode jadi gambar bergaya jendela editor. Kirim kodenya, atau reply pesan berisi kode.\n\n*Contoh:* ${prefix}carbon js console.log("Halo")`)
        let lang = '', code = raw.replace(/^\s+/, '')
        const first = code.split(/\s/)[0].toLowerCase()
        if (LANGS.has(first) && code.length > first.length) { lang = first; code = code.slice(first.length).replace(/^[ \t]*\n?/, '') }
        const img = await K.carbon(code.replace(/^```\w*\n?|```$/g, ''), lang)
        return sock.sendMessage(m.chat, { image: img, caption: '💻 Carbon' }, { quoted: m })
      }
      if (command === 'kutipan') {
        if (!t) return reply(`🖼️ *KARTU KUTIPAN*\n\n> Format: teks | penulis (penulis boleh dikosongkan)\n\n*Contoh:* ${prefix}kutipan Hidup itu seperti anggur | Xeryuu`)
        const [q, ...a] = t.split('|'), quote = q.trim().slice(0, 300), author = a.join('|').trim().slice(0, 40)
        if (!quote) return reply('Isi kutipannya masih kosong.')
        return sock.sendMessage(m.chat, { image: await K.quoteCard(quote, author, quote), caption: '🖼️ Kartu kutipan' }, { quoted: m })
      }
      if (!t) return reply(`🏅 *SERTIFIKAT*\n\n> Format: nama | judul penghargaan (judul boleh dikosongkan)\n\n*Contoh:* ${prefix}sertifikat Budi Santoso | Pengguna Terbaik`)
      const [n, ...j] = t.split('|'), name = n.trim().slice(0, 40), title = j.join('|').trim().slice(0, 60) || 'Anggota Terbaik'
      if (!name) return reply('Nama penerima masih kosong.')
      return sock.sendMessage(m.chat, { image: await K.certificate(name, title, bot(), tanggal()), caption: `🏅 Sertifikat untuk *${name}*` }, { quoted: m })
    } catch (e) { console.log('[kreasi]', command, e.message); reply('❌ Gagal membuat gambar: ' + e.message) }
  },
}
