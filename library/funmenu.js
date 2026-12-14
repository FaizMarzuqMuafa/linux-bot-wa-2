
'use strict';

// Teks hasil cek jodoh: santai, tidak baku
const COMPATIBILITY_MESSAGES = [
  { min: 90, text: 'Cocok banget! Tinggal nentuin tanggal aja nih 💍' },
  { min: 80, text: 'Serasi parah, jangan sampai disia-siakan ya.' },
  { min: 70, text: 'Lumayan cocok, tinggal saling ngertiin dikit lagi.' },
  { min: 55, text: 'Bisa lah, asal komunikasinya lancar.' },
  { min: 35, text: 'Agak susah sih, tapi bukan berarti nggak mungkin.' },
  { min: 0, text: 'Hmm, kayaknya butuh usaha ekstra deh.' }
];

const PANTUNS = [
  ['Pergi ke pasar membeli ketan,', 'Pulangnya mampir membeli jamu.', 'Kalau kamu ingin punya teman,', 'Jangan lupa tersenyum selalu.'],
  ['Pagi cerah melihat pelangi,', 'Burung bernyanyi di atas dahan.', 'Jangan lelah mengejar mimpi,', 'Langkah kecil membawa perubahan.'],
  ['Jalan-jalan ke kota Medan,', 'Singgah sebentar membeli roti.', 'Kalau ingin punya banyak teman,', 'Jaga ucapan, baikkan hati.'],
  ['Beli mangga di hari Selasa,', 'Mangga dibawa bersama kelapa.', 'Jangan suka menunda-nunda,', 'Kerjakan sekarang selagi bisa.'],
  ['Bunga melati tumbuh di taman,', 'Disiram pagi agar berseri.', 'Terima kasih wahai teman,', 'Kamu membuat hari lebih berarti.'],
  ['Ke tepi danau membawa bekal,', 'Bekal disimpan dalam keranjang.', 'Kalau hidup terasa berat sekali,', 'Istirahat sebentar, lalu berjuang.'],
  ['Burung merpati terbang ke awan,', 'Hinggap sebentar di pohon jati.', 'Kalau kamu punya harapan,', 'Rawat dengan usaha sepenuh hati.'],
  ['Naik sepeda menuju kota,', 'Ban berputar melewati taman.', 'Jangan terlalu memikirkan kata-kata,', 'Yang penting tetap jadi orang baik dan nyaman.'],
  ['Beli buku bersama Rina,', 'Buku disimpan di atas meja.', 'Kalau ingin hidup bahagia,', 'Syukuri hal kecil yang ada.'],
  ['Pergi memancing membawa jala,', 'Dapat seekor ikan gurami.', 'Kalau ingin sukses di masa depan,', 'Belajar tekun setiap hari.'],
  ['Langit senja berwarna jingga,', 'Angin berembus pelan terasa.', 'Kalau hati sedang terluka,', 'Semoga esok membawa bahagia.'],
  ['Ke kebun memetik pepaya,', 'Tak lupa membawa keranjang.', 'Walau hasil belum terlihat nyata,', 'Jangan menyerah terlalu gampang.']
];

const SHELL_ANSWERS = [
  'Iya, sepertinya begitu. 🐚',
  'Belum tentu, coba pikirkan lagi. 🌊',
  'Tanda-tandanya cukup bagus! ✨',
  'Jawabannya ada di dalam hatimu. 💙',
  'Jangan sekarang, coba tanya lagi nanti. 🫧',
  'Bisa jadi, semesta sedang menyusun kejutan. 🌙',
  'Tidak. Kerang ajaib berkata begitu! 🐚',
  'Fokus dulu, keputusan ada di tanganmu. 🌟',
  'Kemungkinannya besar, tetap realistis ya. 💫',
  'Aku belum bisa memastikan. Coba lempar koin! 🪙',
  'Sinyalnya kurang jelas, ulangi pertanyaannya. 📡',
  'Iya, tapi jangan lupa pakai logika juga. 😄'
];

const TRUTHS = [
  'Siapa orang terakhir yang membuatmu tersenyum hari ini?',
  'Apa kebiasaan kecil yang ingin kamu ubah?',
  'Apa hal paling lucu yang pernah kamu alami di sekolah?',
  'Siapa teman yang paling bisa kamu percaya?',
  'Apa impian yang belum pernah kamu ceritakan ke banyak orang?',
  'Apa hal sederhana yang selalu bisa memperbaiki mood-mu?',
  'Kalau bisa mengulang satu hari, hari apa yang kamu pilih?',
  'Apa pelajaran paling berharga yang kamu dapat tahun ini?',
  'Apa hal yang kamu takutkan tetapi ingin kamu coba?',
  'Apa pujian yang masih kamu ingat sampai sekarang?'
];

