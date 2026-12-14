/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const ND = require('./npcdata'), ST = require('./style'), R = require('./registry'), B = ST.B

const I = (c, d, ex) => [c, d, ex]
const CATS = [
  { id: 'dasar', title: 'DASAR & UMUM', glyph: '𓂀', desc: 'Menu, ping, kontak, tautan', groups: [{ items: [
    I('menu', 'Menu utama: video, kartu profilmu, info owner, dan tombol tautan'),
    I('allmenu [kategori]', 'Katalog lengkap ini; pilih kategori lewat daftar atau ketik langsung', 'allmenu npc'),
    I('profile', 'Kartu akunmu: data register, status Free/Premium/Owner, sisa limit, ringkasan RPG (satu-satunya perintah yang tetap jalan saat limit habis)'),
    I('limit', 'Cek sisa limit harian: Free 7 • Premium 30 • Owner tanpa batas; reset tengah malam'),
    I('ping', 'Cek kecepatan respon bot, pemakaian RAM, dan uptime'),
    I('owner', 'Kontak owner + kartu tautan (website, grup, saluran, donasi)'),
    I('link [nama]', 'Buka satu tautan resmi lewat tombol (website, grup, saluran, saweria, telegram, owner, dana)', 'link saweria'),
    I('tqto', 'Credit dan ucapan terima kasih'),
    I('sc', 'Info script dan website'),
    I('livemenu', 'Daftar semua kartu mini-game dan tools'),
    I('afk [alasan]', 'Tandai dirimu sedang pergi; bot membalas otomatis kalau ada yang menyebut atau me-reply kamu, dan menyambutmu kembali saat kamu mengirim pesan', 'afk makan dulu'),
    I('unafk', 'Cabut status AFK tanpa menunggu'),
    I('listafk', 'Daftar semua orang yang sedang AFK beserta alasan dan lamanya'),
    I('rvo', 'Buka foto, video, atau audio sekali-lihat (reply pesannya)')] }] },

  { id: 'owner', title: 'OWNER & PENGATURAN', glyph: '𓌳', desc: 'Khusus pemilik bot', groups: [{ items: [
    I('setting', 'Panel semua pengaturan bot (ubah langsung tanpa restart)'),
    I('set <key> <nilai>', 'Ubah satu pengaturan', 'set gaya emoji'),
    I('apikey [set|add|url|hapus|cek] <firefly|kyyz> ...', 'Atur API key & alamat penyedia gambar Firefly / Kyyz untuk toanime, tochibi, tofigure, gimg. Pilih penyedia: .set imgprovider / .set figprovider', 'apikey set firefly <key>'),
    I('resetsetting <key|all>', 'Kembalikan pengaturan ke bawaan', 'resetsetting all'),
    I('public', 'Mode publik: semua orang boleh memakai bot'),
    I('self', 'Mode self: hanya owner yang dilayani'),
    I('ban <@user|nomor>', 'Blokir pengguna dari bot', 'ban 628123456789'),
    I('unban <@user|nomor>', 'Buka blokir pengguna'),
    I('listban', 'Lihat daftar pengguna yang diblokir'),
    I('listlimit', 'Pemakaian limit hari ini semua user terdaftar (urut terbanyak)'),
    I('resetlimit <@user|all>', 'Pulihkan limit harian satu user atau semua', 'resetlimit all'),
    I('set limitfree|limitprem <angka>', 'Ubah jatah harian Free (bawaan 7) / Premium (bawaan 30); 0 = tanpa batas', 'set limitfree 10'),
    I('addprem <@user|nomor>', 'Jadikan pengguna premium'),
    I('delprem <@user|nomor>', 'Cabut status premium'),
    I('addowner <@user|nomor>', 'Tambah owner'),
    I('delowner <@user|nomor>', 'Hapus owner'),
    I('aistatus', 'Tes koneksi Groq, Gemini, dan Kimi serta model yang dipakai'),
    I('resetrpg @user', 'Hapus data RPG seorang pengguna'),
    I('antidelete <off|chat|owner>', 'Pulihkan pesan yang ditarik (teks, gambar, video, audio, stiker, dokumen); chat = tampil di chat yang sama, owner = dikirim diam-diam ke chat pribadi owner', 'antidelete owner'),
    I('antiviewonce <off|chat|owner>', 'Buka otomatis foto/video/audio sekali-lihat yang masuk', 'antiviewonce chat'),
    I('guardmsg', 'Lihat status antidelete dan antiviewonce sekaligus'),
    I('shield', 'Pusat keamanan otomatis: status perisai, lockdown, integritas file, statistik serangan yang diblokir', 'shield'),
    I('shield log [jumlah]', 'Catatan kejadian keamanan terbaru (payload bug, banjir, SSRF, pemakaian shell)', 'shield log 15'),
    I('shield lockdown [menit] / unlock', 'Kunci bot: hanya owner yang dilayani; lepas otomatis atau manual', 'shield lockdown 30'),
    I('shield mute <nomor> [menit] / unmute', 'Bungkam / bebaskan satu nomor dari bot', 'shield mute 628xxx 60'),
    I('shield shell on|off', 'Dev: buka eval/shell sementara (chat pribadi, tutup otomatis, tercatat)', 'shield shell on'),
    I('shield seal / scan', 'Dev: segel kondisi file sah / periksa apakah ada file berubah diam-diam', 'shield scan'),
    I('shield cekurl <url>', 'Uji apakah sebuah URL aman dari SSRF (alamat internal diblokir)', 'shield cekurl https://contoh.com'),
    I('listgc', 'Daftar semua grup tempat bot berada beserta ID-nya'),
    I('bc <teks>', 'Siarkan pesan ke semua grup (jeda 3 detik per grup); kirim / reply foto atau video untuk siaran media', 'bc Ada update baru'),
    I('joingc <link grup>', 'Bot bergabung ke grup lewat link', 'joingc https://chat.whatsapp.com/XXXX'),
    I('block <@user|nomor>', 'Blokir kontak di akun bot'),
    I('unblock <@user|nomor>', 'Buka blokir kontak'),
    I('setbio <teks>', 'Ubah bio akun bot'),
    I('setppbot', 'Kirim / reply foto untuk jadi foto profil bot'),
    I('botstat', 'Status bot: uptime, RAM, jumlah grup, user terdaftar, pemain RPG, plugin'),
    I('listowner', 'Daftar Dev, owner utama, dan owner tambahan'),
    I('banchat [id grup]', 'Blokir grup: bot tidak melayani siapa pun di sana (di dalam grup tanpa ID = grup itu)', 'banchat 1203630xxxx@g.us'),
    I('unbanchat [id grup]', 'Buka blokir grup'),
    I('listbanchat', 'Daftar grup yang diblokir'),
    I('leavegc <id grup>', 'Bot keluar dari grup berdasarkan ID (cek ID di .listgc)', 'leavegc 1203630xxxx@g.us'),
    I('pesan <nomor> <teks>', 'Kirim pesan dari bot ke nomor mana pun', 'pesan 628123456789 Halo!'),
    I('resetgrupset [id grup]', 'Kosongkan semua pengaturan per-grup (antilink, filter, mute, welcome, jadwal)'),
    I('premium add <target> [30d|12j|2w|1bln]', 'Premium berjangka: kedaluwarsa otomatis (juga .addprem <target> 30d). Kosongkan durasi = permanen', 'premium add @user 30d'),
    I('premium del|list|cek', 'Cabut premium, lihat daftar beserta sisa waktu, atau cek satu user')] }] },

  { id: 'report', title: 'INTEL', glyph: '𓁹', desc: 'Analitik aktivitas bot (khusus owner)', intro: '> Semua data berupa agregat (jumlah, tren, waktu) — isi pesan TIDAK pernah disimpan.\n> Satu pintu: ketik bagiannya langsung setelah perintah, contoh .report top', groups: [{ items: [
    I('report [bagian]', 'Ringkasan aktivitas: tanpa bagian = overview. Bagian: grup, game, rpg, fun, today, trend, jam, growth, retensi, stiky, segmen, top, baru, dormant, power, risiko, user, cmd, cari, dingin, error, health, kategori, tag, catat, tagged, export, reset', 'report top'),
    I('report top [pesan]', 'Pengguna paling aktif berdasar perintah (atau pesan)', 'report top pesan'),
    I('report risiko', 'Pengguna yang DULU aktif tapi mulai sepi 10-45 hari — sinyal lebih awal dari dormant biasa'),
    I('report retensi', 'Persentase pengguna lama yang masih kembali minggu ini'),
    I('report stiky', 'Rasio DAU/WAU/MAU — seberapa rutin pengguna balik lagi'),
    I('report tag <nomor|reply> | <tag>', 'Tandai pengguna (vip, donatur, waspada, dll)', 'report tag 628123456789 | vip'),
    I('report catat <nomor|reply> | <catatan>', 'Simpan catatan singkat tentang pengguna', 'report catat 628123456789 | sudah ditawari upgrade'),
    I('report export', 'Ekspor semua data analitik ke file JSON (chat pribadi saja)'),
    I('panel', 'Panel interaktif dengan tombol: analitik, pengguna, fitur, grup & kendali')] }] },

  { id: 'dev', title: 'DEV PANEL', glyph: '𓂀', desc: 'Kontrol penuh uang, level, energi, item (khusus Dev)', intro: '> Target: @user • reply • nomor • me • all (semua pemain)\n> Jumlah: 1000 • 25rb • 2jt • 1m • 1t\n> Ketik .dev untuk ringkasan di chat', groups: [
    { sub: 'Uang (gold RPG)', items: [
      I('adduang <target> <jumlah>', 'Tambah gold; all = bagi-bagi ke semua pemain', 'adduang @user 5jt'),
      I('kurangiuang <target> <jumlah>', 'Kurangi gold (tidak sampai minus)'),
      I('setuang <target> <jumlah>', 'Atur gold ke angka pasti')] },
    { sub: 'Level & EXP', items: [
      I('addexp <target> <jumlah>', 'Tambah EXP persis (tanpa bonus), naik level otomatis', 'addexp @user 50000'),
      I('setlevel <target> <level>', 'Atur level RPG (1-200); poin stat dan HP/MP ikut disesuaikan', 'setlevel @user 50'),
      I('addlevel <target> <jumlah>', 'Naik / turun beberapa level'),
      I('addpts <target> <jumlah>', 'Tambah poin stat')] },
    { sub: 'Energi (limit harian)', items: [
      I('addenergi <target> <jumlah>', 'Tambah energi bonus yang tidak hangus saat ganti hari (tidak hangus saat ganti hari; dipakai setelah jatah harian habis)', 'addenergi @user 30'),
      I('delenergi <target> <jumlah>', 'Kurangi energi bonus'),
      I('setenergi <target> <jumlah>', 'Atur energi bonus ke angka pasti'),
      I('energiinf <target>', 'Energi tak terbatas untuk satu user; ulangi untuk mematikan')] },
    { sub: 'Karakter & Data', items: [
      I('fullheal <target>', 'Pulihkan HP & MP penuh'),
      I('resetcd <target>', 'Reset semua cooldown RPG'),
      I('additem <target> <id_item> [jumlah]', 'Beri item', 'additem @user hp_potion 10'),
      I('delitem <target> <id_item> [jumlah]', 'Ambil item'),
      I('listitem', 'Daftar id item yang valid'),
      I('cekuser <target>', 'Lihat data lengkap: RPG, gold, energi, premium, XP grup'),
      I('xpgrup <target> <jumlah>', 'Tambah XP level grup (di dalam grup)'),
      I('setlevelgrup <target> <level>', 'Atur level grup seseorang')] },
    { sub: 'Sistem', items: [
      I('spawnboss', 'Munculkan World Boss baru'),
      I('devlog', 'Catatan 15 aksi Dev terakhir'),
      I('backup', 'Xeryuu Vault: status cadangan otomatis & pemulihan data'),
      I('backup now', 'Buat snapshot database sekarang'),
      I('backup list', 'Daftar snapshot tersimpan'),
      I('backup verify', 'Periksa kesehatan database & snapshot'),
      I('backup send [no]', 'Kirim snapshot (.zip) ke chat pribadi, sesi login tidak ikut'),
      I('backup restore <no>', 'Pulihkan data dari snapshot (berlaku saat bot restart)')] }] },

  { id: 'grup', title: 'FITUR GRUP', glyph: '𓊪', desc: 'Kick, add, tagall, warn, pengaturan grup', groups: [
    { sub: 'Kelola Anggota', items: [
      I('kick <@user|reply|nomor>', 'Keluarkan anggota (admin & owner dilindungi)', 'kick @user'),
      I('add <nomor>', 'Tambah anggota; kalau privasi aktif, undangan dikirim ke chat pribadinya', 'add 628123456789'),
      I('promote <@user>', 'Jadikan admin', 'promote @user'),
      I('demote <@user>', 'Turunkan dari admin', 'demote @user')] },
    { sub: 'Tag Anggota', items: [
      I('tagall [pesan]', 'Tag semua anggota grup', 'tagall rapat jam 8'),
      I('tagadmin [pesan]', 'Tag semua admin'),
      I('hidetag <pesan>', 'Kirim pesan yang menandai semua anggota tanpa terlihat', 'hidetag besok libur')] },
    { sub: 'Peringatan', items: [
      I('warn <@user> [alasan]', 'Beri peringatan; 3x = kick otomatis', 'warn @user spam'),
      I('unwarn <@user>', 'Kurangi peringatan'),
      I('resetwarn <@user>', 'Reset peringatan jadi 0'),
      I('listwarn', 'Daftar anggota yang diperingatkan')] },
    { sub: 'Polling Grup', items: [
      I('poll <judul> | <opsi1> | <opsi2> ... [-30m]', 'Buat polling (2-10 opsi); tambah batas waktu di akhir: -30m, -2j, -1d (maks 7 hari); satu polling aktif per grup', 'poll Makan apa? | Bakso | Mie ayam -1j'),
      I('vote <no>', 'Beri suara; boleh dipindah ke opsi lain selama polling berjalan', 'vote 2'),
      I('unvote', 'Tarik kembali suaramu'),
      I('hasilpoll', 'Lihat hasil sementara dengan batang persentase dan sisa waktu'),
      I('tutuppoll', 'Tutup polling dan umumkan pemenang (pembuat polling atau admin)')] },
    { sub: 'Level & Anti Spam', items: [
      I('level [@user]', 'Kartu level grup: XP dari tiap obrolan (jeda 60 detik), gelar, progres, dan peringkat; naik level diumumkan otomatis', 'level @budi'),
      I('lbgrup', 'Papan peringkat level 10 teratas di grup ini'),
      I('levelup <on|off>', 'Admin: hidupkan / matikan pengumuman naik level', 'levelup off'),
      I('resetlevel', 'Admin: kosongkan semua level grup ini'),
      I('antispam [on|off|batas <3-15>]', 'Admin: hapus pesan beruntun melebihi batas dalam 8 detik (bot harus admin; admin grup tidak terkena)', 'antispam batas 6')] },
    { sub: 'Catatan & Auto-Respon', items: [
      I('addnote <nama> <isi>', 'Simpan catatan grup (jadwal piket, link, info) — admin; boleh reply pesan', 'addnote jadwal Senin: Ali, Selasa: Budi'),
      I('note <nama>', 'Buka satu catatan grup', 'note jadwal'),
      I('listnote', 'Daftar semua catatan grup'),
      I('delnote <nama>', 'Hapus catatan (admin)'),
      I('addrespon <pemicu> | <balasan>', 'Bot membalas otomatis bila ada pesan yang sama persis dengan pemicu (admin; maks 40 per grup)', 'addrespon p | Assalamualaikum!'),
      I('delrespon <pemicu>', 'Hapus auto-respon (admin)'),
      I('listrespon', 'Daftar auto-respon grup')] },
    { sub: 'Pengaturan Grup', items: [
      I('buka / tutup', 'Buka atau tutup grup (tutup = hanya admin yang bisa kirim pesan)'),
      I('group locked|unlocked', 'Batasi / izinkan member mengedit info grup'),
      I('setname <nama>', 'Ubah nama grup', 'setname Keluarga Besar'),
      I('setdesc <teks>', 'Ubah deskripsi grup'),
      I('linkgc', 'Ambil link undangan grup'),
      I('revoke', 'Cabut link lama dan buat link baru'),
      I('swgc <teks>', 'Status grup: grup punya status sendiri. Kirim / reply foto, video, atau audio + .swgc [caption] untuk status media. Admin: ke grup ini. Owner: ketik .swgc setting untuk tombol target — grup ini, grup pilihan, atau semua grup (boleh dari chat pribadi)', 'swgc Rapat jam 8 malam'),
      I('infogc', 'Info lengkap grup'),
      I('listadmin', 'Daftar admin grup'),
      I('del', 'Hapus pesan (reply pesannya)'),
      I('leave', 'Bot keluar dari grup (owner)')] },
    { sub: 'Aktivitas & Pengaturan Lanjutan', items: [
      I('topchat [jumlah]', 'Peringkat anggota paling aktif ngobrol (dihitung dari pesan biasa)', 'topchat 10'),
      I('resettopchat', 'Reset peringkat aktif grup (admin)'),
      I('listreq', 'Lihat daftar yang meminta bergabung (grup dengan persetujuan admin)'),
      I('terimareq [all|N]', 'Terima semua atau N permintaan pertama (admin, bot harus admin)', 'terimareq 5'),
      I('tolakreq [all|N]', 'Tolak semua atau N permintaan pertama'),
      I('ephemeral <off|24j|7h|90h>', 'Atur pesan sementara grup', 'ephemeral 7h'),
      I('setppgc', 'Kirim / reply foto untuk jadi foto grup'),
      I('delppgc', 'Hapus foto grup')] },
    { sub: 'Penjaga Grup (per grup)', items: [
      I('antilink <off|on|semua|kick>', 'Admin: on = hapus link grup WA, semua = hapus semua link, kick = hapus + keluarkan pengirim (admin grup tidak terkena)', 'antilink kick'),
      I('antitoxic <on|off>', 'Admin: hapus kata kasar bawaan bot di grup ini'),
      I('addfilter <kata>', 'Admin: tambah kata terlarang khusus grup ini (maks 60)', 'addfilter judi'),
      I('delfilter <kata>', 'Admin: hapus kata dari filter'),
      I('listfilter', 'Daftar kata terlarang grup'),
      I('mute <@user|reply>', 'Admin: bisukan anggota, pesannya otomatis dihapus dan perintahnya diabaikan'),
      I('unmute <@user|reply>', 'Admin: buka mute'),
      I('listmute', 'Daftar anggota yang dimute'),
      I('slowmode <detik|off>', 'Admin: jeda minimal antar pesan tiap anggota, 3-3600 detik; admin bebas', 'slowmode 10'),
      I('botoff', 'Admin: bot hanya melayani admin di grup ini'),
      I('boton', 'Admin: bot kembali melayani semua anggota'),
      I('grupsetting', 'Ringkasan semua pengaturan penjaga, welcome, dan jadwal grup ini')] },
    { sub: 'Welcome & Goodbye Khusus Grup', items: [
      I('welcome <on|off|reset>', 'Admin: hidupkan / matikan kartu sambutan di grup ini (menimpa pengaturan bot)', 'welcome on'),
      I('goodbye <on|off|reset>', 'Admin: hidupkan / matikan kartu perpisahan'),
      I('setwelcome <teks>', 'Admin: teks sambutan sendiri. Variabel: @user @group @count', 'setwelcome Halo @user, selamat datang di @group!'),
      I('setgoodbye <teks>', 'Admin: teks perpisahan sendiri'),
      I('resetwelcome', 'Kembalikan teks sambutan ke bawaan'),
      I('resetgoodbye', 'Kembalikan teks perpisahan ke bawaan'),
      I('cekwelcome', 'Lihat pengaturan welcome & goodbye grup ini')] },
    { sub: 'Jadwal & Keaktifan', items: [
      I('jadwalbuka <jam>', 'Admin: grup dibuka otomatis tiap hari (24 jam, zona waktu bot)', 'jadwalbuka 06:00'),
      I('jadwaltutup <jam>', 'Admin: grup ditutup otomatis tiap hari', 'jadwaltutup 22:00'),
      I('hapusjadwal [buka|tutup|semua]', 'Admin: hapus jadwal'),
      I('listjadwal', 'Lihat jadwal buka/tutup grup'),
      I('cekinaktif [hari]', 'Admin: daftar anggota yang tidak tercatat ngobrol dalam N hari (bawaan 14)', 'cekinaktif 30'),
      I('kickinaktif [hari] ya', 'Admin: keluarkan anggota tidak aktif (maks 25 per perintah, admin tidak ikut, butuh kata ya)', 'kickinaktif 30 ya')] },
    { sub: 'Otomatis (atur lewat .setting)', items: [
      I('set welcome on', 'Kartu sambutan (canvas kota + foto profil) saat member masuk'),
      I('set goodbye on', 'Kartu perpisahan saat member keluar'),
      I('set adminnotif on', 'Kartu otomatis saat ada yang dipromote / didemote admin'),
      I('set wajibdaftar on', 'Wajib daftar sebelum memakai bot'),
      I('set antilink on', 'Hapus link grup WA dari non-admin'),
      I('set antitoxic on', 'Hapus kata kasar dari non-admin')] }] },

  { id: 'hiburan', title: 'HIBURAN & CEK', glyph: '𓆣', desc: 'Cek sifat dengan animasi, tebak-tebakan, truth or dare', groups: [
    { sub: 'Cek Sifat (loading animasi, hasil 0-100%)', items: [
      I('cek <sifat> [@user]', 'Cek sifat dengan loading bergerak sampai 100%, lalu hasil acak + penilaian; bisa tag orang atau reply pesannya. Bisa juga langsung .cek<sifat>', 'cek ganteng @budi'),
      I('cek<sifat>', 'Sifat bagus: ganteng, cantik, imut, keren, pintar, jenius, kaya, sultan, baik, sabar, rajin, setia, sholeh, sholehah, lucu, jago, pemberani, dermawan, bijak, hoki, sigma, jujur, sopan, ramah, tulus, kuat, bahagia, romantis, bersyukur, tegas, karismatik', 'cekcantik'),
      I('cek<sifat>', 'Sifat buruk: kacung, bodoh, jelek, miskin, malas, pelit, sombong, cupu, noob, gabut, jomblo, bucin, toxic, lemot, baper, pelupa, alay, gila, kepo, ngeselin, bau, jahat, licik, kejam, sadis, serakah, curang, rakus, pemarah, galak, cerewet, nakal, genit, playboy, munafik, pendendam, penakut, lebay, julid, sirik', 'cekkacung')] },
    { sub: 'Permainan Grup', items: [
      I('tebak [kata|ibukota|hitung|peribahasa]', 'Tebak-tebakan di chat; jawab langsung dalam 60 detik', 'tebak ibukota'),
      I('petunjuk / nyerah / skortebak', 'Bantuan huruf, lihat jawaban, papan skor'),
      I('mastermind', 'Tebak 4 angka rahasia (tidak ada yang kembar); bot memberi petunjuk tepat dan salah tempat, semua orang boleh menebak, menang dapat gold RPG. .mastermind papan / nyerah', 'mastermind'),
      I('tebakbendera', 'Tebak negara dari emoji bendera dalam 45 detik, menang dapat gold RPG. .tebakbendera petunjuk / nyerah', 'tebakbendera'),
      I('tebakwarna', 'Bot menampilkan kotak warna, tebak NAMA warnanya dalam 40 detik; menang dapat poin dan gold RPG. .tebakwarna petunjuk / nyerah', 'tebakwarna'),
      I('hitungbenda [mudah|sedang|sulit]', 'Hitung jumlah lingkaran, kotak, dan segitiga di gambar acak buatan bot; ketik angkanya, yang pertama tepat menang', 'hitungbenda sulit'),
      I('siapakahaku', 'Teka-teki "Siapakah aku?" dengan 3 petunjuk bertahap; makin sedikit petunjuk, makin besar poin. .siapakahaku petunjuk / nyerah', 'siapakahaku'),
      I('cepatketik [mudah|sedang|sulit]', 'Adu cepat mengetik kalimat dari bot; yang pertama persis sama menang, waktu dan kata per menit dicatat', 'cepatketik sulit'),
      I('truth / dare', 'Pertanyaan jujur atau tantangan'),
      I('ship @a @b', 'Tingkat kecocokan dua orang'),
      I('khodam [@user]', 'Cek khodam (hiburan)'),
      I('wwcreate', 'Werewolf: buka lobi di grup (5-20 pemain; aksi malam via chat pribadi bot)'),
      I('wwjoin', 'Werewolf: gabung lobi'),
      I('wwstart', 'Werewolf: mulai game (host)'),
      I('wwvote <no|0>', 'Werewolf: voting gantung siang hari'),
      I('wwhelp', 'Panduan lengkap Werewolf & peran'),
      I('greet [on|off|test]', 'Sambutan otomatis untuk Dev/Owner/rank tinggi/clan/party top (admin grup)'),
      I('rate [topik] [@user]', 'Persentase acak harian'),
      I('suit / dadu / koin / pilih / tanya', 'Permainan acak singkat'),
      I('slot', 'Mesin slot hieroglif; tiga simbol sama = jackpot (tanpa taruhan gold)')] },
    { sub: 'Game Kartu & Roulette', items: [
      I('hilo', 'Hi-Lo kartu: jawab langsung "tinggi" atau "rendah"; tiap tebakan benar menambah streak, salah = hangus', 'hilo'),
      I('hiloambil / hilostop', 'Bank poin sebesar streak (masuk .topgame) atau menyerah'),
      I('roulette [mulai|batal]', 'Roulette peluru kosong untuk grup (2–8 pemain, 1 dari 6 ruang berisi): buka lobi, ikut, lalu giliran .tembak; penyintas terakhir menang poin', 'roulette mulai'),
      I('tembak', 'Tarik pelatuk saat gilamu di roulette (45 detik)')] },
    { sub: 'Gambar Acak', items: [
      I('meme', 'Meme acak'),
      I('kucing', 'Foto kucing acak'),
      I('anjing', 'Foto anjing acak'),
      I('pokemon [nama|no]', 'Info Pokémon dengan artwork dan stat; tanpa nama = acak', 'pokemon pikachu')] },
    { sub: 'Kata Acak', items: [
      I('fakta', 'Fakta unik acak'),
      I('pantun', 'Pantun acak'),
      I('gombal', 'Gombalan acak'),
      I('bijak', 'Kata bijak acak'),
      I('receh', 'Jokes receh acak')] }] },

  { id: 'ai', title: 'AI (GROQ + GEMINI + KIMI + FISH + DUCK)', glyph: '𓅓', desc: 'Tanya jawab, koding, alat tulis, baca gambar, suara ke teks, pengubah suara Fish AI, Duck.ai', groups: [
    { sub: 'Tanya Jawab & Koding', items: [
    I('ai <pertanyaan>', 'Tanya apa saja; AI mengingat percakapan 30 menit; reply pesan = konteks', 'ai kenapa langit biru?'),
    I('aiclear', 'Hapus ingatan percakapan AI-mu'),
    I('agent <pertanyaan>', 'AI Agent dengan kartu animasi alur (Pesan, Model, Memory, Tools, Balasan); jawaban dikirim di bawah kartu dengan tombol Salin; alias .agen .omp', 'agent jelaskan cara kerja DNS'),
    I('kimi <permintaan>', 'Kimi, gadis ahli koding: tulis, perbaiki, jelaskan, ubah bahasa, dan review kode; reply pesan berisi kode untuk memberi konteks; kode panjang dikirim juga sebagai file', 'kimi buatkan bot Telegram sederhana dengan Node.js'),
    I('kimiclear', 'Hapus ingatan percakapan koding bersama Kimi'),
    I('duckai <pertanyaan>', 'Tanya Duck.ai (teks, reasoning, sumber web, + gambar AI bila diminta). Proses 20–90 dtk, butuh puppeteer-real-browser', 'duckai jelaskan quantum computing singkat'),
    I('translate <bahasa> <teks>', 'Terjemahkan teks (boleh reply pesan)', 'translate en selamat pagi'),
    I('ringkas', 'Ringkas teks panjang menjadi poin-poin (reply pesan atau tempel teks)'),
    I('guildmaster <tanya>', 'Guild Master AI: saran build, farming, dan craft sesuai statmu', 'guildmaster cara bikin Dragon Slayer?')] },
    { sub: 'Alat Tulis AI', items: [
      I('parafrase <teks>', 'Tulis ulang dengan kata lain, 2 versi (boleh reply pesan)', 'parafrase Saya mohon maaf atas keterlambatan'),
      I('koreksi <teks>', 'Perbaiki ejaan & tata bahasa beserta daftar perubahannya'),
      I('formal <teks>', 'Ubah ke bahasa baku/sopan untuk surat atau chat kerja'),
      I('gaul <teks>', 'Ubah ke bahasa santai anak muda'),
      I('eli5 <topik>', 'Jelaskan seperti ke anak 5 tahun', 'eli5 apa itu inflasi'),
      I('caption <topik>', '4 pilihan caption media sosial + hashtag', 'caption liburan ke pantai'),
      I('balasan', 'Reply pesan yang kamu terima: AI beri 3 saran balasan (sopan, santai, tegas)'),
      I('judul <topik>', '6 ide judul artikel/video/konten'),
      I('email <poin-poin>', 'Susun email profesional lengkap dari poin singkat', 'email izin tidak masuk besok, sakit')] },
    { sub: 'Kreatif & Perencana AI', items: [
      I('cerita <tema>', 'Cerita pendek berjudul (±250 kata)', 'cerita kucing yang takut hujan'),
      I('puisi <tema>', 'Puisi 3 bait dengan judul', 'puisi senja di pelabuhan'),
      I('resepai <bahan>', 'Tiga ide masakan dari bahan yang kamu punya, lengkap dengan langkah', 'resepai telur, kol, nasi sisa'),
      I('carinama <konsep>', '10 ide nama kreatif beserta alasannya (bisnis, akun, proyek, hewan)', 'carinama kedai kopi mahasiswa'),
      I('rencana <tujuan>', 'Rencana langkah demi langkah dengan perkiraan waktu dan risiko', 'rencana belajar bahasa Jepang 6 bulan'),
      I('debat <topik>', 'Argumen pro dan kontra yang seimbang', 'debat sekolah lima hari')] },
    { sub: 'Mata & Telinga AI', items: [
      I('ocr', 'Kirim / reply foto: salin semua teks di dalamnya (nota, buku, papan, soal)'),
      I('lihat [pertanyaan]', 'Kirim / reply foto: jelaskan isinya atau jawab pertanyaan tentang gambar', 'lihat ini makanan apa?'),
      I('stt [id|en] [ringkas]', 'Reply voice note / audio / video: ubah jadi teks, opsional langsung diringkas', 'stt ringkas'),
      I('imagine <deskripsi> [--wide|--tall] [--anime|--foto|--3d]', 'Buat gambar dari teks dengan AI', 'imagine kucing astronaut di bulan --anime')] },
    { sub: 'Fish AI — Pengubah Suara AI (satu perintah)', items: [
      I('fishai [suara|teks|sub-perintah]', 'SATU perintah untuk semua. Reply voice note / audio / video = suaranya diganti suara AI. Tanpa reply + teks = teks jadi suara (maks 800 karakter). Sub-perintah: cari <kata> [bahasa] • pilih <no|id> [nama] • suaraku • hapus <no> • speed <0.5-2> • klon <nama> (premium, hanya suaramu sendiri / seizin pemilik) • status (owner) • bantuan', 'fishai cari anime id')] }] },

  { id: 'dunia', title: 'DUNIA', glyph: '𓇳', desc: 'Kalender, salat, cuaca, kurs, gempa, kripto, pengingat, weton', groups: [
    { sub: 'Gempa & Kripto', items: [
      I('gempa [dirasakan|m5]', 'Gempa terbaru BMKG lengkap dengan peta guncangan; dirasakan = daftar yang dirasakan, m5 = gempa M5.0+', 'gempa dirasakan'),
      I('kripto [koin ...]', 'Harga kripto realtime dalam rupiah & dolar + perubahan 24 jam; tanpa koin = 8 teratas (btc, eth, sol, doge, dll)', 'kripto btc eth')] },
    { sub: 'Scraper Web', items: [
      I('kabar <sumber>', 'Berita terbaru langsung dari RSS media: detik, cnn, cnbc, tempo, republika, suara', 'kabar cnn'),
      I('trending', '12 topik yang sedang ramai dicari di Google Trends Indonesia'),
      I('kbbi <kata>', 'Arti kata dari KBBI online', 'kbbi gawai'),
      I('resep <nama>', 'Cari resep masakan di Cookpad, 8 hasil teratas dengan tautan', 'resep ayam geprek'),
      I('emas', 'Harga emas Antam hari ini per ukuran (0.5 gr sampai 1 kg)'),
      I('og <url>', 'Pratinjau tautan: judul, deskripsi, penulis, dan gambar', 'og https://contoh.com/artikel'),
      I('artikel <url>', 'Ambil isi teks utama sebuah artikel web tanpa iklan dan menu', 'artikel https://contoh.com/berita/1')] },
    { sub: 'Al-Quran & Berita', items: [
      I('quran <surah> [ayat|awal-akhir]', 'Teks Arab + terjemahan Indonesia (maks 10 ayat); surah bisa nama atau nomor, atau format 2:255', 'quran yasin 1-5'),
      I('surah [nama|no]', 'Daftar 114 surah beserta jumlah ayat, atau info satu surah', 'surah kahf'),
      I('ayatacak', 'Satu ayat Al-Quran acak lengkap dengan terjemahan'),
      I('asmaulhusna [no|kata]', '99 nama Allah beserta artinya; cari lewat nomor atau kata', 'asmaulhusna pemaaf'),
      I('berita [kategori]', '8 berita terbaru Antara News: terkini, politik, ekonomi, hukum, olahraga, teknologi, dunia, hiburan, otomotif', 'berita ekonomi')] },
    { sub: 'Chrona — Penjaga Kalender', items: [
      I('tanggal [bulan] [tahun]', 'Kalender BERGAMBAR: hari ini, Hijriah, weton, libur, dan cuti bersama', 'tanggal maret 2027'),
      I('libur [tahun|bulan]', 'Daftar libur nasional dan cuti bersama (SKB 2026-2027)', 'libur agustus'),
      I('hitunghari <tanggal>', 'Hitung mundur ke tanggal tertentu + jumlah hari kerja', 'hitunghari 17-08-2027'),
      I('tambahhari <n> [tanggal]', 'Tanggal setelah / sebelum n hari', 'tambahhari 100'),
      I('umur <tanggal lahir>', 'Umur lengkap, ulang tahun berikutnya, zodiak, shio, weton', 'umur 31-01-2000')] },
    { sub: 'Pak Bilal — Penjaga Waktu Salat', items: [
      I('salat [kota]', 'Jadwal salat 8 waktu + hitung mundur salat berikutnya', 'salat bandung'),
      I('kiblat [kota]', 'Arah kiblat dalam derajat dan jarak ke Ka\'bah', 'kiblat surabaya')] },
    { sub: 'Kumo — Pengamat Cuaca', items: [
      I('cuaca [kota]', 'Cuaca sekarang dan prakiraan 3 hari + saran bawaan', 'cuaca medan')] },
    { sub: 'Alma — Sekretaris Pribadi', items: [
      I('harini', 'Ringkasan hari ini: tanggal, salat, cuaca, pengingat, RPG, kutipan'),
      I('ingatkan <waktu> <pesan>', 'Pasang pengingat: 30m, 2j, 07:00, besok 08:30, setiap 06:00', 'ingatkan 30m minum obat'),
      I('pengingat', 'Lihat semua pengingat aktif'),
      I('hapuspengingat <no>', 'Hapus pengingat berdasarkan nomor', 'hapuspengingat 1'),
      I('setkota <kota>', 'Simpan kota default untuk salat, cuaca, dan ringkasan', 'setkota bandung'),
      I('setlahir <tanggal>', 'Simpan tanggal lahir untuk umur, weton, zodiak', 'setlahir 31-01-2000')] },
    { sub: 'Kak Duit, Takeshi, Madam Zora', items: [
      I('kurs [jumlah] <dari> <ke>', 'Kurs dan konversi mata uang', 'kurs 100 usd idr'),
      I('hitung <ekspresi>', 'Kalkulator: persen, akar, pangkat, fungsi', 'hitung 15% dari 200000'),
      I('weton [tanggal]', 'Weton Jawa dan arti neptu (hiburan)', 'weton 31-01-2000'),
      I('zodiak [tanggal]', 'Zodiak dan sifat umumnya (hiburan)'),
      I('shio [tanggal|tahun]', 'Shio berdasarkan tahun lahir (hiburan)', 'shio 2000')] }] },

  { id: 'anime', title: 'ANIME', glyph: '𓆣', desc: 'Anime & manga: cari, detail, karakter, seiyuu, genre, trailer, jadwal, tebak adegan', groups: [{ items: [
    I('anime <judul>', 'Detail anime lengkap: poster, skor, genre, studio, sinopsis, dan tempat nonton resmi (data MyAnimeList)', 'anime frieren'),
    I('animecari <judul>', 'Daftar hasil pencarian anime (10 teratas)', 'animecari naruto'),
    I('bacamanga <judul> [--id|--en]', 'Baca manga / manhwa langsung di chat (sumber MangaDex). Lanjutan: <no> pilih • bab [hal] • baca <chapter> [hal] • unduh <chapter|1-5> [pdf|cbz] [hd] untuk offline • lanjut', 'bacamanga solo leveling --id'),
    I('novel <judul|penulis> [--en|--id]', 'Baca novel domain publik (Project Gutenberg) di chat. Lanjutan: <no> detail+sampul • baca [no] [hal] • unduh [no] [epub|pdf|txt] — epub menyimpan ilustrasi untuk offline • lanjut', 'novel alice in wonderland'),
    I('animetop', 'Top 10 anime rating tertinggi'),
    I('animemusim', 'Anime yang sedang tayang musim ini'),
    I('animejadwal [hari]', 'Jadwal tayang per hari; tanpa hari = hari ini', 'animejadwal sabtu'),
    I('animerandom', 'Rekomendasi anime acak'),
    I('animekarakter <nama>', 'Profil karakter: foto, anime asal, pengisi suara, deskripsi', 'animekarakter frieren'),
    I('manga <judul>', 'Detail manga / manhwa / novel ringan: skor, chapter, pengarang, sinopsis', 'manga one piece'),
    I('mangatop', 'Top 10 manga rating tertinggi'),
    I('animeupcoming', 'Anime yang akan tayang'),
    I('animegenre [genre]', 'Daftar genre, atau 10 anime terbaik dari satu genre (boleh nama Indonesia: aksi, komedi, romantis, horor...)', 'animegenre komedi'),
    I('animerekomendasi <judul>', 'Anime mirip / rekomendasi komunitas MyAnimeList', 'animerekomendasi naruto'),
    I('animetrailer <judul>', 'Tautan trailer resmi', 'animetrailer frieren'),
    I('animeepisode <judul> [hal]', 'Daftar episode + tanggal tayang, 15 per halaman', 'animeepisode attack on titan 2'),
    I('animeseiyuu <nama>', 'Profil pengisi suara beserta peran utamanya', 'animeseiyuu Kana Hanazawa'),
    I('animebandingkan <A> | <B>', 'Adu dua anime: skor, peringkat, popularitas, episode', 'animebandingkan naruto | bleach'),
    I('animelist [tambah|selesai|hapus]', 'Daftar tontonan pribadimu (maks 50)', 'animelist tambah frieren'),
    I('animegambar [kategori]', 'Gambar anime acak yang aman: waifu, neko, shinobu, megumin, hug, pat, smile, wave, dance, dll', 'animegambar neko'),
    I('animequote', 'Kutipan anime acak'),
    I('animescene', 'Reply screenshot adegan anime: bot menebak judul, episode, dan menit adegannya (trace.moe)'),
    I('nekopoi [home|latest|search|series|episode|stream|schedule|...]', 'Scraper NekoPoi (konten dewasa): cari, list kategori, detail seri/episode, resolve stream', 'nekopoi search milk')] }] },

  { id: 'saluran', title: 'SALURAN WHATSAPP', glyph: '𓆗', desc: 'Cek ID saluran, ikuti, reaksi, kirim ke saluran', groups: [{ items: [
    I('idch <link saluran>', 'Cek ID saluran (xxxx@newsletter) beserta nama, pengikut, dan status; ada tombol Salin ID dan Salin Tautan. Bisa juga reply pesan berisi link, atau pesan yang diteruskan dari saluran', 'idch https://whatsapp.com/channel/0029VaXXXXXXXX'),
    I('infoch <link saluran>', 'Info saluran lengkap: deskripsi, tanggal dibuat, reaksi, peran akun bot'),
    I('followch <link saluran>', 'Akun bot mengikuti saluran (owner & premium)'),
    I('unfollowch <link saluran>', 'Akun bot berhenti mengikuti saluran'),
    I('reactch <link postingan> [emoji]', 'Beri reaksi ke satu postingan saluran; tanpa emoji dipilih acak', 'reactch https://whatsapp.com/channel/0029VaXXXX/123 🔥'),
    I('swch <link saluran> <teks>', 'Posting ke saluran lewat link saluran (versi saluran dari swgc). Kirim / reply foto, video, atau audio + .swch <link> [caption] untuk posting media. Akun bot harus admin / pemilik saluran (owner & premium)', 'swch https://whatsapp.com/channel/0029VaXXXX Halo semuanya'),
    I('playch <link saluran> <judul>', 'Kirim musik, video, atau foto ke saluran (lihat bagian Unduh)')] }] },

  { id: 'tools', title: 'TOOLS', glyph: '𓏏', desc: 'Hosting Vercel, QR, ID, konverter, alat teks, alat web', groups: [
    { sub: 'Alat Web', items: [
      I('ssweb <url> [hp|layar]', 'Screenshot situs halaman penuh; hp = tampilan ponsel, layar = layar pertama saja', 'ssweb nasa.gov'),
      I('shortlink <url>', 'Perpendek link (is.gd)', 'shortlink https://situs.com/artikel-panjang'),
      I('github <user|user/repo>', 'Profil pengguna atau info repo GitHub', 'github torvalds/linux'),
      I('npm <paket>', 'Versi, lisensi, dan unduhan mingguan paket npm', 'npm axios'),
      I('negara <nama>', 'Info negara: bendera, ibu kota, populasi, bahasa, mata uang (boleh nama Indonesia)', 'negara jepang'),
      I('tourl', 'Kirim / reply foto, video, audio, dokumen, atau stiker → tautan publik (catbox; maks 50 MB)'),
      I('gsearch <kata>', 'Cari di web (Google; cadangan DuckDuckGo & Bing): judul, tautan, cuplikan', 'gsearch site:github.com baileys'),
      I('ghsearch <kata>', 'Cari repo GitHub (urut bintang; boleh filter language:js stars:>100). ghsearch user <kata> untuk pengguna', 'ghsearch whatsapp bot language:javascript'),
      I('ghdl <no|repo> [cabang]', 'Unduh repo GitHub sebagai .zip (no = nomor hasil ghsearch terakhir; maks 50 MB)', 'ghdl 2'),
      I('ghdl file <no|repo> <path>', 'Unduh SATU file dari repo apa adanya; tautan .../blob/cabang/path juga bisa', 'ghdl file nodejs/node README.md'),
      I('cekweb <url>', 'Cek situs: status HTTP, waktu respons, redirect, server, judul halaman', 'cekweb google.com'),
      I('cekssl <domain>', 'Cek sertifikat SSL: penerbit, masa berlaku, sisa hari', 'cekssl github.com')] },
    { sub: 'Hosting Web', items: [
      I('vercel <nama> <kode html>', 'Hosting HTML ke Vercel; hasilnya tautan nama.vercel.app. Bisa juga reply kode HTML, kirim / reply file .html, atau .zip berisi index.html + aset. Nama yang sama dipakai lagi = situs diperbarui (owner & premium)', 'vercel tokoku <h1>Halo</h1>'),
      I('vercel list', 'Daftar situsmu yang sudah di-host'),
      I('vercel del <nama>', 'Hapus situs dari Vercel')] },
    { sub: 'ID & Profil', items: [
      I('idgc [link grup]', 'ID grup (tanpa link = grup ini)'),
      I('cekgc <link grup>', 'Info grup dari link undangan: nama, ID, anggota, pembuat, deskripsi'),
      I('cekid [@user]', 'ID pengirim, chat ini, dan orang yang di-reply / ditandai'),
      I('getpp [@user]', 'Ambil foto profil seseorang'),
      I('getbio [@user]', 'Ambil bio seseorang')] },
    { sub: 'Media', items: [
      I('qr <teks|tautan>', 'Buat kode QR', 'qr https://example.com'),
      I('toimg', 'Reply stiker: ubah jadi gambar (stiker animasi jadi video)'),
      I('tomp3', 'Reply video / audio: ubah jadi mp3'),
      I('tovn', 'Reply video / audio: ubah jadi pesan suara')] },
    { sub: 'Jaringan & Analisis Teks', items: [
      I('dns <domain> [A|AAAA|MX|TXT|NS|CNAME]', 'Cek catatan DNS sebuah domain (Cloudflare DoH)', 'dns google.com MX'),
      I('cekip [ip|domain]', 'Lokasi perkiraan dan penyedia sebuah IP atau domain', 'cekip 1.1.1.1'),
      I('domaininfo <domain>', 'Registrar, tanggal dibuat dan kedaluwarsa, nameserver (RDAP)', 'domaininfo example.com'),
      I('teksinfo <teks|reply>', 'Jumlah kata, karakter, kalimat, paragraf, waktu baca, dan kata terbanyak'),
      I('bandingteks A | B', 'Tingkat kemiripan dua teks dan kata yang berbeda', 'bandingteks saya makan nasi | saya makan mie'),
      I('cekpass <sandi>', 'Perkiraan kekuatan kata sandi beserta saran (dihitung lokal, tidak disimpan)', 'cekpass Biru#Laut_Senja_2026')] },
    { sub: 'Dokumen & Pengetahuan', items: [
      I('topdf [Judul | isi]', 'Foto jadi PDF, atau teks jadi PDF (reply foto / reply teks / ketik langsung)', 'topdf Notulen | Rapat dimulai pukul 9'),
      I('wiki [bahasa] <topik>', 'Ringkasan Wikipedia lengkap dengan foto dan tautan (bawaan Indonesia, cadangan Inggris)', 'wiki Candi Borobudur'),
      I('kamus <kata>', 'Arti kata bahasa Inggris: kelas kata, definisi, contoh kalimat, lafal', 'kamus serendipity')] },
    { sub: 'Alat Teks (offline)', items: [
      I('enc64 / dec64 <teks>', 'Enkode dan dekode base64'),
      I('hash [md5|sha1|sha256|sha512] <teks>', 'Hitung hash teks', 'hash sha256 halo'),
      I('pass [panjang]', 'Kata sandi acak yang kuat (6-64 karakter)', 'pass 20'),
      I('uuid', 'Buat UUID acak'),
      I('balik / besar / kecil / kapital <teks>', 'Balik teks, huruf besar, huruf kecil, huruf awal kapital'),
      I('rot13 <teks>', 'Sandi rot13'),
      I('morse / demorse <teks>', 'Teks ke morse dan sebaliknya', 'morse sos'),
      I('biner / debiner <teks>', 'Teks ke biner dan sebaliknya'),
      I('hitungkata <teks>', 'Hitung karakter, kata, kalimat, baris, dan waktu baca')] }] },

  { id: 'praktis', title: 'ALAT PRAKTIS', glyph: '𓅓', desc: 'Habit, mood, keuangan, matematika, sandi, warna, zakat, hijriah, konversi satuan', groups: [
    { sub: 'Konversi & Rumus', items: [
      I('konv <angka> <dari> <ke>', 'Ubah satuan panjang, berat, volume, luas, kecepatan, data, waktu, dan suhu; tanpa tujuan menampilkan semua satuan sejenis', 'konv 100 km mil'),
      I('luas <bangun> <ukuran...>', 'Luas persegi, segitiga, lingkaran, trapesium, jajargenjang, belah ketupat, layang-layang beserta rumusnya', 'luas lingkaran 7'),
      I('keliling <bangun> <ukuran...>', 'Keliling persegi, persegi panjang, segitiga, lingkaran', 'keliling persegipanjang 8 5'),
      I('volume <bangun> <ukuran...>', 'Volume kubus, balok, tabung, kerucut, bola, limas', 'volume tabung 7 10')] },
    { sub: 'Finansial', items: [
      I('thr <gaji> <masa kerja bulan>', 'Perkiraan THR sesuai masa kerja', 'thr 5jt 8'),
      I('laba <modal> <jual> [jumlah]', 'Laba/rugi, margin, dan markup per unit maupun total', 'laba 80rb 100rb 50')] },
    { sub: 'Produktivitas', items: [
      I('habit [tambah|cek|hapus]', 'Habit tracker: kebiasaan harian, streak, dan progres 7 hari', 'habit tambah Olahraga'),
      I('mood [1-5] [catatan]', 'Jurnal suasana hati; riwayat dan statistik mingguan/bulanan', 'mood 4 hari ini lancar'),
      I('stopwatch [start|lap|stop]', 'Stopwatch pribadi dengan lap, tetap jalan walau bot restart', 'stopwatch start')] },
    { sub: 'Keuangan', items: [
      I('patungan <total> <orang> [pajak%] [service%]', 'Bagi tagihan + pajak + service + pembulatan', 'patungan 450rb 5 10 5'),
      I('cicilan <pokok> <bunga%/thn> <bulan> [flat|anuitas]', 'Simulasi cicilan/kredit dan total bunga', 'cicilan 12jt 12 12 flat'),
      I('diskon <harga> <diskon%> [ppn%]', 'Harga setelah diskon bertingkat dan PPN', 'diskon 500rb 50+20 11'),
      I('terbilang <angka>', 'Angka jadi kata bahasa Indonesia (kwitansi)', 'terbilang 1250000')] },
    { sub: 'Matematika', items: [
      I('prima <n>', 'Cek bilangan prima', 'prima 97'),
      I('faktor <n>', 'Faktorisasi prima dan daftar pembagi', 'faktor 360'),
      I('fpb <a> <b> ..', 'Faktor persekutuan terbesar', 'fpb 48 18'),
      I('kpk <a> <b> ..', 'Kelipatan persekutuan terkecil', 'kpk 4 6 10'),
      I('fibonacci <n>', 'Deret Fibonacci n suku', 'fibonacci 15'),
      I('faktorial <n>', 'Faktorial angka sampai 1000', 'faktorial 20')] },
    { sub: 'Sandi & Tools', items: [
      I('encode <metode> <teks>', 'Encode: base64, hex, biner, url, rot13, caesar, balik', 'encode base64 halo'),
      I('decode <metode> <teks>', 'Decode teks dengan metode yang sama', 'decode base64 aGFsbw=='),
      I('lorem [paragraf] [id]', 'Teks dummy Lorem Ipsum atau versi Indonesia', 'lorem 2 id'),
      I('warna <hex|rgb|hsl|nama>', 'Kartu gambar: HEX/RGB/HSL, palet harmoni, kontras WCAG', 'warna #ff6b35'),
      I('unshorten <tautan>', 'Buka tautan pendek dan lihat tujuan akhir dengan aman', 'unshorten https://bit.ly/xxxx'),
      I('ampremium [kirim|verif|refresh|sesi|hapus]', 'Alight Motion Premium via magic link: kirim link ke email → verifikasi → aktivasi premium (sesi lokal)', 'ampremium kirim email@gmail.com')] },
    { sub: 'Religi & Sosial', items: [
      I('zakat <penghasilan|maal|emas|fitrah> ..', 'Kalkulator zakat (harga emas/beras diisi manual)', 'zakat penghasilan 8jt 1500000'),
      I('hijri [tanggal]', 'Masehi ⇄ Hijriah + hitung mundur 1 Ramadan', 'hijri 1 ramadan 1448'),
      I('rep @user', 'Beri +1 reputasi ke teman (1x sehari)', 'rep @628xxx makasih'),
      I('toprep', 'Papan peringkat reputasi')] }] },

  { id: 'ekstra', title: 'FITUR EKSTRA', glyph: '𓆣', desc: 'Buku kas, utang, target, ibadah, diary, hafalan, game kuis, tanggal, jadwal, belanja, absen & giveaway grup', groups: [
    { sub: 'Keuangan Pribadi', items: [
      I('dompet [masuk|keluar|saldo|laporan|riwayat|batas|hapus]', 'Buku kas pribadi: kategori pengeluaran, anggaran bulanan, laporan bulanan', 'dompet keluar 25rb makan nasi padang'),
      I('utang [piutang|hutang|bayar|hapus]', 'Catat utang dan piutang beserta cicilan pembayaran', 'utang piutang Budi 150rb makan'),
      I('target [baru|isi|tarik|hapus]', 'Target menabung dengan progres dan kebutuhan setoran per hari/bulan', 'target baru Laptop 12jt 2027-03-01')] },
    { sub: 'Produktivitas & Belajar', items: [
      I('dasbor', 'Ringkasan hari ini: tugas, habit, mood, ibadah, keuangan, utang, target, hafalan'),
      I('diary [tulis|baca|cari|list|hapus]', 'Buku harian pribadi (hanya di chat pribadi), bisa dicari per kata', 'diary tulis Hari ini belajar sabar'),
      I('hafal [tambah|kuis|lihat|bisa|lupa|daftar]', 'Kartu hafalan dengan pengulangan berjarak (Leitner)', 'hafal tambah ibu kota Jepang | Tokyo')] },
    { sub: 'Ibadah & Refleksi', items: [
      I('ibadah [nama|semua|statistik]', 'Pelacak salat 5 waktu, tahajud, dhuha, tilawah, puasa, sedekah + streak', 'ibadah subuh'),
      I('tasbih [+n|target <n>|total|reset]', 'Penghitung dzikir digital dengan target putaran', 'tasbih +33')] },
    { sub: 'Game Adu Cepat', items: [
      I('anagram [kategori]', 'Susun huruf acak jadi kata; .anahint untuk petunjuk, .anamenyerah', 'anagram hewan'),
      I('kuis [kategori]', 'Kuis pilihan ganda 6 kategori, jawab A/B/C/D di chat', 'kuis sejarah'),
      I('mathrush [mudah|sedang|sulit]', 'Adu cepat hitung, jawab angka langsung', 'mathrush sedang'),
      I('sambungkata', 'Sambung kata di grup; .sambungstop untuk mengakhiri'),
      I('topgame', 'Peringkat poin semua game; .skorku untuk skor pribadi')] },
    { sub: 'Hitung & Tools', items: [
      I('persen <a> <dari|adalah|jadi|naik|turun> <b>', 'Kalkulator persentase serbaguna', 'persen 20 dari 500'),
      I('statistik <angka..>', 'Rata-rata, median, modus, kuartil, simpangan baku', 'statistik 7 8 9 6 10 8'),
      I('kuadrat <a> <b> <c>', 'Akar persamaan kuadrat (termasuk kompleks) dan titik puncak', 'kuadrat 1 -5 6'),
      I('romawi <angka|romawi>', 'Konversi angka ⇄ romawi 1-3999', 'romawi 2026'),
      I('basis <angka> <dari> <ke>', 'Konversi bilangan basis 2-36', 'basis 255 10 16'),
      I('qrwifi <nama> <sandi>', 'Kode QR untuk tersambung ke WiFi', 'qrwifi Rumah_Ku sandi123')] },
    { sub: 'Tagihan & Bacaan', items: [
      I('tagihan [tambah|lunas|batal|hapus]', 'Pengingat tagihan bulanan (listrik, wifi, cicilan, langganan): status telat / dekat / lunas dan total yang belum dibayar', 'tagihan tambah Wifi 350rb 10'),
      I('buku [tambah|baca|selesai|statistik|hapus]', 'Pelacak bacaan: progres halaman, rating bintang, streak membaca', 'buku tambah 320 Atomic Habits')] },
    { sub: 'Ide & Keputusan', items: [
      I('ide <bisnis|konten|coding|cerita|hadiah|nama>', 'Generator ide acak untuk bisnis, konten, proyek coding, cerita, hadiah, nama', 'ide coding'),
      I('makan [pagi|siang|malam|jajan]', 'Bingung makan apa? Dapat satu pilihan utama + dua cadangan', 'makan siang'),
      I('aktivitas [sendiri|bareng|hemat]', 'Ide kegiatan saat bosan', 'aktivitas bareng'),
      I('lempar [jumlah]', 'Lempar koin gambar/angka', 'lempar 3')] },
    { sub: 'Tanggal & Perencanaan', items: [
      I('countdown [tambah <tanggal> <nama> | hapus <no>]', 'Hitung mundur acara penting (ujian, liburan, deadline)', 'countdown tambah 2026-12-31 Tahun Baru'),
      I('umur <tanggal lahir>', 'Umur lengkap (tahun/bulan/hari), total hari, zodiak, hitung mundur ulang tahun', 'umur 2001-08-17'),
      I('selisih <tanggal1> [tanggal2]', 'Selisih dua tanggal dalam hari, minggu, dan tahun/bulan/hari', 'selisih 2026-01-01 2026-12-31'),
      I('tambahhari <tanggal> <±hari>', 'Tanggal setelah ditambah atau dikurangi sekian hari', 'tambahhari hariini 90'),
      I('jadwal [tambah <hari> <jam> <kegiatan> | hariini | besok | hapus <no>]', 'Jadwal mingguan pribadi (kuliah, kerja, les)', 'jadwal tambah senin 08:00 Kuliah')] },
    { sub: 'Belanja & Perjalanan', items: [
      I('belanja [<item> [harga] | centang <no> | hapus <no> | bersih | reset]', 'Daftar belanja dengan perkiraan total dan sisa yang harus dibeli', 'belanja Beras 5kg 70rb'),
      I('bensin <km> <km/liter> <harga/liter> [tol] [orang]', 'Biaya perjalanan: BBM, tol, pergi-pulang, dan patungan per orang', 'bensin 150 12 10rb 80rb 4')] },
    { sub: 'Grup', items: [
      I('absen [mulai|tutup|reset]', 'Daftar hadir grup (admin memulai); anggota .hadir / .izin <alasan> / .sakit', 'absen mulai Rapat Mingguan'),
      I('giveaway <menit> <pemenang> <hadiah>', 'Giveaway grup (admin); anggota ikut dengan .ikut', 'giveaway 10 2 Pulsa 50rb')] }] },

  { id: 'sticker', title: 'STIKER & BRAT', glyph: '𓏏', desc: 'Stiker, brat 15 varian, teks jadi stiker', groups: [
    { sub: 'Dasar', items: [
      I('s [--crop --circle --rounded --resize WxH]', 'Ubah gambar atau video (kirim atau reply) jadi stiker'),
      I('wm <packname>|<author>', 'Ganti packname dan author stiker (reply stiker)', 'wm Xeryuu|PIX'),
      I('smeme <atas>|<bawah>', 'Stiker meme dari gambar (kirim atau reply)', 'smeme Ketika|Kamu Lupa')] },
    { sub: 'Brat (reply teks juga bisa)', items: [
      I('brat [teks]', 'Menu varian brat dengan tombol pilih', 'brat Hai semua'),
      I('bratimg <teks>', 'Brat versi biasa'),
      I('bratgreen <teks>', 'Brat latar hijau'),
      I('bratwhite <teks>', 'Brat latar putih'),
      I('brathd <teks>', 'Brat resolusi tinggi'),
      I('bratanime <teks>', 'Brat gaya anime'),
      I('bratcewek <teks>', 'Brat gaya cewek'),
      I('bratbahlil / bratpatrick / bratsquidward <teks>', 'Brat bergaya karakter'),
      I('bratgojo / bratvermeil <teks>', 'Brat bergaya Gojo atau Vermeil'),
      I('bratvid / bratvid2 <teks>', 'Brat bergerak: kata muncul satu per satu'),
      I('bratgojovid / bratvermeilvid <teks>', 'Brat Gojo / Vermeil bergerak')] },
    { sub: 'Brat Warna (lokal)', items: [
      I('bratwarna [warna] <teks>', 'Brat dengan warna latar bebas: nama warna (pink, ungu, mint, dst) atau hex; warna teks bisa diatur dengan latar/teks', 'bratwarna #222222/kuning Halo'),
      I('bratwarnavid [warna] <teks>', 'Brat warna bergerak: kata muncul satu per satu', 'bratwarnavid ungu Halo semua'),
      I('bratpink / bratdark / bratbiru / bratungu / bratmerah / bratkuning / bratoren / bratmint <teks>', 'Pintasan brat berwarna siap pakai')] },
    { sub: 'Stiker Kreatif', items: [
      I('qc [tema] [teks]', 'Kutipan chat jadi stiker: gelembung pesan bergaya WhatsApp + nama + foto profil. Reply pesan, atau tulis teks sendiri. Tema: gelap, hijau, biru, ungu, merah, pink, putih', 'qc hijau Halo semua'),
      I('outline [warna]', 'Beri garis tepi tebal pada stiker atau gambar (reply), bawaan putih', 'outline kuning')] },
    { sub: 'Teks Jadi Stiker', items: [
      I('ttp <teks>', 'Stiker teks berwarna dengan latar transparan', 'ttp Halo semua'),
      I('attp <teks>', 'Stiker teks yang warnanya berganti-ganti (animasi)', 'attp Halo semua')] }] },

  { id: 'kreasi', title: 'KREASI', glyph: '𓂀', desc: 'Gambar buatan bot: logo teks, tulisan tangan, kartu ucapan, wallpaper, alat foto, carbon, sertifikat, nama', groups: [
    { sub: 'Gambar', items: [
      I('carbon [bahasa] <kode>', 'Kode jadi gambar bergaya jendela editor dengan warna sintaks (reply pesan kode juga bisa)', 'carbon js console.log("Halo")'),
      I('kutipan <teks> | <penulis>', 'Kartu kutipan bergaya poster; warna mengikuti isi teks', 'kutipan Hidup itu seperti anggur | Xeryuu'),
      I('sertifikat <nama> | <judul>', 'Piagam penghargaan dengan nama penerima dan tanda tangan bot', 'sertifikat Budi Santoso | Pengguna Terbaik'),
      I('iqc <teks>', 'Kutipan bergaya chat iPhone; bisa juga reply pesan teks', 'iqc Halo, apa kabar?'),
      I('tofigure', 'Kirim / reply foto karakter → figurin skala 1/7 di meja komputer lengkap dengan kotak kemasan (AI, butuh ~1 menit)'),
      I('toanime [ghibli|shinkai|manga|retro|webtoon] [catatan]', 'Kirim / reply foto → diubah jadi ilustrasi anime (Gemini / Firefly / Kyyz, pilih lewat .set imgprovider). Wajah, rambut, baju, dan pose tetap dikenali; gaya & catatan opsional', 'toanime ghibli rambut jadi biru'),
      I('tochibi [stiker|3d|pastel] [catatan]', 'Kirim / reply foto → karakter chibi imut berkepala besar (Gemini). Beberapa orang dalam foto jadi chibi semua; gaya stiker = latar putih bergaris tepi', 'tochibi stiker pakai topi kucing'),
      I('gimg <deskripsi> [--wide|--tall|--square]', 'Gemini membuat gambar dari teks. Kalau ada foto yang dikirim / di-reply, foto itu yang diedit sesuai deskripsi', 'gimg poster konser jazz --tall'),
      I('editgambar <instruksi>', 'Kirim / reply foto + instruksi: ganti baju, hapus objek, ubah latar, dll. Bagian lain tetap sama. Di .ai juga bisa: "buatkan gambar ..." atau foto + "ganti latar jadi pantai"', 'editgambar hapus orang di belakang')] },
    { sub: 'Teks & Kartu', items: [
      I('logo <gaya> <teks>', 'Teks bergaya jadi banner 1280x640. Gaya: neon, emas, api, es, kromium, retro, 3d, glitch, hijau (juga .logoneon, .logoemas, dst)', 'logo neon Xeryuu'),
      I('tulis [nama=.. tinta=..|] <teks>', 'Teks jadi tulisan tangan di kertas buku bergaris, lengkap dengan nama dan tanggal. Tinta: biru, hitam, merah, hijau, ungu', 'tulis nama=Budi tinta=hitam | Catatan hari ini'),
      I('ucapan <jenis> <nama> | <pesan>', 'Kartu ucapan bertema 1080x1350. Jenis: ultah, lebaran, natal, tahunbaru, nikah, wisuda, semangat, terimakasih, jumat, sembuh', 'ucapan ultah Budi | Panjang umur'),
      I('kartunama <nama> | <jabatan> | <kontak / kontak>', 'Kartu nama modern dengan sampai 3 baris kontak', 'kartunama Budi | Dev | 0812 / a@b.c'),
      I('wallpaper [tema]', 'Wallpaper HP acak 1080x2160, tiap panggilan beda. Tema: aurora, mesh, geometri, gelembung, gelombang, bintang', 'wallpaper aurora')] },
    { sub: 'Alat Foto (kirim atau reply foto)', items: [
      I('resize <lebar>x<tinggi>', 'Ubah ukuran foto; satu sisi saja juga boleh (800x)', 'resize 800x'),
      I('kompres [1-100]', 'Perkecil ukuran file dan tampilkan hemat berapa persen', 'kompres 50'),
      I('bulat', 'Potong jadi lingkaran, PNG transparan (untuk foto profil)'),
      I('persegi', 'Potong bagian tengah jadi kotak 1:1'),
      I('watermark <teks>', 'Tempel teks miring berulang di seluruh foto', 'watermark Budi'),
      I('polaroid [teks]', 'Bingkai polaroid miring dengan keterangan', 'polaroid Liburan'),
      I('putarfoto [derajat]', 'Putar foto (bawaan 90)', 'putarfoto 180'),
      I('balikfoto [v]', 'Balik kiri-kanan, atau atas-bawah dengan v'),
      I('kabur [1-30]', 'Beri efek blur', 'kabur 10'),
      I('terang [-100..100]', 'Atur kecerahan foto', 'terang -20'),
      I('warnafoto', 'Ambil 6 warna dominan dari foto beserta kode hex')] },
    { sub: 'Nama', items: [
      I('namagen <jenis> [jumlah]', 'Pembuat nama acak: fantasi, elf, kurcaci, orc, naga, kerajaan, planet, tim, brand', 'namagen elf 10')] }] },

  { id: 'ajaib', title: 'FITUR AJAIB', glyph: '𓂀', desc: 'Peta langit nyata, pesan tak terlihat, telepati, efek suara & foto, kapsul waktu, seni generatif, fitur mustahil', groups: [
    { sub: 'Langit & Waktu', items: [
      I('langit [kota] [tanggal] [jam]', 'Peta langit NYATA untuk kota & waktu mana pun: Matahari, Bulan + fase, 5 planet, 85 bintang, rasi, Bima Sakti, terbit/terbenam', 'langit Makassar 2026-12-25 20:00'),
      I('bulan [kota] [tanggal]', 'Fase Bulan, umur, jarak ke Bumi, terbit/terbenam, kapan purnama & bulan baru berikutnya', 'bulan Jakarta'),
      I('mesinwaktu <tanggal>', 'Semua tentang satu tanggal: hari, weton, Hijriah, zodiak, shio, fase Bulan, usia sampai detik, ulang tahun berikutnya', 'mesinwaktu 17 agustus 1945'),
      I('kapsul <waktu> <pesan>', 'Kapsul waktu: pesan tersegel yang dibuka bot di chat ini di masa depan (sampai 10 tahun)', 'kapsul 1tahun Semoga sudah sukses'),
      I('kapsulgrup <waktu> <pesan>', 'Kapsul waktu untuk seluruh grup (admin)'),
      I('kapsulku / kapsulbatal <no>', 'Lihat kapsulmu (isi tetap tersegel) atau batalkan')] },
    { sub: 'Pesan Tak Terlihat', items: [
      I('sembunyi <pesan> [| sandi]', 'Sembunyikan pesan di dalam piksel gambar (reply/kirim foto); hasilnya dokumen PNG yang tampak sama, bisa dikunci AES-256', 'sembunyi rapat jam 8 | sandiku'),
      I('ungkap [sandi]', 'Baca pesan tersembunyi dari gambar hasil .sembunyi (reply dokumennya)'),
      I('bisik <rahasia> | <teks biasa>', 'Kirim teks yang tampak biasa tapi menyimpan rahasia (karakter lebar-nol)', 'bisik kode 4821 | Selamat pagi!'),
      I('intip', 'Baca rahasia dari pesan hasil .bisik (reply pesannya)')] },
    { sub: 'Pikiran & Kecerdasan', items: [
      I('telepati angka', 'Bot menebak angka 1-63 yang kamu pikirkan lewat 6 kartu'),
      I('telepati 1089', 'Trik hitung yang selalu berakhir di angka yang sama'),
      I('telepati hewan', 'Bot menebak hewan pikiranmu; jika salah ia BELAJAR hewan & pertanyaan baru (dipakai semua pengguna)'),
      I('tiruon / tiruoff / tirustat / tiru [@user]', 'Bot meniru gaya bicara temanmu dari pesan grupnya (opt-in, bisa dihapus kapan saja)', 'tiru @user')] },
    { sub: 'Fitur Mustahil (hiburan)', items: [
      I('teleport <tujuan>', 'Teleportasi ke mana saja (hasilnya hampir selalu nyasar)', 'teleport Bulan'),
      I('kloning [@user]', 'Kloning dirimu / temanmu lengkap dengan cacat produksi'),
      I('dimensi', 'Kunjungi dimensi paralel: kamu jadi siapa di sana (tetap per hari)'),
      I('sulap <A> jadi <B>', 'Ubah benda apa saja jadi benda lain (jarang berhasil)', 'sulap sendal jadi pesawat'),
      I('tambahumur', 'Beli tambahan umur dengan cicilan'),
      I('hapusingatan [@user]', 'Hapus satu ingatan acak'),
      I('pinjamiq @user <angka>', 'Pinjam IQ dari teman'),
      I('nolgravitasi', 'Matikan gravitasi beberapa detik'),
      I('tukarjiwa @user', 'Tukar jiwa dengan temanmu'),
      I('gandakanuang <jumlah>', 'Penggandaan uang (selalu gagal, aslinya penipuan)'),
      I('ubahcuaca <cuaca>', 'Pesan cuaca ke langit'),
      I('bangkitkan <benda>', 'Hidupkan benda mati'),
      I('bicarahewan <hewan> <teks>', 'Terjemahkan ucapanmu ke bahasa hewan', 'bicarahewan kucing aku lapar'),
      I('hentikanwaktu [detik]', 'Hentikan waktu (jam tidak berubah)'),
      I('paspor', 'Paspor antar dimensi bergambar, tetap untuk tiap orang')] },
    { sub: 'Suara, Musik & Foto', items: [
      I('suara <efek>', 'Ubah voice note/audio/video: tupai, raksasa, robot, alien, gema, gua, balik, nightcore, slowed, telepon, bass, paduan, retro, cepat, lambat, megafon, wanita, pria (reply)', 'suara robot'),
      I('nada <notasi|lagu>', 'Bot memainkan melodi dari teks: lagu siap pakai (twinkle, ode, ultah, elise, jingle) atau notasi sendiri, 3 instrumen', 'nada 8bit bpm=150 E5 E5 - E5'),
      I('morsesuara <teks|morse>', 'Teks → kode morse + suara bip; atau terjemahkan morse balik', 'morsesuara sos'),
      I('efek <nama>', 'Efek foto: sketsa, pixel, glitch, neon, kartun, lukisan, noir, vintage, negatif, cermin, ascii (juga bisa langsung .sketsa dll)', 'sketsa'),
      I('seni <teks> [gaya]', 'Lukisan generatif unik dari teksmu: mandala, galaksi, gelombang, spiro; teks sama = lukisan sama', 'seni Xeryuu galaksi')] }] },

  { id: 'rpg', title: 'XERYUU RPG ISEKAI', glyph: '𓃭', desc: 'Karakter, dungeon, boss, clan, gacha', groups: [
    { sub: 'Karakter', items: [
      I('rpgstart <class>', 'Buat karakter; 6 class pilihan', 'rpgstart mage'),
      I('profil', 'Kartu profil bergambar: level, rank, clan'),
      I('rank', 'Tangga rank guild F sampai EX'),
      I('addstat <str|def|agi|int> <n>', 'Bagikan stat point hasil naik level', 'addstat str 3'),
      I('changeclass <class>', 'Ganti class (stat point dikembalikan)'),
      I('classlist', 'Daftar class beserta skill-nya'),
      I('rpgmenu', 'Panduan singkat RPG')] },
    { sub: 'Party & Raid', items: [
      I('partycreate <nama>', 'Buat party (maks 5 orang): bonus EXP +4% / gold +2% per anggota tambahan', 'partycreate Pasukan Fajar'),
      I('partyinvite @user', 'Undang anggota (leader)'),
      I('partyjoin <nama|id>', 'Gabung party (undangan / party terbuka)'),
      I('partyinfo', 'Info party, anggota, bonus & lantai party dungeon'),
      I('partyleave', 'Keluar dari party'),
      I('partykick @user', 'Keluarkan anggota (leader)'),
      I('partyopen on|off', 'Buka/tutup party untuk siapa saja (leader)'),
      I('partytop', 'Peringkat party terkuat'),
      I('pdungeon', 'Party dungeon co-op estafet (leader, cooldown 5 menit)'),
      I('clanraid [start]', 'Raid boss clan 24 jam (leader memulai, bayar dari kas)'),
      I('raidhit', 'Serang boss raid clan (jeda 10 menit)'),
      I('raidtop', 'Peringkat damage raid')] },
    { sub: 'Skill, Gelar & Rebirth', items: [
      I('skills', 'Skill pasif permanen & poin skill'),
      I('learn <id>', 'Naikkan skill pasif (tebasan, kulit, vital, elang, pemburu, saudagar)', 'learn tebasan'),
      I('skillreset ya', 'Reset skill (bayar gold)'),
      I('gelar', 'Daftar gelar & syarat membukanya'),
      I('settitle <id>', 'Pasang gelar (tampil di sambutan otomatis)', 'settitle pembantai'),
      I('rebirth [confirm]', 'Terlahir kembali di Lv.100+: bonus permanen ATK/DEF/HP/EXP/gold, maks 10x')] },
    { sub: 'Kebun, Pasar & Judi', items: [
      I('kebun', 'Lihat petak kebun & waktu panen'),
      I('tanam <tanaman> [jumlah]', 'Tanam bibit (gandum, wortel, labu, jamur, bungabulan, apelemas)', 'tanam wortel 3'),
      I('panen', 'Panen semua tanaman yang siap'),
      I('pasar [halaman|item]', 'Pasar antar pemain'),
      I('jualpasar <item> <jumlah> <harga>', 'Jual item ke pemain lain (fee 5%)', 'jualpasar iron_ore 20 50'),
      I('belipasar <id> [jumlah]', 'Beli dari listing pemain'),
      I('batalpasar <id>', 'Batalkan listing-mu'),
      I('pasarku', 'Daftar listing-mu'),
      I('coinflip <gold> <head|tail>', 'Judi lempar koin', 'coinflip 500 head'),
      I('rpgslot <gold>', 'Slot isekai (jackpot x60)', 'rpgslot 500'),
      I('rob @user', 'Curi gold di kantong pemain (gold bank aman)')] },
    { sub: 'Bank, Masak & Ekspedisi', items: [
      I('bank', 'Bank guild: saldo, kapasitas (naik sesuai level), dan bunga 2% per hari; gold di bank aman saat kalah'),
      I('setor <jumlah|all>', 'Setor gold ke bank (boleh 5k / 2jt)', 'setor 5k'),
      I('tarikbank <jumlah|all>', 'Tarik gold dari bank', 'tarikbank all'),
      I('cook [id]', 'Masak dari bahan: pulihkan HP/MP dan beri buff ATK / DEF / EXP sementara; tanpa id menampilkan resep', 'cook sup'),
      I('expedisi [pendek|sedang|panjang]', 'Kirim karakter berekspedisi 1 / 3 / 6 jam (waktu nyata); makin lama makin besar hadiah dan risikonya', 'expedisi sedang'),
      I('klaimexp', 'Ambil gold, EXP, dan bahan setelah ekspedisi kembali')] },
    { sub: 'Pencapaian', items: [
      I('achievement [kategori]', 'Daftar 25+ pencapaian (tempur, level, dungeon, harta, koleksi, rutinitas, sosial) dengan progres', 'achievement tempur'),
      I('claimach', 'Klaim semua hadiah pencapaian yang sudah tercapai (gold, EXP, Summon Ticket)')] },
    { sub: 'Petualangan', items: [
      I('hunt', 'Berburu monster di zona yang sesuai levelmu'),
      I('dungeon', 'Dungeon berlantai; boss di tiap lantai kelipatan 5'),
      I('explore', 'Jelajah: peti harta, mata air, jebakan, pedagang misterius'),
      I('mine', 'Menambang bijih dan kristal'),
      I('fish', 'Memancing ikan dan ikan langka'),
      I('chop', 'Menebang kayu dan mencari herba'),
      I('heal', 'Menginap di penginapan guild: HP dan MP pulih penuh (berbayar)'),
      I('rest', 'Istirahat gratis: pulih 30% tiap 5 menit')] },
    { sub: 'PvP & Boss', items: [
      I('duel @user <taruhan>', 'Duel dengan taruhan gold', 'duel @budi 500'),
      I('arena', 'Lawan rival bayangan sebagai latihan'),
      I('worldboss', 'Lihat status boss dunia yang dihadapi bersama'),
      I('attackboss', 'Serang boss dunia; hadiah dibagi sesuai damage')] },
    { sub: 'Ekonomi & Perlengkapan', items: [
      I('daily', 'Hadiah harian dengan bonus streak'),
      I('weekly', 'Hadiah mingguan'),
      I('work', 'Bekerja untuk gold dan EXP'),
      I('shop', 'Lihat toko guild'),
      I('buy <item> [jumlah]', 'Beli barang', 'buy hp_potion 5'),
      I('sell <item> [jumlah]', 'Jual barang; "sell all" menjual semua bahan', 'sell all'),
      I('inv', 'Lihat tas dan perlengkapan terpasang'),
      I('use <item>', 'Pakai potion', 'use hp_potion'),
      I('equip <item>', 'Pasang senjata, armor, atau aksesori', 'equip iron_sword'),
      I('unequip <slot>', 'Lepas perlengkapan (weapon, armor, acc)'),
      I('craft [item]', 'Buat senjata, armor, dan potion dari bahan', 'craft iron_sword'),
      I('transfer @user <gold>', 'Kirim gold ke pemain lain (fee 5%)', 'transfer @budi 1000')] },
    { sub: 'Companion (Gacha)', items: [
      I('summon [1|10]', 'Summon companion rarity N sampai UR', 'summon 10'),
      I('companion', 'Lihat koleksi dan bonusnya'),
      I('setcompanion <id>', 'Pasang companion yang menemanimu', 'setcompanion fox_miko')] },
    { sub: 'Clan', items: [
      I('clancreate <nama>', 'Buat clan (Lv.10, 5.000 gold)', 'clancreate Crimson Lotus'),
      I('clanjoin <nama>', 'Gabung ke clan'),
      I('clanleave', 'Keluar dari clan'),
      I('claninfo [nama]', 'Kartu clan bergambar beserta anggota teratas'),
      I('clanlist', 'Peringkat clan berdasarkan kekuatan'),
      I('clandonate <gold>', 'Donasi gold ke kas clan'),
      I('clanupgrade', 'Naikkan level clan (leader); bonus EXP dan gold'),
      I('clanwar <clan>', 'Perang antar clan (leader, cooldown 6 jam)'),
      I('clankick @user', 'Keluarkan anggota (leader)'),
      I('topclan', 'Papan peringkat clan')] },
    { sub: 'Misi & Peringkat', items: [
      I('quest', 'Lihat 3 misi harian'),
      I('claimquest', 'Klaim hadiah misi yang selesai'),
      I('toprpg', 'Peringkat level'),
      I('topgold', 'Peringkat gold'),
      I('topkill', 'Peringkat jumlah monster dikalahkan')] }] },

  { id: 'kota', title: 'KOTA GUILD', glyph: '𓊖', desc: 'Layanan NPC: tempa, pedagang, bounty', groups: [{ items: [
    I('town', 'Daftar NPC kota dan tingkat hubunganmu'),
    I('smith', 'Gorun: lihat biaya dan peluang tempa'),
    I('enhance <weapon|armor|acc>', 'Gorun: tempa item +1 sampai +10', 'enhance weapon'),
    I('merchant', 'Mimi: stok diskon yang berganti tiap hari'),
    I('mbuy <no> [jumlah]', 'Mimi: beli barang dari stok harian', 'mbuy 2 3'),
    I('blessing <exp|atk|def>', 'Elaine: berkah penguat 30 menit', 'blessing exp'),
    I('bounty', 'Rin: ambil misi buru monster'),
    I('bounty claim', 'Rin: klaim hadiah bounty yang selesai'),
    I('fortune', 'Zora: ramalan bonus gold dan EXP seharian'),
    I('rumor', 'Jack: kabar angin dan tips game (50 gold)'),
    I('gamble <taruhan>', 'Jack: dadu taruhan gold', 'gamble 100'),
    I('bestiary', 'Noa: catatan monster dan hadiah milestone'),
    I('lore <zona>', 'Noa: kisah tiap zona', 'lore dragon')] }] },
  { id: 'baru480', title: 'BARU v4.8 + FITUR PASIF', glyph: '𓆣', desc: 'Fitur pasif tanpa command dan alat baru', groups: [
    { sub: 'Fitur Pasif (hidup tanpa command)', items: [
      I('pasif [fitur] [on|off]', 'Pusat kontrol fitur pasif (KHUSUS GRUP, tidak ada balasan otomatis ke chat pribadi): daftar + status, nyalakan/matikan per chat (admin di grup). Fitur pasif bereaksi pada pesan biasa tanpa command', 'pasif salam off'),
      I('pasif semua on|off', 'Nyalakan / matikan seluruh fitur pasif chat ini sekaligus (.pasif reset = kembali ke bawaan)', 'pasif semua on'),
      I('pasif master on|off', 'Owner: saklar induk — matikan SEMUA fitur pasif di semua chat bila perlu', 'pasif master off'),
      I('pasif salam', 'PASIF: balas "assalamualaikum" dan "selamat pagi/siang/sore/malam" otomatis (jeda anti-spam). Bawaan: aktif', 'pasif salam on'),
      I('pasif botmention', 'PASIF: bot menjawab saat di-tag / namanya disebut, plus petunjuk menu. Bawaan: aktif', 'pasif botmention off'),
      I('pasif autohitung', 'PASIF: ketik rumus seperti 12*5+3, 1.500.000 x 12, (2+3)*4, 2^10 — bot menjawab hasilnya. Parser aman tanpa eval. Bawaan: aktif', 'pasif autohitung off'),
      I('pasif linkhint', 'PASIF: tautan TikTok/IG/YouTube/FB/X/Spotify dll terdeteksi → bot menunjukkan command unduhnya. Bawaan: mati', 'pasif linkhint on'),
      I('pasif unmask', 'PASIF: link pendek (bit.ly, tinyurl, s.id, dll) dibongkar otomatis → tampil domain tujuan asli + peringatan bila mencurigakan. Bawaan: aktif', 'pasif unmask on'),
      I('pasif autosticker', 'PASIF: gambar / video pendek (maks 8 dtk) langsung dijadikan stiker; di grup hanya yang tanpa caption. Bawaan: mati', 'pasif autosticker on'),
      I('pasif autoreact', 'PASIF: reaksi emoji otomatis untuk kata tertentu (wkwk, makasih, mantap, selamat, ulang tahun, dll). Bawaan: mati', 'pasif autoreact on'),
      I('pasif milestone', 'PASIF: grup merayakan otomatis saat mencapai 100 / 500 / 1.000 / 5.000 pesan dst. Bawaan: aktif', 'pasif milestone off'),
      I('pasif antivirtex', 'PASIF (admin): hapus pesan raksasa / banjir karakter tak terlihat / zalgo yang membuat WhatsApp lag. Bot harus admin; admin & owner tidak terkena. Bawaan: mati', 'pasif antivirtex on'),
      I('pasif antiulang', 'PASIF (admin): hapus pesan identik yang dikirim 4x+ dalam 30 detik. Bawaan: mati', 'pasif antiulang on'),
      I('pasif antitagmassal', 'PASIF (admin): hapus pesan yang me-mention 15+ orang sekaligus. Bawaan: mati', 'pasif antitagmassal on'),
      I('pasif antipromo', 'PASIF (admin): hapus tautan promosi wa.me / t.me / discord dari anggota biasa. Bawaan: mati', 'pasif antipromo on'),
      I('pasif jagadata', 'PASIF (admin): deteksi NIK & nomor kartu kredit di grup → hapus (bot admin) atau beri peringatan. Bawaan: mati', 'pasif jagadata on'),
      I('pasif anticaps', 'PASIF (admin): teguran ramah bila pesan panjang ditulis HURUF KAPITAL semua (tidak menghapus). Bawaan: mati', 'pasif anticaps on')] },
    { sub: 'Fun & Sosial', items: [
      I('apakah <pertanyaan>', 'Tanya Bot: jawaban hiburan ya/tidak (konsisten untuk pertanyaan sama di hari yang sama)', 'apakah dia suka aku'),
      I('kapankah <pertanyaan>', 'Tanya Bot: prediksi waktu hiburan', 'kapankah aku kaya'),
      I('siapakah <pertanyaan>', 'Tanya Bot: memilih satu anggota grup (hanya grup)', 'siapakah yang paling rajin'),
      I('berapakah <pertanyaan>', 'Tanya Bot: angka acak 0-100', 'berapakah peluang lulus persen'),
      I('8ball <pertanyaan>', 'Bola sihir 8: jawaban klasik', '8ball aku lulus?'),
      I('topik [santai|seru|dalam|kerja]', 'Topik obrolan pemecah suasana', 'topik seru'),
      I('teka', 'Teka-teki acak; jawab langsung lewat chat biasa (dikenali otomatis, tanpa command)', 'teka'),
      I('tekamenyerah', 'Tampilkan jawaban teka-teki yang sedang aktif', 'tekamenyerah')] },
    { sub: 'Acak & Pengundian', items: [
      I('spin <a, b, c>', 'Roda keputusan: pilih satu dari daftar', 'spin nasi goreng, mie ayam, bakso'),
      I('undi <jumlah> [daftar]', 'Undi pemenang dari daftar (di grup tanpa daftar: dari anggota)', 'undi 2 Ani, Budi, Citra, Dedi'),
      I('bagitim <jumlah tim> [nama...]', 'Bagi peserta ke beberapa tim acak (di grup tanpa daftar: dari anggota)', 'bagitim 3 Ani Budi Citra Dedi Eka Fani'),
      I('urutan <a, b, c>', 'Urutan acak (giliran, piket, presentasi)', 'urutan Ani, Budi, Citra')] },
    { sub: 'Alat Teks & Data', items: [
      I('palindrom <teks>', 'Cek apakah teks palindrom (abaikan spasi & tanda baca)', 'palindrom Ibu Ratna antar ubi'),
      I('urutkan [turun] <item>', 'Urutkan daftar abjad / angka; bisa reply pesan berisi daftar', 'urutkan turun 5 12 3 40'),
      I('acakbaris <daftar>', 'Acak urutan baris / item', 'acakbaris a, b, c'),
      I('frekuensi <teks>', 'Statistik teks: jumlah karakter, kata, huruf & kata terbanyak', 'frekuensi aku suka kamu dan kamu suka aku'),
      I('operator <nomor>', 'Tebak operator seluler dari prefix nomor (offline)', 'operator 081234567890'),
      I('plat <kode|wilayah>', 'Kode plat kendaraan → wilayah, atau cari kode dari nama wilayah', 'plat bandung'),
      I('kodebank [nama|kode|semua]', 'Kode bank untuk transfer antarbank', 'kodebank jago')] },
    { sub: 'Hitung, Lari & Tanggal', items: [
      I('tip <subtotal> [service%] [pajak%] [orang]', 'Tagihan restoran: service + pajak, bagi per orang', 'tip 350rb 5 10 4'),
      I('pace <jarak> <waktu>', 'Pace lari, laju km/jam, dan prediksi 5K/10K/HM/Marathon (Riegel)', 'pace 10k 55:10'),
      I('harike [tanggal]', 'Hari ke-berapa dalam setahun, minggu ISO, kuartal, sisa hari', 'harike 2026-12-25'),
      I('kabisat <tahun>', 'Cek tahun kabisat + kabisat berikutnya', 'kabisat 2028'),
      I('jumlahhari <bulan> [tahun]', 'Jumlah hari dalam suatu bulan', 'jumlahhari februari 2028'),
      I('ringkasgrup', 'Ringkasan grup: anggota, admin, tanggal dibuat, pengaturan, deskripsi (hanya grup)', 'ringkasgrup')] },
  ] },
]

