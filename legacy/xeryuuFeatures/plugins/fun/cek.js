/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { targets, tag } = require('../../lib/grouputil')

const pick = (a) => a[Math.floor(Math.random() * a.length)]

const TRAITS = [
  { key: 'ganteng', noun: 'kegantengan', good: true },
  { key: 'tampan', hide: true, noun: 'ketampanan', good: true },
  { key: 'cantik', noun: 'kecantikan', good: true },
  { key: 'imut', noun: 'keimutan', good: true },
  { key: 'keren', noun: 'kekerenan', good: true },
  { key: 'pintar', noun: 'kepintaran', good: true },
  { key: 'pinter', hide: true, noun: 'kepintaran', good: true },
  { key: 'jenius', noun: 'kejeniusan', good: true },
  { key: 'kaya', noun: 'kekayaan', good: true },
  { key: 'sultan', noun: 'kesultanan', good: true },
  { key: 'baik', noun: 'kebaikan', good: true },
  { key: 'sabar', noun: 'kesabaran', good: true },
  { key: 'rajin', noun: 'kerajinan', good: true },
  { key: 'setia', noun: 'kesetiaan', good: true },
  { key: 'sholeh', noun: 'kesholehan', good: true },
  { key: 'sholehah', noun: 'kesholehan', good: true },
  { key: 'humoris', hide: true, noun: 'kelucuan', good: true },
  { key: 'lucu', noun: 'kelucuan', good: true },
  { key: 'jago', noun: 'kejagoan', good: true },
  { key: 'pemberani', noun: 'keberanian', good: true },
  { key: 'dermawan', noun: 'kedermawanan', good: true },
  { key: 'bijak', noun: 'kebijaksanaan', good: true },
  { key: 'hoki', noun: 'keberuntungan', good: true },
  { key: 'sigma', noun: 'kesigmaan', good: true },
  { key: 'jujur', noun: 'kejujuran', good: true },
  { key: 'sopan', noun: 'kesopanan', good: true },
  { key: 'ramah', noun: 'keramahan', good: true },
  { key: 'tulus', noun: 'ketulusan', good: true },
  { key: 'kuat', noun: 'kekuatan', good: true },
  { key: 'cerdas', hide: true, noun: 'kecerdasan', good: true },
  { key: 'bahagia', noun: 'kebahagiaan', good: true },
  { key: 'romantis', noun: 'keromantisan', good: true },
  { key: 'bersyukur', noun: 'kesyukuran', good: true },
  { key: 'tegas', noun: 'ketegasan', good: true },
  { key: 'karismatik', noun: 'kekarismaan', good: true },
  { key: 'kocak', hide: true, noun: 'kekocakan', good: true },
  { key: 'kacung', noun: 'kekacungan', good: false },
  { key: 'bodoh', noun: 'kebodohan', good: false },
  { key: 'jelek', noun: 'kejelekan', good: false },
  { key: 'miskin', noun: 'kemiskinan', good: false },
  { key: 'malas', noun: 'kemalasan', good: false },
  { key: 'pelit', noun: 'kepelitan', good: false },
  { key: 'sombong', noun: 'kesombongan', good: false },
  { key: 'cupu', noun: 'kecupuan', good: false },
  { key: 'noob', noun: 'kenooban', good: false },
  { key: 'gabut', noun: 'kegabutan', good: false },
  { key: 'jomblo', noun: 'kejombloan', good: false },
  { key: 'bucin', noun: 'kebucinan', good: false },
  { key: 'toxic', noun: 'ketoxican', good: false },
  { key: 'lemot', noun: 'kelemotan', good: false },
  { key: 'baper', noun: 'kebaperan', good: false },
  { key: 'pelupa', noun: 'kepelupaan', good: false },
  { key: 'alay', noun: 'kealayan', good: false },
  { key: 'gila', noun: 'kegilaan', good: false },
  { key: 'kepo', noun: 'kekepoan', good: false },
  { key: 'ngeselin', noun: 'kengeselan', good: false },
  { key: 'bau', noun: 'kebauan', good: false },
  { key: 'pemalas', hide: true, noun: 'kemalasan', good: false },
  { key: 'jahat', noun: 'kejahatan', good: false },
  { key: 'licik', noun: 'kelicikan', good: false },
  { key: 'kejam', noun: 'kekejaman', good: false },
  { key: 'sadis', noun: 'kesadisan', good: false },
  { key: 'serakah', noun: 'keserakahan', good: false },
  { key: 'curang', noun: 'kecurangan', good: false },
  { key: 'rakus', noun: 'kerakusan', good: false },
  { key: 'pemarah', noun: 'kemarahan', good: false },
  { key: 'galak', noun: 'kegalakan', good: false },
  { key: 'cerewet', noun: 'kecerewetan', good: false },
  { key: 'nakal', noun: 'kenakalan', good: false },
  { key: 'genit', noun: 'kegenitan', good: false },
  { key: 'playboy', noun: 'keplayboyan', good: false },
  { key: 'munafik', noun: 'kemunafikan', good: false },
  { key: 'pendendam', noun: 'kependendaman', good: false },
  { key: 'penakut', noun: 'kepenakutan', good: false },
  { key: 'lebay', noun: 'kelebayan', good: false },
  { key: 'julid', noun: 'kejulidan', good: false },
  { key: 'sirik', noun: 'kesirikan', good: false },
  { key: 'nyebelin', hide: true, noun: 'kenyebelan', good: false },
]

