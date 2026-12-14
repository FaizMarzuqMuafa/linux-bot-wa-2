/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const R = require('./registry')

const CATS = [
  {
    id: 'protocol', title: 'Protocol Lab', glyph: '𓆏', menuId: 'system',
    desc: 'Kemampuan protokol, kesehatan plugin, dan laporan kompatibilitas runtime',
    keywords: ['protocol', 'proto', 'protokol'],
    entries: [
      { title: 'Protocol Report', desc: 'Kompatibilitas protokol Baileys yang sedang dipakai', cmd: 'diag protocol' },
      { title: 'Runtime Diagnostics', desc: 'Ringkasan status runtime bot', cmd: 'diag' },
      { title: 'Plugin Inspector', desc: 'Daftar plugin termuat & status loadnya', cmd: 'diag plugins' },
      { title: 'Core Diagnostics', desc: 'Uji mandiri komponen inti bot', cmd: 'diag selftest' },
      { title: 'Error Log', desc: 'Kesalahan runtime terakhir yang tercatat', cmd: 'diag errors' },
      { title: 'State Snapshot', desc: 'Cuplikan kondisi bot saat ini', cmd: 'diag snapshot' },
    ],
  },
  {
    id: 'dmsg', title: 'DMSG Message Manager', glyph: '𓂓', menuId: 'group',
    desc: 'Kelola penghapusan pesan: validasi target, cek izin, proses, dan laporan status',
    keywords: ['dmsg', 'message', 'pesan', 'hapuspesan'],
    entries: [
      { title: 'Delete Replied Message', desc: 'Reply pesan target lalu validasi + hapus (lihat catatan di bawah)', cmd: 'dmsg' },
      { title: 'Check Only (no delete)', desc: 'Validasi target & izin tanpa menghapus', cmd: 'dmsg check' },
      { title: 'Group Delete (legacy)', desc: 'Perintah hapus pesan grup lama (.del), tetap berfungsi', cmd: 'del' },
    ],
    note: 'Penghapusan memakai mekanisme resmi WhatsApp (revoke-for-everyone). Kontak lain tetap melihat tanda "Pesan ini telah dihapus" — ini BUKAN penghapusan tanpa jejak di semua perangkat.',
  },
  {
    id: 'events', title: 'Group Event Monitor', glyph: '𓁟', menuId: 'group',
    desc: 'Pantau event grup: presensi, perubahan admin, dan statistik keamanan',
    keywords: ['events', 'event', 'monitor', 'eventwatch'],
    entries: [
      { title: 'Event Matrix', desc: 'Matriks event runtime (pesan masuk, update grup, dll.)', cmd: 'diag events' },
      { title: 'Group Statistics', desc: 'Online/offline, kudeta admin, sifat member, jejak aktivitas', cmd: 'grupstatistic' },
      { title: 'Join Requests', desc: 'Permintaan bergabung grup yang menunggu', cmd: 'listreq' },
      { title: 'Inactive Members', desc: 'Daftar member yang tidak aktif', cmd: 'cekinaktif' },
      { title: 'Warning System', desc: 'Riwayat peringatan member', cmd: 'warn' },
    ],
  },
  {
    id: 'interactive', title: 'Interactive Message Lab', glyph: '𓆩', menuId: 'group',
    desc: 'Fitur yang memakai pesan interaktif WhatsApp: tombol, daftar pilihan, polling',
    keywords: ['interactive', 'flow', 'pesaninteraktif', 'lab'],
    entries: [
      { title: 'This Dashboard', desc: 'Dashboard .xeryuu ini sendiri memakai tombol/daftar pilihan', cmd: 'xeryuu' },
      { title: 'Group Poll', desc: 'Buat & tutup polling interaktif di grup', cmd: 'poll' },
      { title: 'Auto Responder', desc: 'Pemicu → balasan otomatis (termasuk tombol bila didukung)', cmd: 'addrespon' },
      { title: 'Group Notes', desc: 'Catatan grup tersimpan, dipanggil lewat command', cmd: 'note' },
      { title: 'Carousel Cards', desc: 'Kartu foto/video geser + tombol di bawah tiap kartu', cmd: 'carousel' },
      { title: 'Main Menu (tombol kategori)', desc: 'Menu utama dengan daftar pilihan kategori', cmd: 'menu' },
    ],
  },
  {
    id: 'groupsettings', title: 'Group Settings Assistant', glyph: '𓁢', menuId: 'group',
    desc: 'Pengaturan grup, penjaga grup, welcome/goodbye, dan anti-spam',
    keywords: ['groupsettings', 'grupset', 'settingsgrup', 'pengaturangrup'],
    entries: [
      { title: 'Group Settings', desc: 'Buka/tutup, nama, deskripsi, link, info, listadmin', cmd: 'group' },
      { title: 'Group Guard', desc: 'Antilink, antitoxic, filter kata, mute, slowmode', cmd: 'antilink' },
      { title: 'Anti Spam', desc: 'Hapus pesan spam beruntun otomatis', cmd: 'antispam' },
      { title: 'Welcome & Goodbye', desc: 'Teks sambutan/perpisahan khusus grup ini', cmd: 'setwelcome' },
      { title: 'Disappearing Messages', desc: 'Pesan sementara & foto grup', cmd: 'ephemeral' },
      { title: 'Fitur Pasif (tanpa command)', desc: 'Daftar & saklar: salam, kalkulator otomatis, anti virtex, penjaga NIK, dll', cmd: 'pasif' },
      { title: 'Ringkasan Grup', desc: 'Anggota, admin, tanggal dibuat, pengaturan', cmd: 'ringkasgrup' },
    ],
  },
  {
    id: 'social', title: 'Social Profile Intelligence', glyph: '𓁣', menuId: 'download',
    desc: 'Pencarian profil publik (Instagram, WhatsApp, web) dari data yang tersedia umum',
    keywords: ['social', 'igstalk', 'profile', 'intel'],
    entries: [
      { title: 'Instagram Profile Card', desc: 'Lihat profil Instagram publik: bio, foto HD, banding 2 akun', cmd: 'igstalk' },
      { title: 'Instagram Lookup (AI)', desc: 'Lookup profil Instagram publik lewat AI', cmd: 'instalookupai' },
      { title: 'WhatsApp Profile Photo & Bio', desc: 'Ambil foto profil & bio WhatsApp (mention/reply/nomor)', cmd: 'getpp' },
      { title: 'GitHub / NPM / Country Lookup', desc: 'Cari profil GitHub, paket NPM, atau info negara', cmd: 'webtools' },
    ],
    note: 'Semua di atas hanya membaca data publik yang memang disediakan oleh platform terkait — bukan akses tidak sah ke akun pribadi.',
  },
  {
    id: 'download', title: 'Media Downloader', glyph: '𓄿', menuId: 'download',
    desc: 'Unduh & cari video, audio, dan media dari platform populer',
    keywords: ['download', 'dl', 'unduh'],
    entries: [
      { title: 'Media Downloader', desc: 'YouTube, Instagram, Facebook, X/Twitter, dan lainnya', cmd: 'dl' },
      { title: 'Instagram Downloader', desc: 'Reels, video, foto, dan carousel Instagram', cmd: 'igdl' },
      { title: 'Facebook Downloader', desc: 'Video Facebook kualitas terbaik', cmd: 'fbdl' },
      { title: 'X / Twitter Downloader', desc: 'Video & gambar dari X / Twitter', cmd: 'twdl' },
      { title: 'Spotify Downloader', desc: 'Lagu Spotify jadi MP3', cmd: 'spotifydl' },
      { title: 'Apple Music Downloader', desc: 'Lagu Apple Music', cmd: 'applemusicdl' },
      { title: 'Bandcamp Downloader', desc: 'Lagu / album Bandcamp', cmd: 'bandcampdl' },
      { title: 'Pinterest Downloader', desc: 'Gambar & video Pinterest', cmd: 'pinterestdl' },
      { title: 'Pixiv Downloader', desc: 'Ilustrasi Pixiv semua halaman', cmd: 'pixivdl' },
      { title: 'Threads Downloader', desc: 'Video & foto Threads', cmd: 'threadsdl' },
      { title: 'RedNote Downloader', desc: 'Video & foto RedNote / Xiaohongshu', cmd: 'rednotedl' },
      { title: 'Douyin Downloader', desc: 'Video & foto Douyin', cmd: 'douyindl' },
      { title: 'Bilibili Downloader', desc: 'Video Bilibili', cmd: 'bilibilidl' },
      { title: 'TikTok Downloader', desc: 'Video/slide/musik TikTok tanpa watermark', cmd: 'tiktok' },
      { title: 'Music & Video Finder', desc: 'Cari lagu/video/gambar + tautan unduhan', cmd: 'play' },
      { title: 'Music & Video Finder (Kartu)', desc: 'Sama seperti play, tampil sebagai kartu HTML', cmd: 'play2' },
      { title: 'Channel Media Sender', desc: 'Kirim media ke saluran WhatsApp lewat link', cmd: 'playch' },
    ],
  },
  {
    id: 'tools', title: 'Tools & Utilities', glyph: '𓂧', menuId: 'tools',
    desc: 'Kalkulator, konversi, teks, QR, PDF, dan alat bantu web',
    keywords: ['tools', 'tool', 'alat', 'utilitas'],
    entries: [
      { title: 'Unit Converter', desc: 'Panjang, berat, volume, suhu, kecepatan, data, waktu', cmd: 'konv' },
      { title: 'QR Code Maker', desc: 'Buat kode QR dari teks/tautan', cmd: 'qr' },
      { title: 'To PDF', desc: 'Ubah foto/teks jadi file PDF', cmd: 'topdf' },
      { title: 'Network Tools', desc: 'DNS, cek IP, info domain', cmd: 'dns' },
      { title: 'Developer Toolkit', desc: 'urlenc/dec, hex, jwt, regex, jsonfmt, slug, dll.', cmd: 'devtools' },
      { title: 'Spin, Undi & Bagi Tim', desc: 'Roda keputusan, undian, tim acak', cmd: 'spin' },
      { title: 'Text Lab', desc: 'Palindrom, urutkan, acak baris, frekuensi', cmd: 'palindrom' },
      { title: 'Snip (Studio Kode)', desc: 'Blok kode native, tabel, cek JS/JSON, snippet pribadi, GitHub, buat file/zip, ambil file URL, npm, regex, diff', cmd: 'snip' },
      { title: 'Data Indonesia', desc: 'Operator seluler, plat kendaraan, kode bank', cmd: 'operator' },
      { title: 'Tagihan Resto', desc: 'Service + pajak, bagi per orang', cmd: 'tip' },
      { title: 'Pace Lari', desc: 'Pace, laju, prediksi 5K–Marathon', cmd: 'pace' },
    ],
    more: `Daftar lengkap (91 command): ketik .menu tools`,
  },
  {
    id: 'games', title: 'Game Center', glyph: '𓃭', menuId: 'games',
    desc: 'Game cepat, kartu arcade, dan hiburan sosial untuk grup maupun pribadi',
    keywords: ['games', 'game', 'gamecenter'],
    entries: [
      { title: 'Tic-Tac-Toe', desc: 'Lawan bot, tiga tingkat kesulitan', cmd: 'ttt' },
      { title: 'Hangman', desc: 'Tebak kata per huruf', cmd: 'hangman' },
      { title: 'Blackjack', desc: 'Lawan bandar', cmd: 'bj' },
      { title: 'Slot Machine', desc: 'Mesin slot hieroglif', cmd: 'slot' },
      { title: 'Truth or Dare', desc: 'Hiburan grup: truth, dare, ship, cek khodam', cmd: 'truth' },
      { title: 'Tanya Bot', desc: 'apakah, kapankah, siapakah, berapakah, 8ball', cmd: 'apakah' },
      { title: 'Icebreaker & Teka-teki', desc: 'Topik obrolan + teka-teki (jawab tanpa command)', cmd: 'teka' },
    ],
    more: `Daftar lengkap (151 command): ketik .menu games`,
  },
  {
    id: 'ai', title: 'AI Intelligence', glyph: '𓁍', menuId: 'ai',
    desc: 'Asisten AI, penulisan, penglihatan, suara, dan 26 karakter AI',
    keywords: ['ai', 'kecerdasan', 'intelligence'],
    entries: [
      { title: 'AI Assistant', desc: 'Tanya AI, terjemahkan, ringkas teks', cmd: 'ai' },
      { title: 'Vision & OCR', desc: 'Baca teks dari gambar / jawab soal dari gambar', cmd: 'ocr' },
      { title: 'Speech to Text', desc: 'Ubah voice note jadi teks', cmd: 'stt' },
      { title: 'AI Image Generator', desc: 'Buat gambar dari deskripsi teks', cmd: 'imagine' },
      { title: 'Anime, Chibi & Edit Gambar', desc: 'Foto jadi anime / chibi, buat & edit gambar dengan Gemini', cmd: 'toanime' },
      { title: 'Writing Toolkit', desc: 'Parafrase, koreksi, formal, gaul, eli5, caption', cmd: 'parafrase' },
    ],
    more: `26 karakter AI & daftar lengkap (58 command): ketik .menu ai`,
  },
  {
    id: 'system', title: 'System Diagnostics', glyph: '𓆉', menuId: 'system',
    desc: 'Diagnostik runtime, backup data, dan keamanan bot (Xeryuu Shield)',
    keywords: ['system', 'sistem', 'diag', 'diagnostics'],
    entries: [
      { title: 'Runtime Diagnostics', desc: 'Status runtime, event, dan kesehatan plugin', cmd: 'diag' },
      { title: 'Backup Manager', desc: 'Cadangan otomatis & pemulihan data bot', cmd: 'backup', perm: 'owner' },
      { title: 'Xeryuu Shield', desc: 'Status keamanan, log, lockdown, integritas', cmd: 'shield', perm: 'owner' },
      { title: 'Bot Status', desc: 'Status akun bot & daftar owner', cmd: 'botstat', perm: 'owner' },
    ],
  },
]

const byId = (id) => CATS.find(c => c.id === id)
function resolve(input) {
  const k = String(input || '').toLowerCase().trim().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ')
  if (!k) return null
  if (/^\d{1,2}$/.test(k)) return CATS[Number(k) - 1] || null
  for (const c of CATS) if (c.id === k || c.title.toLowerCase() === k) return c
  for (const c of CATS) if (c.keywords.includes(k)) return c
  return null
}
const canSee = (perm, v) => !perm || (perm === 'owner' ? !!(v && (v.isOwner || v.isDev)) : perm === 'dev' ? !!(v && v.isDev) : true)
function entriesFor(cat, viewer) { return cat.entries.filter(e => canSee(e.perm, viewer)) }

module.exports = { CATS, byId, resolve, entriesFor, canSee }