const DARES = [
  'Kirim tiga emoji yang menggambarkan suasana hatimu sekarang.',
  'Buat satu pantun spontan untuk anggota grup.',
  'Tulis kalimat penyemangat untuk orang yang mengirim pesan terakhir.',
  'Ceritakan satu fakta unik tentang dirimu yang aman dibagikan.',
  'Kirim satu pesan terima kasih kepada teman di grup.',
  'Gambarkan makanan favoritmu hanya dengan lima emoji.',
  'Tulis nama film favoritmu dengan huruf kapital semua.',
  'Buat slogan lucu untuk grup ini.',
  'Sebutkan tiga hal yang membuatmu bersyukur hari ini.',
  'Ketik “AKU SIAP MENANG” sebanyak tiga kali.'
];

const WOULD_YOU_RATHER = [
  'Punya kemampuan teleportasi atau bisa membaca semua bahasa?',
  'Liburan ke gunung atau ke pantai?',
  'Bisa menghentikan waktu atau memutar waktu lima menit ke belakang?',
  'Makan gratis seumur hidup atau jalan-jalan gratis setahun?',
  'Selalu datang tepat waktu atau selalu punya ide kreatif?',
  'Tinggal di dunia game favorit atau dunia film favorit?',
  'Bisa berbicara dengan hewan atau mengerti semua bahasa manusia?',
  'Punya rumah super nyaman atau bisa keliling dunia kapan saja?',
  'Selalu jujur tanpa filter atau selalu tahu kapan orang berbohong?',
  'Bisa menguasai satu alat musik atau satu bahasa baru secara instan?'
];

const EIGHT_BALL_ANSWERS = [
  'Iya, peluangnya terlihat bagus. ✨',
  'Sepertinya iya, tetap jalani dengan bijak.',
  'Belum bisa dipastikan. Coba lagi nanti. 🌙',
  'Tanda-tandanya belum meyakinkan.',
  'Fokus pada hal yang bisa kamu kendalikan. 💡',
  'Kemungkinan besar tidak untuk saat ini.',
  'Bisa jadi, jangan lupa pertimbangkan faktanya.',
  'Gas, tapi tetap pakai logika. 😄'
];

const COMPLIMENTS = [
  'Kamu punya energi yang bikin suasana lebih nyaman. ✨',
  'Cara kamu tetap bertahan sampai sekarang patut diapresiasi. 🌱',
  'Kamu punya nilai yang tidak harus dibuktikan ke semua orang. 💙',
  'Senyummu mungkin sederhana, tapi bisa bikin hari orang lain lebih baik. 😊',
  'Kamu layak mendapat istirahat dan perlakuan baik, termasuk dari diri sendiri. 🌷',
  'Ada hal baik dari dirimu yang mungkin belum kamu sadari. 🌟'
];

const ROASTS = [
  'Loading otak masih 2%, coba refresh dulu. 🫠',
  'Kamu bukan telat, kamu cuma hidup di zona waktu sendiri. ⏰',
  'Kalau rebahan masuk olimpiade, medali emas sudah di tangan. 🥇',
  'Baterai semangatmu low, tapi baterai scroll selalu full. 📱',
  'Rencana hidup sudah rapi, eksekusinya masih di draft. 😂',
  'Kamu punya banyak potensi, cuma lagi mode hemat daya. 🔋'
];

const FACTS = [
  'Gurita memiliki tiga jantung. Dua memompa darah ke insang dan satu ke seluruh tubuh.',
  'Madu yang disimpan dengan baik dapat bertahan sangat lama karena kadar airnya rendah dan sifatnya asam.',
  'Sidik jari koala sangat mirip dengan sidik jari manusia jika dilihat sekilas.',
  'Satu hari di Venus lebih lama daripada satu tahun di Venus.',
  'Hiu telah ada jauh sebelum pohon pertama muncul di Bumi.',
  'Jantung paus biru sangat besar dan dapat berdetak sangat lambat ketika menyelam.',
  'Botani adalah ilmu yang mempelajari tumbuhan, termasuk struktur, pertumbuhan, dan klasifikasinya.',
  'Bulan menjauh dari Bumi beberapa sentimeter setiap tahun.',
  'Wombat menghasilkan kotoran berbentuk kubus, yang membantu agar tidak mudah menggelinding.',
  'Kilatan petir dapat memanaskan udara di sekitarnya hingga jauh lebih panas daripada permukaan Matahari.'
];

