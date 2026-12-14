/**

* Kaguya Multi Device — WhatsApp & Tele Bot
* 
* Library      : whiskeysockets baileys
* Type         : Plugins | ESM Modules
* Creator      : YannRzy Tech
* Owner        : ImYanXian
* Recode       : (Your Name)
* 
* Developer Channels:
* • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
*
* Info Update Kaguya Channels:
* • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
* 
* License      : Proprietary (lihat LICENSE)
* Copyright © YannRzy Tech 2026
* All Rights Reserved.
*
* Dilarang menghapus credit, menjual ulang, atau menyebarkan
* script ini tanpa izin tertulis dari YannRzy Tech.

**/

import { watchFile, unwatchFile } from 'fs'
import chalk from 'chalk'
import { fileURLToPath } from 'url'

// ===== PERFORMA (biarkan default) =====
// Batas memori & jeda kirim pesan supaya nomor tidak mudah banned.
global.perf = {
    maxMsgAgeSec: 0,
    maxPendingPerChat: Infinity,
    memSoftRatio: 1,
    memHardRatio: 1,
    rssHardRatio: 1,
    connectStuckMs: 86_400_000,
    deadSocketMs: 86_400_000,
    tmpMaxAgeMs: 86_400_000,
    quiet: false,
    minDelayMs: 1200,
    maxDelayMs: 3200,
    perMinute: 20,
    perChatPerMinute: 10
}

// ===== IDENTITAS BOT (WAJIB DIISI) =====
// Nomor pakai kode negara, tanpa + atau spasi. Contoh: 628123456789
global.owners = [6288212949095] // Nomor owner (boleh lebih dari satu)
global.ownername = 'pais' // Nama owner
global.nomorbot = '6288231625715' // Nomor yang dipakai bot
global.namebot = "Kaguya MD" // Nama bot
global.creator = "YannRzy Official" // Nama kreator di menu
global.versi = "10.0" // Versi bot
global.paircode = "PAISTZYY" // Kode pairing custom, 8 huruf/angka
global.saluran = {
name: "Kaguya MD | YannRzy Ch.",
id: "120363290012666602@newsletter"
} // Saluran WA yang tampil di pesan bot (id kosongkan kalau tidak punya)

// ===== LOGIN WHATSAPP =====
global.session = {
usePairingCode: true, // true = login pakai kode pairing, false = scan QR
compact: true, // true = file session lebih ringkas
autoClear: {
enabled: true, // true = bersihkan cache session otomatis (login aman)
intervalMinutes: 60, // tiap berapa menit
},
backup: {
keep: 3, // jumlah backup session yang disimpan
},
}

// ===== PLATFORM (true = nyala) =====
// Telegram & Discord butuh token, isi di bawah.
global.platforms = {
whatsapp: true,
telegram: true,
discord: true
}

// ===== NOTIF GRUP (true = nyala) =====
// Pesan otomatis saat ada member masuk/keluar, atau jadi/turun admin.
global.groupNotif = true

// ===== MODE BOT =====
global.modeCategory = ["all"] // Menu yang aktif: ["all"] atau contoh ["store", "group"]
global.public = {
whatsapp: true, telegram: true, discord: true } // true = semua orang bisa pakai, false = hanya owner (per platform)
global.grupbot = false // false = bot tidak merespon di grup
global.replyCardOn = true // true = balasan tampil dengan kartu
global.dbEngine = 'sqlite' // jenis database (biarkan)
global.chatOnly = 'all' // 'all' = di mana saja, 'private' = hanya chat pribadi, 'group' = hanya grup
global.prefix = ["#", ".", "!", ","] // awalan command, "" = tanpa awalan
global.SetMenu = ["interactive"] // tipe menu default: rich / button / native / interactive / nobutton (bisa diganti lewat command setmenu)
global.multiplier = 38 // pengali XP/level (makin kecil makin cepat naik)

// Pendaftaran user: wajib = harus daftar dulu sebelum pakai bot, bebas = command yang boleh dipakai tanpa daftar
global.daftar = {
wajib: true,
bebas: ['daftar', 'xp-register', 'unreg', 'xp-unregister', 'unregister']
}

// ===== FITUR OTOMATIS (true = nyala, false = mati) =====
// Bisa diubah dari chat lewat command owner, otomatis tersimpan di sini.
global.features = {
antiCall: 'off', // Telepon masuk: 'off' = dibiarkan, 'tolak' = ditolak, 'block' = ditolak + diblokir (.anticall)
autoAction: false, // Tandai pesan masuk terbaca + tampil "sedang mengetik..." (.autoread / .autotyping)
autoRecordVn: false, // Tampil "sedang merekam suara..." (.autotyping on record)
autoStory: false, // Lihat + reaksi otomatis ke story WA (.autoreadsw / .autoreactsw)
storyEmoji: '🥰', // Emoji untuk reaksi story
logMessage: true, // Tampilkan log pesan di terminal
useLimit: true, // true = command berlimit memotong limit, false = SEMUA command gratis tanpa limit (.onlimit / .offlimit)
dailyLimitReset: true, // Reset limit harian user otomatis
defaultLimit: 20, // Limit default user baru & isi ulang harian (1-1000, bisa lewat .setlimitdefault)
smartTriggers: false, // Bot balas otomatis kalau disapa "p", "bot", dll (.smarttrigger)
autoBlockPm: false, // Blokir siapa pun yang chat pribadi ke bot (owner aman)
autoBlockMsg: '', // Pesan sebelum diblokir (kosongkan kalau tidak perlu)
autoBlockWhitelist: [], // Nomor yang tidak diblokir, contoh: ["628123456789"]
}