const INFO = {
  aiko: ['Gengsian, ketus di luar tapi peduli ("b-bukan berarti...")', 'Teman ngobrol santai, bantu apa saja dengan gaya tsundere'],
  mira: ['Ceria, sopan, suka melayani dengan sapaan "Master"', 'Menghibur, ngobrol ringan, rekomendasi menu imajiner'],
  kuro: ['Tenang, tajam, bergaya detektif noir', 'Teka-teki dan kasus misteri bertahap, menilai jawabanmu'],
  hana: ['Hangat, telaten, suka berbagi tips dapur', 'Resep, takaran, substitusi bahan, masak hemat, keamanan pangan'],
  sakura: ['Ramah, hati-hati, edukatif', 'Info kesehatan umum (bukan diagnosis), kapan harus ke dokter'],
  takeshi: ['Sabar, runtut, suka memberi kuis', 'Menjelaskan pelajaran step-by-step; juga pemilik kalkulator .hitung'],
  luna: ['Lembut, puitis, sopan', 'Puisi, pantun, quotes, dan caption orisinal'],
  rex: ['Bersemangat, tegas, mengutamakan keselamatan', 'Motivasi dan latihan dasar pemula, tanpa diet ekstrem'],
  bangdev: ['Santai, to the point, suka bahas bug', 'Belajar coding, debugging, potongan kode kecil'],
  kakek: ['Tenang, bijak, penuh perumpamaan alam', 'Nasihat hidup dan cerita pendek bermakna'],
  hikari: ['Empatik, tidak menghakimi, pendengar sabar', 'Teman curhat; mengarahkan ke bantuan nyata bila ada tanda krisis'],
  narator: ['Dramatis, imajinatif, adil sebagai game master', 'Petualangan teks interaktif dengan pilihan bernomor'],
  tomo: ['Antusias, penuh rasa ingin tahu', 'Itinerary, tips transportasi, budaya, anggaran perjalanan'],
  joko: ['Receh, jenaka, tidak menyinggung SARA', 'Jokes, plesetan, roasting ringan'],
  rina: ['Tegas tapi adil, profesional', 'Simulasi wawancara kerja + feedback, tips CV'],
  duit: ['Ramah, praktis, hati-hati soal risiko', 'Budgeting, dana darurat, istilah keuangan; pemilik .kurs'],
  chrona: ['Tenang, teliti, pencinta tanggal bersejarah', 'Kalender bergambar, libur nasional, hitung hari, umur'],
  bilal: ['Tenang, sopan, menasihati dengan lembut', 'Jadwal salat, arah kiblat, info ibadah umum (fatwa rumit: tanya ulama)'],
  kumo: ['Ceria, suka langit, cerewet soal bawaan', 'Cuaca sekarang dan 3 hari, saran payung/jaket, waspada BMKG'],
  alma: ['Rapi, efisien, ramah', 'Ringkasan harian, pengingat (slot naik dengan hubungan), simpan kota dan tanggal lahir'],
  gorun: ['Kasar tapi baik hati, bangga pada tempaannya', 'Tempa +1 sampai +10; hubungan tinggi = peluang naik'],
  mimi: ['Manis, cerdik soal harga', 'Stok diskon harian; hubungan tinggi = diskon lebih besar'],
  elaine: ['Lembut, tenang, penyembuh kuil', 'Berkah EXP/ATK/DEF 30 menit; hubungan tinggi = lebih murah'],
  rin: ['Cekatan, ceria, suka memuji petualang rajin', 'Bounty buru monster; hubungan tinggi = hadiah lebih besar'],
  zora: ['Dramatis, misterius, tidak menakut-nakuti', 'Ramalan bonus harian, weton, zodiak, shio (hiburan)'],
  jack: ['Santai, tahu semua gosip, hangat', 'Rumor dan dadu taruhan gold; hubungan tinggi = peluang naik'],
  noa: ['Pendiam, cerdas, pencinta lore', 'Bestiary dan lore zona; hubungan tinggi = hadiah milestone lebih besar'],
}
const NPC_GROUPS = [['umum', 'NPC Ngobrol & Bantuan'], ['harian', 'NPC Dunia'], ['kota', 'NPC Kota Guild']]