const BY_KEY = Object.fromEntries(TRAITS.map(t => [t.key, t]))

const tierOf = (p) => p === 0 ? 0 : p === 100 ? 11 : Math.min(10, Math.ceil(p / 10))

const GOOD_TXT = [
   ['{n} nol besar. Sama sekali tidak terdeteksi, alat ukurnya sampai bingung.', 'Kosong melompong. Tidak ada {n} sedikit pun, mungkin sedang libur panjang.'],
   ['Nyaris tak terlihat. Perlu kaca pembesar buat nemuin {n}-nya.', 'Sangat rendah. Tapi tenang, semua legenda pernah mulai dari bawah.'],
   ['Masih sangat kurang. Butuh banyak usaha dan doa.', 'Rendah banget. Jangan menyerah, masih ada jalan.'],
   ['Di bawah rata-rata. Ada bibit, tinggal disiram tiap hari.', 'Kurang, tapi belum parah. Masih bisa diperbaiki.'],
   ['Mulai kelihatan sedikit. Terus semangat, jangan kendor.', 'Lumayan lah, walau belum bisa dibanggakan.'],
   ['Hampir setengah jalan. Standar orang biasa, aman.', 'Pas-pasan tapi nyaman. Tidak mengecewakan, tidak mengagumkan.'],
   ['Di atas rata-rata. Mulai ada yang melirik nih.', 'Lumayan bagus! Sudah lewat setengah, tinggal dipoles.'],
   ['Bagus! Banyak orang yang diam-diam mengakuinya.', 'Mantap. {n}-nya sudah kelihatan dari jauh.'],
   ['Keren banget! Level ini jarang dimiliki orang.', 'Hebat. Sudah masuk kelas atas, tinggal sedikit lagi.'],
   ['Luar biasa! Hampir sempurna, orang-orang pasti iri.', 'Wow, ini level elite. Layak jadi panutan.'],
   ['Nyaris sempurna! Kurang sedikit lagi jadi legenda.', 'Dewa banget. Alat ukur sampai hampir meledak.'],
   ['SEMPURNA 100%! Level legenda, tidak ada tandingannya. Semua orang tunduk.', 'MAKSIMAL! {n}-nya menembus batas, layak diabadikan dalam sejarah.'],
]