// ===== PESAN & TAMPILAN =====
// Balasan bot saat command ditolak
global.mess = {
wait: "Tunggu sebentar ya, lagi aku urus dulu...",
owner: "Khusus owner. Yang ini nggak bisa aku bukain~",
admin: "Khusus admin. Nanti aku kena omel kalau nekat!",
premium: "Yang ini khusus premium. Menarik sih, tapi belum bisa~",
group: "Fitur ini cuma jalan di dalam grup ya!",
private: "Fitur ini cuma bisa dipakai di private chat ya!"
}

// Media di menu (isi link gambar/audio/video)
// Audio menu: dipilih RANDOM tiap menu dibuka. Tambah/kurangi baris bebas (audio8, audio9, dst), kode menu tidak perlu diubah.
global.audioMenu = {
audio1: "https://cdn.zass.in/ZAzawIok4N.mp3",
audio2: "https://cdn.zass.in/FE2Ol0Ln5B.mp3",
audio3: "https://cdn.zass.in/W6QajKNLAR.mp3",
audio4: "https://cdn.zass.in/YrV9wPeDBr.mp3",
audio5: "https://cdn.zass.in/6OCUJDkhE6.mp3",
audio6: "https://cdn.zass.in/eIrrkhC1f5.mp3",
audio7: "https://cdn.zass.in/fwA6zRQvgC.mp3",
audio8: "https://cdn.zass.in/useSYCEyO4.mp3",
audio9: "https://cdn.zass.in/zFjxneQsic.mp3"
}
// Nama & author yang tertera di sticker buatan bot
global.stickerPack = {
packname: global.namebot,
author: `\nMade By YannRzy Tech\nBot: ${global.nomorbot}\n\n\n\n\n\n${global.namebot}`
}

// ===== TOKEN & API KEY (kosongkan yang tidak dipakai) =====
// Jangan bagikan file ini ke orang lain kalau token sudah terisi!
global.token = {
github: "",
premku: "",
sociabuzz: "azresenpai",
termai: "Bell409",
vercel: "",
vercelTeamId: ""
}

// ===== TELEGRAM (token dari @BotFather) =====
global.telegram = {
token: "",
owners: [7113158281], // ID Telegram owner (angka)
dropPending: true, // abaikan pesan lama saat bot baru nyala
maxAgeSec: 0, // abaikan pesan lebih tua dari X detik (0 = tidak dibatasi)
registerCommands: true, // daftarkan command ke Telegram otomatis
hideCategories: ['rich', 'rpg', 'user', 'fun', 'clan', 'discord'], // kategori yang disembunyikan dari menu
promo: { // promosi otomatis
enabled: true,
perDay: 2, // berapa kali sehari
minGapHours: 6, // jarak minimal antar promosi (jam)
windowStart: 8, // jam mulai
windowEnd: 22, // jam selesai
buttons: true
}
}

// ===== DISCORD (token dari Discord Developer Portal) =====
global.discord = {
token: "",
owners: [""], // ID Discord owner
cuteText: false, // true = gaya bahasa imut
registerSlash: true, // daftarkan slash command otomatis
messageContent: true, // baca isi pesan (aktifkan juga di Developer Portal)
maxUploadMB: 10, // batas ukuran file yang dikirim (MB)
maxAgeSec: 0, // abaikan pesan lebih tua dari X detik (0 = tidak dibatasi)
status: '', // teks status bot (kosong = default)
hideCategories: ['rich', 'rpg', 'user', 'fun', 'clan'], // kategori yang disembunyikan
// kategori yang tampil di menu
menuCategories: ['main', 'discord', 'ai', 'download', 'search', 'tools', 'convert', 'sticker', 'audio', 'maker', 'group', 'game', 'anime', 'asisten', 'cek'],
music: { // pemutar musik voice
maxQueue: 50, // maksimal lagu di antrean
maxMinutes: 120, // maksimal durasi per lagu (menit)
idleLeaveSec: 180 // keluar dari voice kalau antrean kosong (0 = tetap)
}
}

// ===== TOKO / JUALAN (opsional, lewati kalau tidak jualan) =====
// Beli panel otomatis lewat provider
global.belipanel = {
url: "https://zanspiwptero.shoppanel.my.id",
apiKey: "",
panelUrl: ""
}