let dbInstance
function db() {
  if (dbInstance) return dbInstance
  dbInstance = new Map()
  const put = (k, v) => { k = k.trim().toLowerCase(); if (k && !dbInstance.has(k)) dbInstance.set(k, v) }
  for (const c of CATS) for (const g of c.groups) for (const [name, desc, ex] of g.items) {
    const head = name.replace(/\s*[<\[|].*$/, '')
    const parts = head.split(' / ')
    for (const part of parts) for (const alt of part.split('|')) {
      if (part !== parts[0] && parts[0].includes(' ')) continue
      const key = alt.trim().replace(/\s+/g, ' '); if (!key) continue
      put(key, { sig: name.length > 60 ? key : name, desc, ex })
      const first = key.split(' ')[0]; put(first, { sig: name.length > 60 ? first : name, desc, ex })
    }
  }
  return dbInstance
}
function describe(cmd) {
  const k = String(cmd || '').trim().toLowerCase().replace(/\s+/g, ' '), d = db()
  return d.get(k) || d.get(k.split(' ')[0]) || null
}

const HR = '━━━━━━━━━━━━━━━━━━━━'
const quote = (text) => String(text).split('\n').map(l => '> ' + (l === '' ? '⠀' : l)).join('\n')
const PERM = { owner: ' [owner]', dev: ' [dev]', premium: ' [premium]', admin: ' [admin]' }

function featureBlock(prefix, x) {
  const list = x.rows ? x.rows.map(r => [r[0], r[1]]) : (x.show || x.cmds.map(c => c.cmd)).map(c => [c]), out = [`◈ ${B(x.title)}${PERM[x.perm] || ''}`]
  const described = list.map(([c]) => describe(c)).filter(Boolean)
  if (!described.length && x.desc) out.push(`┃ ${x.desc}`)
  const seen = new Set()
  for (const [c, title] of list) {
    const e = describe(c)
    if (e && !title) { if (seen.has(e.sig)) continue; seen.add(e.sig) }
    out.push(`┃ ${prefix}${e && !title ? e.sig : c}${title ? ' — ' + title : ''}`)
    if (e && !title) { out.push(`┃   ${e.desc}`); if (e.ex) out.push(`┃   Contoh: ${prefix}${e.ex}`) }
  }
  if (x.aliases && x.aliases.length) out.push(`┃ Alias: ${x.aliases.map(a => prefix + a).join('  ')}`)
  return out.join('\n')
}

function npcBlocks(prefix) {
  const unit = (n) => [`𓂀 ${B(n.name)} — ${n.title}`, `┃ Sifat   : ${INFO[n.id][0]}`, `┃ Fungsi  : ${INFO[n.id][1]}`, `┃ Panggil : ${prefix}${n.id} <pesan>`].join('\n')
  const head = `◈ ${B('AI PERSONAS')} (${ND.NPCS.length} karakter)\n┃ Pilih  : ${prefix}npc <nama>\n┃ Ngobrol: ${prefix}talk <pesan>  atau  ${prefix}<nama> <pesan>\n┃ Hubungan naik 6 tingkat (Orang Asing → Sahabat Sejati): makin akrab, bonus layanan membesar, dan ada hadiah tiap naik tingkat.\n┃ Hadiah : ${prefix}gift <npc> <item> (barang kesukaan = 3x poin)  •  ${prefix}bond  •  ${prefix}npcreset`
  return [head, ...NPC_GROUPS.map(([g, t]) => `❖ ${t.toUpperCase()}\n` + ND.NPCS.filter(n => n.group === g && INFO[n.id]).map(unit).join('\n\n'))]
}

function build(prefix, plugins, viewer) {
  const v = R.view(R.build(), viewer || { isOwner: false, isDev: false })
  return v.categories.map(c => ({
    id: c.id, title: c.title, desc: c.summary, count: c.count,
    blocks: [...c.subs.map(sub => `❖ ${sub.name.toUpperCase()}\n${HR}\n` + sub.features.map(x => featureBlock(prefix, x)).join('\n\n')), ...(c.id === 'ai' ? npcBlocks(prefix) : [])],
  }))
}
const summary = (prefix, plugins, viewer) => build(prefix, plugins, viewer).map(c => ({ id: c.id, title: c.title, desc: `${c.count} command • ${c.desc}` }))

function pages(prefix, plugins, bot, only, max = 3000, viewer) {
  const v = R.view(R.build(), viewer || { isOwner: false, isDev: false }), all = build(prefix, plugins, viewer)
  const word = String(only || 'semua').toLowerCase(), isAll = ['semua', 'all', ''].includes(word)
  const id = isAll ? null : R.resolveCategory(word, v)
  if (!isAll && !id) return null
  const cats = isAll ? all : all.filter(c => c.id === id)
  const pg = []
  for (const c of cats) {
    const no = (v.categories.find(x => x.id === c.id) || {}).no
    const head = (more) => `╭━━〔 ${String(no).padStart(2, '0')} · ${c.title}${more ? ' · lanjutan' : ''} 〕\n${more ? '' : `┃ ${c.desc}\n┃ ${c.count} command\n`}╰${HR}\n\n`
    let cur = head(false)
    for (const blk of c.blocks) {
      if ((cur + blk).length > max && cur.length > head(true).length + 20) { pg.push(cur.trimEnd()); cur = head(true) }
      if (blk.length > max) {
        for (const part of blk.split('\n\n')) { if ((cur + part).length > max && cur.length > head(true).length + 20) { pg.push(cur.trimEnd()); cur = head(true) } cur += part + '\n\n' }
      } else cur += blk + '\n\n'
    }
    pg.push(cur.trimEnd())
  }
  const n = pg.length
  return pg.map((t, i) => quote(`${t}\n\n${HR}\n◈ Halaman ${i + 1}/${n}  •  ${prefix}allmenu detail <kategori>  •  ${prefix}menu`))
}
function documented() { return [...new Set([...db().keys()].map(k => k.split(' ')[0]))] }
module.exports = { CATS, INFO, build, pages, summary, describe, documented, NPC_GROUPS, HR }
