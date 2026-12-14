/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const BK = require('../../lib/backup'), { B } = require('../../lib/style')
const HR = '━━━━━━━━━━━━━━━━━━━━'
const kb = (b) => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1024).toFixed(1) + ' KB'
const ago = (t) => { if (!t) return 'belum pernah'; const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? `${s} detik lalu` : s < 3600 ? `${Math.round(s / 60)} menit lalu` : s < 86400 ? `${(s / 3600).toFixed(1)} jam lalu` : `${Math.round(s / 86400)} hari lalu` }
const mnt = (ms) => ms >= 3600e3 ? `${(ms / 3600e3).toFixed(1)} jam` : `${Math.round(ms / 60e3)} menit`

module.exports = {
  name: 'backup', alias: ['vault', 'cadangan', 'bak'], category: 'owner', owner: true, noLimit: true, noReg: true,
  menu: ['backup', 'backup now', 'backup list', 'backup verify', 'backup send', 'backup restore'],
  desc: 'Vault: cadangan otomatis & pemulihan data bot saat panel restart',
  run: async ({ sock, m, reply, args, prefix, isDev, isGroup }) => {
    const sub = String(args[0] || 'status').toLowerCase(), c = prefix + 'backup'

    if (sub === 'status' || sub === 'info') {
      const s = BK.status()
      return reply([
        `𓂀 ${B('XERYUU VAULT')}`, HR,
        `𓋹 Perisai data  : ${s.enabled ? 'AKTIF' : 'MATI'} • otomatis tiap ${mnt(s.every)}`,
        `𓋹 Snapshot      : ${s.count} tersimpan (${kb(s.totalBytes)})`,
        `𓋹 Terakhir      : ${ago(s.lastSnap)}${s.newest ? ` • ${s.newest.reason}` : ''}`,
        `𓋹 Data dijaga   : ${s.dbFiles} file database`,
        `𓋹 Sesi WhatsApp : ${s.session ? `${s.sessionBackups} cadangan lokal` : 'tidak dicadangkan'}`,
        `𓋹 Boot terakhir : ${s.unclean ? '⚠ didahului mati mendadak (data diperiksa)' : 'normal'}`,
        s.healed.length ? `𓋹 Pulih otomatis: ${s.healed.slice(0, 4).join(', ')}` : '',
        s.quarantined.length ? `𓋹 Karantina     : ${s.quarantined.length} file rusak diamankan` : '',
        HR, `Folder: ${s.dir}snapshots • latest • session`,
        `${c} now • list • verify`, `${c} send [no] • restore <no>  (Dev)`,
      ].filter(Boolean).join('\n'))
    }

    if (sub === 'now' || sub === 'buat') {
      const r = BK.snapshot('manual')
      if (!r.ok) return reply(`✕ Gagal membuat snapshot: ${r.error || r.skipped}`)
      return reply(`𓋹 Snapshot dibuat\n${HR}\n${r.file}\n${r.files} file • ${kb(r.zipBytes)}${r.bad.length ? `\n⚠ ${r.bad.length} file rusak dilewati & diamankan: ${r.bad.join(', ')}` : ''}`)
    }

    if (sub === 'list' || sub === 'daftar') {
      const L = BK.list().slice(0, 15)
      if (!L.length) return reply('Belum ada snapshot. Buat dengan ' + c + ' now')
      return reply(`𓂀 ${B('SNAPSHOT')} (${L.length} terbaru)\n${HR}\n` + L.map((x) => `${x.no}. ${x.label} • ${x.reason} • ${kb(x.size)}`).join('\n') + `\n${HR}\nPulihkan: ${c} restore <no>`)
    }

    if (sub === 'verify' || sub === 'cek') {
      const v = BK.verify()
      return reply([
        `𓂀 ${B('VERIFIKASI VAULT')}`, HR,
        `𓋹 Database sehat : ${v.db.length}${v.badDb.length ? `   ✕ rusak: ${v.badDb.join(', ')}` : ''}`,
        `𓋹 Salinan mentah : ${v.mirror}${v.mirrorBad.length ? `   ✕ rusak: ${v.mirrorBad.join(', ')}` : ''}`,
        `𓋹 Snapshot dicek : ${v.snaps.length} OK${v.badSnaps.length ? `   ✕ rusak: ${v.badSnaps.map((x) => x.id).join(', ')}` : ''}`,
        `𓋹 Sesi WhatsApp  : ${v.session ? 'creds valid' : '⚠ creds tidak valid'} • ${v.sessionBackups} cadangan`,
        HR, v.ok ? 'Semua aman.' : `Ada masalah — bot akan memulihkannya otomatis saat dihidupkan ulang, atau pakai ${c} restore <no>.`,
      ].join('\n'))
    }

    if (!isDev) return reply('*Khusus Dev.* Kirim & restore backup hanya untuk pemilik utama bot.')

    if (sub === 'send' || sub === 'kirim') {
      if (isGroup) return reply('✕ Backup berisi data seluruh user. Kirim hanya dari chat pribadi.')
      const s = BK.resolve(args[1] || '1'); if (!s) return reply('Snapshot tidak ditemukan. Lihat: ' + c + ' list')
      const fs = require('fs')
      await sock.sendMessage(m.chat, { document: fs.readFileSync(s.full), mimetype: 'application/zip', fileName: `xeryuu-${s.id}.zip`, caption: `Snapshot ${s.label} (${s.reason}). Hanya database — sesi login tidak pernah dikirim lewat chat.` }, { quoted: m })
      return
    }

    if (sub === 'restore' || sub === 'pulihkan') {
      if (!args[1]) return reply(`Contoh: ${c} restore 1   (lihat nomor di ${c} list)`)
      const r = BK.stageRestore(args[1]); if (!r.ok) return reply('✕ ' + r.msg)
      const now = String(args[2] || '').toLowerCase() === 'now'
      await reply(`𓋹 Pemulihan dijadwalkan dari\n${r.snap.label} • ${r.snap.reason}\n${HR}\nKondisi sekarang sudah dicadangkan dulu (prerestore).\nData baru diterapkan saat bot dihidupkan ulang — ${now ? 'bot berhenti sekarang; hidupkan lagi dari panel jika tidak auto-restart.' : 'restart dari panel, atau ' + c + ' restore ' + args[1] + ' now'}`)
      if (now) setTimeout(() => process.kill(process.pid, 'SIGTERM'), 1500)
      return
    }

    return reply(`Subperintah tidak dikenal. Ketik ${c} untuk bantuan.`)
  },
}