const BAD_TXT = [
   ['Bersih total! Sama sekali tidak ada {n}. Kamu manusia teladan.', 'Nol besar, suci sempurna. Alat ukur sampai kagum.'],
   ['Hampir tidak ada. Nyaris bersih, aman terkendali.', 'Sangat rendah. Cuma bumbu tipis, tidak masalah.'],
   ['Rendah, masih aman. Sesekali kambuh, wajar.', 'Sedikit terdeteksi. Belum perlu khawatir.'],
   ['Mulai kelihatan dikit. Masih bisa dikendalikan.', 'Ada, tapi masih tahap ringan. Jaga terus ya.'],
   ['Lumayan terasa. Teman-teman mulai sadar.', 'Mulai mengganggu dikit. Perlu dikurangi nih.'],
   ['Setengah-setengah. Antara iya dan tidak, tapi condong iya.', 'Sedang. Kadang muncul, kadang bersembunyi.'],
   ['Sudah lewat setengah! Mulai jadi bahan obrolan grup.', 'Lumayan parah. Orang sekitar mulai geleng-geleng.'],
   ['Parah juga ya. Susah disangkal lagi.', 'Tinggi. Sudah jadi ciri khas, bukan lagi kebetulan.'],
   ['Sangat parah! Satu grup sudah tahu semua.', 'Gawat. {n}-nya sudah level berbahaya.'],
   ['Parah banget! Sudah jadi legenda di mana-mana.', 'Astaga, ini mah level akut. Butuh penanganan serius.'],
   ['Nyaris maksimal! Kurang sedikit lagi jadi juara dunia.', 'Hampir mencapai puncak. Alat ukur sampai berasap.'],
   ['MAKSIMAL 100%! Juara dunia {n}, tidak ada yang bisa menandingi. Selamat (atau turut berduka).', 'PECAH! {n}-nya tembus batas alat ukur. Sudah layak dapat piala.'],
]

const bar = (p, w = 12) => { const f = Math.round(p / 100 * w); return '█'.repeat(f) + '░'.repeat(w - f) }

const busy = new Set()
const ALIASES = TRAITS.map(t => 'cek' + t.key)
const MENU = TRAITS.filter(t => !t.hide).map(t => 'cek' + t.key)

module.exports = {
  name: 'cek',
  alias: ALIASES,
  category: 'fun',
  menu: MENU,
  desc: 'Cek sifat hiburan dengan skor acak: cek jahat, cek kacung, cek cantik, cek ganteng, cek bodoh, dan lainnya',
  run: async ({ sock, m, reply, text, args, command, prefix }) => {
    let key = command === 'cek' ? (args[0] || '').toLowerCase() : command.slice(3)
    const rest = command === 'cek' ? args.slice(1).join(' ') : text

    if (!key || !BY_KEY[key]) {
      const good = TRAITS.filter(t => t.good).map(t => t.key), bad = TRAITS.filter(t => !t.good).map(t => t.key)
      const head = key ? `Sifat "${key}" tidak ada.\n\n` : ''
      return reply(`${head}*CEK SIFAT*\nContoh: ${prefix}cek kacung  atau  ${prefix}cekkacung\nBisa tag orang: ${prefix}cekcantik @user (atau reply pesannya)\n\n*Sifat bagus:*\n${good.join(', ')}\n\n*Sifat buruk:*\n${bad.join(', ')}`)
    }
    const trait = BY_KEY[key]

    if (busy.has(m.sender)) return reply('Tunggu hasil cek sebelumnya selesai dulu ya.')
    busy.add(m.sender)

    const t = targets(m, rest)[0]
    const who = t || m.sender
    const mentions = [who]
    const label = t && t !== m.sender ? tag(t) : 'mu'
    const sep = label === 'mu' ? '' : ' '
    const title = `${trait.noun}${sep}${label}`

    try {
      const p = Math.floor(Math.random() * 101)
      const line = pick((trait.good ? GOOD_TXT : BAD_TXT)[tierOf(p)]).replace(/\{n\}/g, trait.noun)
      const result = `*CEK ${trait.key.toUpperCase()}*\n\n${bar(p)} *${p}%*\n\nTingkat ${title}: *${p}%*\n\n${line}\n\n_Hanya hiburan, jangan baper._`
      await sock.sendMessage(m.chat, { text: result, mentions }, { quoted: m })
    } catch (e) {
      console.log('[cek]', e.message)
      reply('Gagal menjalankan cek: ' + e.message)
    } finally {
      busy.delete(m.sender)
    }
  },
}