// Daftar sifat dan hobi (diambil dari Xeryu Md V3)
const TRAITS = [
  'Periang', 'Pemalu', 'Pendiam', 'Perhatian', 'Sabar', 'Cepat marah',
  'Ceroboh', 'Pekerja keras', 'Ambisius', 'Bijaksana', 'Manja', 'Kreatif',
  'Penyayang', 'Suka membantu', 'Pendendam', 'Penuh semangat', 'Romantis',
  'Cepat bosan', 'Penuh rencana', 'Suka menunda', 'Penuh rahasia',
  'Cuek', 'Penuh percaya diri', 'Pemikir', 'Suka bercanda', 'Jujur',
  'Penyendiri', 'Penuh kejutan', 'Pemalu tapi hangat', 'Bergairah',
  'Suka berdiskusi', 'Tegas', 'Suka menyendiri', 'Ramah', 'Misterius',
  'Perasa', 'Bijak', 'Tertutup', 'Suka tantangan', 'Optimis', 'Pencemas',
  'Suka menjadi pusat perhatian', 'Setia', 'Suka berpetualang', 'Gugup',
  'Sensitif', 'Suka ngatur', 'Tangguh', 'Serius', 'Mudah marah',
  'Pandai berdamai', 'Terlalu perfeksionis', 'Sederhana', 'Penuh kasih sayang',
  'Penuh energi', 'Introvert', 'Extrovert', 'Ambivert', 'Kocak', 'Logis',
  'Penyendiri tapi bisa bersosialisasi', 'Penuh ide', 'Sangat disiplin',
  'Berani mengambil risiko', 'Suka mengalah', 'Senang bergaul', 'Suka berolahraga',
  'Mudah terpengaruh', 'Bergantung pada orang lain', 'Penuh semangat hidup',
  'Terlalu banyak bicara', 'Sangat memperhatikan detail', 'Suka memberi nasihat'
];

const HOBBIES = [
  'Membaca buku', 'Berenang', 'Olahraga', 'Memasak', 'Menulis', 'Bermain game',
  'Menonton film', 'Travelling', 'Mendaki gunung', 'Fotografi', 'Melukis',
  'Musik', 'Berkebun', 'Menggambar', 'Berburu', 'Mendengarkan podcast',
  'Berbelanja', 'Mengoleksi barang antik', 'Berkendara motor', 'Menyelam',
  'Bermain olahraga tim', 'Memancing', 'Menjahit', 'Mencipta seni', 'Seni bela diri',
  'Coding', 'Yoga', 'Meditasi', 'Menulis puisi', 'Sewaktu-waktu berkumpul dengan teman',
  'Berkreasi dengan DIY', 'Mendengarkan musik klasik', 'Menari', 'Bermain alat musik',
  'Mendengarkan cerita horor', 'Berselancar', 'Bermain skateboard', 'Camping',
  'Main kartu', 'Bermain catur', 'Bermain puzzle', 'Mempelajari bahasa baru',
  'Mengajar', 'Berkumpul di acara komunitas', 'Fotografi alam', 'Menulis cerita fiksi',
  'Berkendara sepeda', 'Main cosplay', 'Kegiatan sosial', 'Melakukan eksperimen kimia',
  'Astrologi', 'Bermain dengan hewan peliharaan', 'Memperbaiki barang rusak', 'Berkunjung ke museum',
  'Bermain tenis', 'Main golf', 'Bermain voli', 'Panjat tebing', 'Mendekorasi rumah',
  'Sewaktu-waktu berkemah', 'Bermain basket', 'Membuat kerajinan tangan', 'Bermain piano',
  'Bermain gitar', 'Mendengarkan musik rock', 'Main drum', 'Mengecat', 'Mengoleksi kartu',
  'Sains eksperimen', 'Menciptakan aplikasi', 'Menjahit pakaian', 'Bermain frisbee',
  'Bermain dengan teknologi', 'Berkendara mobil', 'Berkunjung ke pantai',
  'Mengunjungi tempat bersejarah', 'Berkebun tanaman hias', 'Menciptakan game', 'Bermain tenis meja',
  'Bermain dengan mainan robotik', 'Bergabung dengan klub diskusi', 'Berkarya di YouTube', 'Menulis blog'
];