// Nama & gaya AI chat bot
global.autoai = { name: global.namebot, aliases: [], persona: '', voice: 'cute voice' }

// ===== TOKO / JUALAN (opsional, lewati kalau tidak jualan) =====
global.toko = {
// Kode QRIS statis toko kamu
qris: "00020101021126570011ID.DANA.WWW011893600915302169795102090216979510303UMI51440014ID.CO.QRIS.WWW0215ID10265029601680303UMI5204549953033605802ID5923Toko Digital Store Iyan6013Kab. Kotabaru6105721626304048D",

// Gateway gopay pembayaran otomatis (saluran donasi otomatis ikut global.saluran.id)
gateway: {
        url: "",
        token: "",
        storeName: "Toko Digital Store Iyan",
        ttlMin: 10,
        graceMin: 45,
        pollSec: 8,
        idlePollSec: 30,
        notifyIncoming: true,
        donateMax: 10000000
    },

    // Pengaturan unduh file produk
    fetch: {
        cacheMin: 30,
        maxMB: 100,
        timeoutSec: 120,
        githubToken: ""
    }
}

// ===== SEWA BOT =====
global.sewa = {
    on: false, // true = bot hanya aktif di grup yang menyewa
    autoLeave: false, // true = bot keluar otomatis saat sewa habis
    // Paket sewa: nama, lama (hari, null = permanen), harga (Rp)
    plans: [
        { id: "harian",   nama: "1 Hari",   hari: 1,    harga: 2000 },
        { id: "mingguan", nama: "7 Hari",   hari: 7,    harga: 5000 },
        { id: "bulanan",  nama: "30 Hari",  hari: 30,   harga: 10000 },
        { id: "3bulan",   nama: "90 Hari",  hari: 90,   harga: 20000 },
        { id: "permanen", nama: "Permanen", hari: null, harga: 50000 }
    ]
}

// ===== JUAL VPS (DigitalOcean) =====
global.digitalocean = {
    token: "",
    region: "sgp1",
    sellers: [],
    ownerPanels: [],
    plans: {
        vps1g1c: { size: "s-1vcpu-1gb", ram: "1GB", cpu: "1 vCPU" },
        vps2g1c: { size: "s-1vcpu-2gb", ram: "2GB", cpu: "1 vCPU" },
        vps2g2c: { size: "s-2vcpu-2gb", ram: "2GB", cpu: "2 vCPU" },
        vps4g2c: { size: "s-2vcpu-4gb", ram: "4GB", cpu: "2 vCPU" },
        vps8g4c: { size: "s-4vcpu-8gb", ram: "8GB", cpu: "4 vCPU" }
    }
}

// ===== JUAL PANEL (Pterodactyl) =====
// Isi domain & API key panel. Yang berakhiran 2 = server cadangan (opsional, egg/nest/node/location/docker ikut server utama)
global.panel = {
    domain: "",
    plta: "",
    pltc: "",
    egg: 15,
    nest: 5,
    node: 1,
    location: 1,
    docker: "ghcr.io/parkervcp/yolks:nodejs_22",

    domain2: "",
    plta2: "",
    pltc2: "",

    store: {
        name: "YannRzy Panel",
        web: "",
        contact: "",
        expired: "1 bulan",
        garansi: "15 hari",
        email: "panel.local",
        terms: [
            "Dilarang memakai script DDoS",
            "Dilarang menambah egg tanpa izin pemilik",
            "Dilarang menyalakan 2FA / membuat rusuh",
            "Dilarang menghapus akun admin",
            "Dilarang mengintip / mencuri / mengganti script",
            "Pelanggaran = blacklist dan hukuman lainnya",
            "Simpan data ini sebaik mungkin"
        ]
    },

    // Paket panel: ram/disk dalam MB, cpu dalam % (0 = unlimited)
    plans: {
        "1gb":  { ram: 1050,  disk: 3050,  cpu: 30 },
        "2gb":  { ram: 2070,  disk: 2070,  cpu: 60 },
        "3gb":  { ram: 3090,  disk: 3090,  cpu: 90 },
        "4gb":  { ram: 4110,  disk: 4110,  cpu: 120 },
        "5gb":  { ram: 5130,  disk: 5130,  cpu: 150 },
        "6gb":  { ram: 6050,  disk: 6050,  cpu: 180 },
        "7gb":  { ram: 7050,  disk: 7050,  cpu: 210 },
        "8gb":  { ram: 8050,  disk: 8050,  cpu: 240 },
        "9gb":  { ram: 9050,  disk: 9050,  cpu: 270 },
        "10gb": { ram: 10050, disk: 10050, cpu: 300 },
        "unli": { ram: 0,     disk: 0,     cpu: 0 }
    },

    onlyGroup: false
}

let file = fileURLToPath(import.meta.url)
watchFile(file, () => {
    unwatchFile(file)
    console.log(chalk.redBright("Update config.js"))
    import(`${file}?update=${Date.now()}`)
})
