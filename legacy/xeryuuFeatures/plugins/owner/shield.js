/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const SH = require('../../lib/shield'), { B } = require('../../lib/style')
const mnt = (ms) => ms >= 3600e3 ? `${(ms / 3600e3).toFixed(1)} jam` : ms >= 60e3 ? `${Math.ceil(ms / 60e3)} menit` : `${Math.ceil(ms / 1000)} detik`
const HR = '━━━━━━━━━━━━━━━━━━━━'

module.exports = {
  name: 'shield', alias: ['keamanan', 'security', 'sec'], category: 'owner', owner: true, noLimit: true, noReg: true,
  menu: ['shield', 'shield log', 'shield lockdown', 'shield unlock', 'shield mute', 'shield unmute', 'shield shell', 'shield seal', 'shield scan', 'shield cekurl'],
  desc: 'Pusat keamanan: status, log, lockdown, mute, integritas, eval/shell',
  run: async ({ reply, args, prefix, isDev, isGroup, m, text }) => {
    const sub = String(args[0] || 'status').toLowerCase(), c = prefix + 'shield'

    if (sub === 'status' || sub === 'info') {
      const s = SH.status(), st = s.stats
      const lines = [
        `𓂀 ${B('XERYUU SHIELD')}`, HR,
        `𓋹 Perisai      : ${s.enabled ? 'AKTIF' : 'MATI'}`,
        `𓋹 Lockdown     : ${s.locked ? `🔒 AKTIF (${mnt(s.lockLeft)} lagi — ${s.lockReason})` : 'tidak aktif'}`,
        `𓋹 Eval/Shell   : ${s.shellLeft ? `TERBUKA ${mnt(s.shellLeft)}` : 'terkunci'}`,
        `𓋹 Integritas   : ${s.integrity.sealed ? (s.integrity.changed.length ? `⚠ ${s.integrity.changed.length} file berubah` : `utuh (${s.integrity.total || '?'} file)`) : 'belum disegel'}`,
        `𓋹 Sedang mute  : ${s.mutes.length} nomor`, HR,
        `${B('Statistik')}`,
        `𓏏 Pesan diblokir   : ${st.blocked}`,
        `𓏏 Pengirim di-mute : ${st.muted}`,
        `𓏏 Lockdown otomatis: ${st.lockdowns}`,
        `𓏏 Serangan SSRF    : ${st.ssrf}`,
        `𓏏 Shell dipakai    : ${st.shell}`,
        `𓏏 Alarm integritas : ${st.integrity}`, HR,
        `${c} log • lockdown [menit] • unlock`, `${c} mute 628xx [menit] • unmute 628xx`,
        `${c} shell on|off • seal • scan • cekurl <url>`,
      ]
      return reply(lines.join('\n'))
    }

    if (sub === 'log') {
      const n = Math.min(25, Math.max(1, parseInt(args[1]) || 10)), r = SH.recent(n)
      if (!r.length) return reply('𓂀 Belum ada kejadian keamanan tercatat sejak bot menyala.')
      return reply(`𓂀 ${B('LOG KEAMANAN')} (${r.length} terakhir)\n${HR}\n` + r.map((e) => { const { t, type, ...d } = e; return `${t.slice(11, 19)} ${B(type)}\n  ${Object.entries(d).map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' ').slice(0, 160)}` }).join('\n'))
    }

    if (sub === 'lockdown' || sub === 'kunci') {
      const mnts = Math.min(1440, Math.max(1, parseInt(args[1]) || 10)); SH.lockdown(mnts * 60e3, 'diaktifkan manual oleh owner')
      return reply(`🔒 Lockdown aktif ${mnts} menit. Hanya owner yang dilayani.\nBuka: ${c} unlock`)
    }
    if (sub === 'unlock' || sub === 'buka') return reply(SH.unlock() ? '𓋹 Lockdown dicabut. Bot kembali normal.' : 'Lockdown memang tidak aktif.')

    if (sub === 'mute' || sub === 'unmute') {
      const raw = (m.quoted ? m.quoted.sender : args[1] || '').toString().replace(/\D/g, '')
      if (!raw) return reply(`Contoh: ${c} ${sub} 628xxx${sub === 'mute' ? ' 30' : ''}  (atau balas pesannya)`)
      if (SH.isMaster(raw)) return reply('✕ Tidak bisa me-mute owner/dev.')
      if (sub === 'unmute') return reply(SH.unmute(raw) ? `𓋹 +${raw} dibebaskan.` : 'Nomor itu tidak sedang di-mute.')
      const mnts = Math.min(10080, Math.max(1, parseInt(m.quoted ? args[1] : args[2]) || 60))
      SH.muteFor(raw, mnts * 60e3, 'manual owner')
      return reply(`𓋹 +${raw} di-mute ${mnts} menit.`)
    }

    if (['shell', 'seal', 'scan'].includes(sub) && !isDev) return reply('*Khusus Dev.* Kontrol shell & segel integritas hanya untuk pemilik utama bot.')

    if (sub === 'shell') {
      const v = String(args[1] || '').toLowerCase()
      if (v === 'on') { if (isGroup) return reply('✕ Eval/shell hanya bisa dibuka dari chat pribadi.'); SH.armShell(); return reply(`⚠ Eval/shell TERBUKA ${mnt(SH.CFG.shellArmMs)}, lalu menutup otomatis.\nPakai: *=> kode*  atau  *$ perintah* (chat pribadi). Semua pemakaian dicatat.\nTutup: ${c} shell off`) }
      if (v === 'off') { SH.disarmShell(); return reply('𓋹 Eval/shell dikunci kembali.') }
      return reply(`Eval/shell: ${SH.shellLeft() ? `TERBUKA ${mnt(SH.shellLeft())}` : 'terkunci'}\n${c} shell on  |  ${c} shell off`)
    }
    if (sub === 'seal') { const n = SH.seal(); return reply(`𓋹 Segel integritas diperbarui: ${n} file dicatat sebagai kondisi sah.`) }
    if (sub === 'scan' || sub === 'cek') {
      const r = SH.verify(false)
      return reply(r.changed.length ? `⚠ ${r.changed.length} file berbeda dari segel:\n${r.changed.slice(0, 15).join('\n')}\n\nJika sah: ${c} seal` : `𓋹 Semua ${r.total} file sesuai segel.`)
    }
    if (sub === 'cekurl' || sub === 'url') {
      const u = args[1]; if (!u) return reply(`Contoh: ${c} cekurl https://contoh.com`)
      try { await SH.assertSafeUrl(u); return reply('𓋹 URL lolos pemeriksaan SSRF.') } catch (e) { return reply(`✕ Diblokir: ${e.message}`) }
    }
    return reply(`Subperintah tidak dikenal. Ketik ${c} untuk bantuan.`)
  },
}