// ── CEK-CEK ──
// Persentase + teks sesuai tingkatan (gaya Dionysus) dan jawaban santai "Pertanyaan / Jawaban" (gaya Xeryu Md V3)
const CEK_TIER = [
  /* 0     */ ['{n} nol besar. Sama sekali tidak terdeteksi, alat ukurnya sampai bingung.', 'Kosong melompong. Tidak ada {n} sedikit pun, mungkin sedang libur panjang.'],
  /* 1-10  */ ['Nyaris tak terlihat. Perlu kaca pembesar buat nemuin {n}nya.', 'Sangat rendah. Tapi tenang, semua legenda pernah mulai dari bawah.'],
  /* 11-20 */ ['Masih sangat kurang. Butuh banyak usaha dan doa.', 'Rendah banget. Jangan menyerah, masih ada jalan.'],
  /* 21-30 */ ['Di bawah rata-rata. Ada bibit, tinggal disiram tiap hari.', 'Kurang, tapi belum parah. Masih bisa diperbaiki.'],
  /* 31-40 */ ['Mulai kelihatan sedikit. Terus semangat, jangan kendor.', 'Lumayan lah, walau belum bisa dibanggakan.'],
  /* 41-50 */ ['Hampir setengah jalan. Standar orang biasa, aman.', 'Pas-pasan tapi nyaman. Tidak mengecewakan, tidak mengagumkan.'],
  /* 51-60 */ ['Di atas rata-rata. Mulai ada yang melirik nih.', 'Lumayan bagus! Sudah lewat setengah, tinggal dipoles.'],
  /* 61-70 */ ['Bagus! Banyak orang yang diam-diam mengakuinya.', 'Mantap. {n}nya sudah kelihatan dari jauh.'],
  /* 71-80 */ ['Keren banget! Level ini jarang dimiliki orang.', 'Hebat. Sudah masuk kelas atas, tinggal sedikit lagi.'],
  /* 81-90 */ ['Luar biasa! Hampir sempurna, orang-orang pasti iri.', 'Wow, ini level elite. Layak jadi panutan.'],
  /* 91-99 */ ['Nyaris sempurna! Kurang sedikit lagi jadi legenda.', 'Dewa banget. Alat ukur sampai hampir meledak.'],
  /* 100   */ ['SEMPURNA 100%! Level legenda, tidak ada tandingannya. Semua orang tunduk.', 'MAKSIMAL! {n}nya menembus batas, layak diabadikan dalam sejarah.']
];

// key = judul hasil, noun = kata benda di hasil
const CEK_TRAITS = {
  cekganteng: { key: 'GANTENG', noun: 'kegantengan' },
  cekcantik: { key: 'CANTIK', noun: 'kecantikan' },
  cekwaras: { key: 'WARAS', noun: 'kewarasan' },
  wangy: { key: 'WANGY', noun: 'kewangian' },
  top: { key: 'TOP', noun: 'kekerenan' },
  rate: { key: 'RATE', noun: 'kekerenan' }
};

// Jawaban santai ala V3: salah satu dari persen atau kalimat pendek
const CEK_V3 = {
  cekgay: { judul: 'Cekgay', sebutan: ['gay', 'raja gay'], jawaban: ['Gay', 'Gay amat', 'Mayan', 'Gak', 'Gak lah'] },
  ceklesbi: { judul: 'Ceklesbi', sebutan: ['lesbi', 'ratu lesbi'], jawaban: ['Lesbi', 'Lesbi amat', 'Mayan', 'Gak', 'Gak lah'] }
};

const cekTier = (p) => p === 0 ? 0 : p === 100 ? 11 : Math.min(10, Math.ceil(p / 10));
const cekBar = (p, w = 12) => { const f = Math.round(p / 100 * w); return '█'.repeat(f) + '░'.repeat(w - f); };

function pickRandom(values) {
  return values[Math.floor(Math.random() * values.length)];
}

function cleanName(value, fallback = 'Tidak diketahui') {
  const result = String(value == null ? '' : value)
    .replace(/@[0-9]+/g, '')
    .replace(/[\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  return result || fallback;
}

function parsePairText(value) {
  const input = String(value || '').trim();
  if (!input) return null;
  const divider = input.includes('|') ? '|' : input.includes(' x ') ? ' x ' : null;
  if (!divider) return null;
  const pair = input.split(divider).map(name => cleanName(name, ''));
  if (pair.length < 2 || !pair[0] || !pair[1]) return null;
  return [pair[0], pair.slice(1).join(divider).trim()].filter(Boolean);
}

function scoreCompatibility(name1, name2, score = Math.floor(Math.random() * 100) + 1) {
  const first = cleanName(name1, 'Nama 1');
  const second = cleanName(name2, 'Nama 2');
  const safeScore = Math.max(1, Math.min(100, Math.round(Number(score) || 1)));
  const grade = COMPATIBILITY_MESSAGES.find(item => safeScore >= item.min) || COMPATIBILITY_MESSAGES[COMPATIBILITY_MESSAGES.length - 1];
  const description = grade.text;

  return {
    score: safeScore,
    name1: first,
    name2: second,
    text: [
      '*CEK JODOH*',
      '',
      `${first} ❤️ ${second}`,
      '',
      `${cekBar(safeScore)} *${safeScore}%*`,
      '',
      description,
      '',
      '_Hanya hiburan, jangan baper._'
    ].join('\n')
  };
}

function questionAnswer(command, text) {
  const input = String(text || '').trim();
  if (!input) return { error: `Masukkan pertanyaan terlebih dahulu. Contoh: .${command} saya bakal sukses?` };
  const answers = {
    apakah: ['Iya, kemungkinan besar.', 'Mungkin iya.', 'Bisa jadi.', 'Belum tentu.', 'Sepertinya tidak.', 'Coba lagi nanti.', 'Semesta belum memberi petunjuk.', 'Iya kali, gas! 😄'],
    bisakah: ['Bisa banget, asal konsisten!', 'Bisa, pelan-pelan saja.', 'Mungkin bisa.', 'Tergantung usaha dan situasi.', 'Bisa, tapi perlu strategi.', 'Jangan menyerah dulu!', 'Belum tentu, coba persiapkan diri.'],
    kapankah: ['Sebentar lagi.', 'Minggu depan, mungkin.', 'Saat kamu siap.', 'Ketika kesempatan datang.', 'Jangan ditunggu, mulai sekarang.', 'Butuh beberapa bulan.', 'Aku juga penasaran kapan 😅'],
    bagaimanakah: ['Pelan-pelan sambil belajar.', 'Dengan konsisten, bukan instan.', 'Mulai dari hal kecil dulu.', 'Pakai strategi, jangan cuma mengandalkan hoki.', 'Minta masukan, lalu terus evaluasi.']
  };
  const label = { apakah: 'Apakah', bisakah: 'Bisakah', kapankah: 'Kapankah', bagaimanakah: 'Bagaimanakah' }[command] || command;
  return { text: `🎲 ${label.toUpperCase()}\n\n❔ ${label} ${input}\n\n💬 Jawaban: ${pickRandom(answers[command] || answers.apakah)}` };
}

function scoreCheck(kind, name) {
  const subject = cleanName(name, 'Kamu');

  // cekgay / ceklesbi: jawaban santai ala V3 ("Pertanyaan / Jawaban")
  const santai = CEK_V3[kind];
  if (santai) {
    const persen = Math.floor(Math.random() * 99) + 2;
    const jawaban = [`${persen}% ${pickRandom(santai.sebutan)}`, ...santai.jawaban];
    return `*Pertanyaan:* ${santai.judul} ${subject}\n*Jawaban:* ${pickRandom(jawaban)}`;
  }

  // cekganteng / cekcantik / cekwaras / wangy / top / rate: persen + penilaian per tingkatan ala Dionysus
  const trait = CEK_TRAITS[kind] || CEK_TRAITS.rate;
  const p = Math.floor(Math.random() * 101);
  const noun = trait.noun.charAt(0).toUpperCase() + trait.noun.slice(1);
  const line = pickRandom(CEK_TIER[cekTier(p)])
    .replace(/(^|[.!?]\s)\{n\}/g, (unused, depan) => depan + noun)   // awal kalimat: huruf besar
    .replace(/\{n\}/g, trait.noun);
  return `*CEK ${trait.key}*\n\n${cekBar(p)} *${p}%*\n\nTingkat ${trait.noun} ${subject}: *${p}%*\n\n${line}\n\n_Hanya hiburan, jangan baper._`;
}

function makePantun() {
  return `🌺 PANTUN RANDOM\n\n${pickRandom(PANTUNS).join('\n')}\n\n✦ Semoga harimu menyenangkan!`;
}

function magicShell(question) {
  const input = String(question || '').trim();
  if (!input) return '🐚 KERANG AJAIB\n\nAjukan pertxeryuu-aian dulu, ya!\nContoh: .kerangajaib apakah aku bakal sukses?';
  return `🐚 KERANG AJAIB\n\n❔ Pertanyaan:\n${input}\n\n🔮 Jawaban kerang:\n${pickRandom(SHELL_ANSWERS)}`;
}

function truth() { return `🟢 TRUTH\n\n${pickRandom(TRUTHS)}`; }
function dare() { return `🔴 DARE\n\n${pickRandom(DARES)}`; }
function wouldYouRather() { return `⚖️ PILIH SALAH SATU\n\n${pickRandom(WOULD_YOU_RATHER)}\n\nBalas: A atau B, lalu jelaskan alasannya!`; }
function fact() { return `🧠 TAHUKAH KAMU?\n\n${pickRandom(FACTS)}`; }
function pickOption(input) {
  const options = String(input || '').split(/\s*[|,]\s*/).map(value => value.trim()).filter(Boolean);
  if (options.length < 2) return 'Contoh: .pilih nasi goreng | mie ayam | sate';
  return `🎯 PILIHAN RANDOM\n\n${options.map((value, i) => `${i + 1}. ${value}`).join('\n')}\n\n💡 Pilihan bot: *${pickRandom(options)}*`;
}
function randomTrait() { return pickRandom(TRAITS); }
function randomHobby() { return pickRandom(HOBBIES); }
function traitReport(name) {
  return `*Pertanyaan:* Ceksifat ${cleanName(name, 'Kamu')}\n*Jawaban:* ${randomTrait()}`;
}
function hobbyReport(name) {
  return `*Pertanyaan:* Cekhoby ${cleanName(name, 'Kamu')}\n*Jawaban:* ${randomHobby()}`;
}
function luck(name) {
  const score = Math.floor(Math.random() * 100) + 1;
  const message = score >= 80 ? 'Keberuntungan sedang berpihak kepadamu! ✨' : score >= 55 ? 'Peluangmu cukup bagus, manfaatkan dengan bijak.' : score >= 30 ? 'Tetap semangat, jangan cuma mengandalkan hoki.' : 'Santai, angka random ini bukan ramalan sungguhan.';
  return `🍀 RAMALAN KEBERUNTUNGAN\n\n👤 Nama: ${cleanName(name, 'Kamu')}\n📊 Skor hoki: ${score}/100\n💬 ${message}`;
}

function coinFlip() {
  const result = Math.random() < 0.5 ? 'ANGKA' : 'GAMBAR';
  return `🪙 LEMPAR KOIN\n\nHasil: ${result};`
}

function eightBall(question) {
  const input = String(question || '').trim();
  if (!input) return '🎱 MAGIC 8-BALL\n\nMasukkan pertxeryuu-aian, contoh: .8ball apakah aku bakal sukses?';
  return `🎱 MAGIC 8-BALL\n\n❔ ${input}\n\n🔮 ${pickRandom(EIGHT_BALL_ANSWERS)}\n\n_Hanya hiburan, keputusan tetap milikmu._`;
}

function compliment(name) {
  return `💌 PESAN BAIK UNTUK ${cleanName(name, 'KAMU').toUpperCase()}\n\n${pickRandom(COMPLIMENTS)}`;
}

function roast(name) {
  return `🔥 ROAST RINGAN UNTUK ${cleanName(name, 'KAMU').toUpperCase()}\n\n${pickRandom(ROASTS)}\n\n_Cuma bercanda, jangan dimasukin hati._`;
}

export default {
  cleanName,
  parsePairText,
  scoreCompatibility,
  questionAnswer,
  scoreCheck,
  makePantun,
  magicShell,
  truth,
  dare,
  wouldYouRather,
  fact,
  pickOption,
  randomTrait,
  randomHobby,
  traitReport,
  hobbyReport,
  luck,
  coinFlip,
  eightBall,
  compliment,
  roast,
  pickRandom
};
