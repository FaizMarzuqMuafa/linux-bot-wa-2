// ╭┈┈⬡ baca dulu ya~ semua pengaturan いつき～なかの✨ ada di bawah ini, jangan buru-buru~ ✨
const config = {

    info: {
        website: 'https://codeku.itsuki-nakano.my.id',
        grupwa: 'https://chat.whatsapp.com/HmIahy6SMKuDIhl4IFCyTT?s=cl&p=a&iam=2'
    },

    owner: {
        name: 'AlwaysLennz',                    // Nama owner~ orang spesialnya いつき～なかの✨
        number: ['6285791368765']         // Format: 628xxx (tanpa + atau 0)
    },

    session: {
        pairingNumber: '6285791368765',   // Nomor WA yang akan di-pair sama いつき～なかの✨
        pairingCode: 'ITSUKIMD',          // Kode pairing custom, WAJIB 8 karakter (huruf/angka)
        usePairingCode: true              // true = Pairing Code, false = QR Code
    },

        bot: {
    name: 'いつき～なかの✨',
    version: '5.1.0',
    developer: 'AlwaysLennz (didukung oleh いつき～なかの✨)',
    tqtoStyle: 'v1'
    },

    // ⬇️ TEMPEL DI SINI (jangan lupa koma di akhir)
    tqto: {
        style: 'v3',            // dipakai kalau .settqto belum pernah diset
        live: {
            photo: 'https://u.pone.rs/huhwycuf.jpg',          // URL foto AlwaysLennz  (kosong = PP WhatsApp owner utama)
            video: 'https://u.pone.rs/geuwdzah.mp4',          // URL mp4 4-6 detik, persegi, < 1.5 MB (kosong = animasi bintang)
            photoHold: 3,       // lama foto diam sebelum fade ke video (detik)
            aura: true          // aura di border PP pas video tampil
        },
        owners: {
            main:   { name: 'AlwaysLennz',    number: '6285165823662', photo: 'https://u.pone.rs/huhwycuf.jpg' },
            owner1: { name: '-', number: '', photo: '' },
            owner2: { name: '-',  number: '', photo: '' }
        }
    },
    
    // ╭┈┈⬡ ASSETS (URL) ~ folder assets/ sudah tidak dipakai lagi
    // ┃ isi URL langsung (https://...) ke tiap key di bawah ini.
    // ┃ Kosong = dianggap belum ada (fallback bawaan tiap fitur tetap jalan).
    // ┃ Nama key = nama file lama tanpa ekstensi, jadi gampang dicocokin.  
    // ╰┈┈⬡ Bisa juga diganti lewat command .ganti-* (disimpan di database/main/assetUrls.json)
    assets: {

        images: {
            'nakano': 'https://cdn.zass.in/3IPxdg5ZZD.jpg',              // nakano.jpg (thumbnail utama / menu)
            'nakano2': 'https://cdn.zass.in/3IPxdg5ZZD.jpg',             // nakano2.jpg
            'nakano3': 'https://cdn.zass.in/3IPxdg5ZZD.jpg',             // nakano3.jpg
            'nakano-v7': 'https://cdn.zass.in/fGyLxbgPHY.jpg',           // nakano-v7.jpg
            'nakano-v8': 'https://cdn.zass.in/boJORpUZD9.jpg',           // nakano-v8.jpg
            'nakano-v9': 'https://cdn.zass.in/dS8h4mwhov.jpg',           // nakano-v9.jpg
            'nakano-v11': 'https://cdn.zass.in/S6ldAUo0uE.jpg',          // nakano-v11.jpg
            'nakano-v10': '',   // nakano-v10.jpg (thumbnail menu v10, kosong = pakai nakano-v9)
            'nakano-v12': '',   // nakano-v12.jpg (kosong = pakai nakano-v11)
            'nakano-v13': '',   // nakano-v13.jpg (kosong = pakai nakano)
            'nakano-v14': '',   // nakano-v14.jpg (kosong = pakai nakano-v11 / nakano)
            'nakano-v16': '',   // nakano-v16.jpg (kosong = pakai nakano-v9)
            'nakano-v20': 'https://cdn.zass.in/hlwSdpZ5aW.jpg',          // nakano-v20.jpg
            'nakano-v21': 'https://cdn.zass.in/S6ldAUo0uE.jpg',          // nakano-v21.jpg (header menu v21)
            'nakano-v22': 'https://cdn.nekohime.site/file/kqhwmjf7.jpg',   // nakano-v22.jpg (avatar header menu v22, kosong = pakai nakano2 / nakano)
            'nakano-allmenu': 'https://cdn.zass.in/9KPPPTRdfK.jpg',      // nakano-allmenu.jpg
            'nakano-store': 'assets/images/itsuki-store.jpg',        // nakano-store.jpg
            'nakano-rules': 'assets/images/itsuki-rules.jpg',        // nakano-rules.jpg
            'nakano-games': 'assets/images/itsuki-games.jpg',        // nakano-games.jpg
            'nakano-rpg': 'assets/images/itsuki-rpg.jpg',          // nakano-rpg.jpg
            'nakano-otp': 'assets/images/itsuki-otp.jpg',          // nakano-otp.jpg
            'nakano-winner': 'assets/images/itsuki-winner.jpg',       // nakano-winner.jpg
            'nakano-levelup': 'https://cdn.zass.in/3IPxdg5ZZD.jpg',      // nakano-levelup.jpg
            'nakano-promote': 'assets/images/itsuki-promote.jpg',      // nakano-promote.jpg
            'nakano-demote': 'assets/images/itsuki-demote.jpg',       // nakano-demote.jpg
            'itsukinakanopagi': 'https://cdn.zass.in/S6ldAUo0uE.jpg',        // itsukinakanopagi.jpg
            'itsukinakanomalam': 'https://cdn.zass.in/hlwSdpZ5aW.jpg',       // itsukinakanomalam.jpg
            'pp-kosong': 'assets/images/pp-kosong.jpg',          // pp-kosong.jpg (avatar kosong / fallback)
            'sea': 'https://cdn.zass.in/S6ldAUo0uE.jpg',                // AlwaysLennz .jpg
            'test': 'assets/images/test.webp',               // test.webp
            'nokia_template': 'https://files.catbox.moe/kty46c.jpg',     // nokia_template.jpg
            // ── opsional: dulu dicek oleh kode tapi filenya memang tidak ada di assets ──
            'nakano-welcome': '',
            'nakano-goodbye': '',
            'nakano-ai': '',
            'nakano-music': '',
            'nakano-film': '',
            'nakano-tools': '',
            'giveaway': ''
        },

        // thumbnail per-kategori menu (dulu cat-<kategori>.jpg), contoh: main: 'https://...'
        categories: {},

        video: {
            'nakano': 'https://cdn.zass.in/3859mBuKFs.mp4',              // nakano.mp4 (header menu / welcome / goodbye)
            'nakano-reply-v4': 'https://cdn.zass.in/3859mBuKFs.mp4',     // nakano-reply-v4.mp4 (reply variant 4)
            'nakano-v21': 'https://cdn.zass.in/3859mBuKFs.mp4',          // nakano-v21.mp4 (header video menu v21)
            // ── opsional ──
            'nakano-allmenu': '',
            'greetpagi': '',
            'greetmalam': '',
            'greet': ''
        },

        audio: {
            'nakano': 'https://cdn.nekohime.site/file/gegb98w3.mp3',              // nakano.mp3 (audio menu)
            'tes': 'https://cdn.nekohime.site/file/gegb98w3.mp3'                 // tes.mp3
        },

        fonts: {
            'Cinzel': 'https://raw.githubusercontent.com/fiturmediafire-beep/hsn-assets/main/fonts/Cinzel.ttf',             // Cinzel.ttf
            'Epep': 'https://raw.githubusercontent.com/fiturmediafire-beep/hsn-assets/main/fonts/Epep.ttf',               // Epep.ttf
            'Rajdhani-Bold': 'https://raw.githubusercontent.com/fiturmediafire-beep/hsn-assets/main/fonts/Rajdhani-Bold.ttf',      // Rajdhani-Bold.ttf
            'Zahraaa': 'https://raw.githubusercontent.com/fiturmediafire-beep/hsn-assets/main/fonts/Zahraaa.ttf',            // Zahraaa.ttf (tulisan tangan .nulis)
            'arialnarrow': 'https://raw.githubusercontent.com/fiturmediafire-beep/hsn-assets/main/fonts/arialnarrow.ttf',        // arialnarrow.ttf
            'nokiafc22': 'https://raw.githubusercontent.com/fiturmediafire-beep/hsn-assets/main/fonts/nokiafc22.ttf'           // nokiafc22.ttf
        },

        // ── template fitur maker (folder lama → group) ──
        fakequotes2: {
            'qc': 'https://raw.githubusercontent.com/ryyntwx/allimagerin/refs/heads/main/qc.png',                 // qc.png
            'Inter-Medium': 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fAZ9hiJ-Ek-_EeA.woff2',       // fonts/Inter-Medium.ttf
            'Inter-Regular': 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2',      // fonts/Inter-Regular.ttf
            'Inter-SemiBold': 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYAZ9hiJ-Ek-_EeA.woff2'      // fonts/Inter-SemiBold.ttf
        },
        faketele: {
            'bg_tele': 'https://raw.githubusercontent.com/ryyntwx/Image-rinn/refs/heads/main/c8ac4ffc-618c-411c-b36c-45c06c7e5a5e.png'             // bg_tele.png
        },
        ignotes: {
            'template': 'https://raw.githubusercontent.com/ryyntwx/allimagerin/refs/heads/main/bf3903f6-ae57-4d75-96a4-5c2e00c441c1.png',           // template.png
            'Inter-Medium': 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fAZ9hiJ-Ek-_EeA.woff2',       // fonts/Inter-Medium.ttf
            'Inter-SemiBold': 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYAZ9hiJ-Ek-_EeA.woff2'      // fonts/Inter-SemiBold.ttf
        },
        polisimeme: {
            'template_polisi': '',    // template_polisi.png
            'Inter-Bold': ''          // fonts/Inter-Bold.ttf
        },
        wdws_meme: {
            'template_wdws': 'https://raw.githubusercontent.com/ryyntwx/allimagerin/refs/heads/main/wdws.png',      // template_wdws.png
            'Inter-Bold': 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYAZ9hiJ-Ek-_EeA.woff2'          // fonts/Inter-Bold.ttf
        },
        ttqc: {
            'template': 'https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/ttqc/qyzwa.png',                 // template.png
            'PlusJakartaSans-Regular': 'https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/ttqc/PlusJakartaSans-Regular.ttf',  // fonts/PlusJakartaSans-Regular.ttf
            'PlusJakartaSans-Medium': 'https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/ttqc/PlusJakartaSans-Medium.ttf',   // fonts/PlusJakartaSans-Medium.ttf
            'PlusJakartaSans-Bold': 'https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/ttqc/PlusJakartaSans-Bold.ttf',     // fonts/PlusJakartaSans-Bold.ttf
            'fa-solid-900': 'https://raw.githubusercontent.com/Ditzzx-vibecoder/Assets/main/ttqc/fa-solid-900.ttf',             // fonts/fa-solid-900.ttf
            'NotoColorEmoji': 'https://github.com/googlefonts/noto-emoji/raw/main/fonts/NotoColorEmoji.ttf'            // fonts/NotoColorEmoji.ttf
        },
        kertas: {
            'magernulis1': 'assets/images/magernulis1.jpg'         // magernulis1.jpg (template .nulis)
        },
        fakecall: {
    'template_call': 'https://raw.githubusercontent.com/ryyntwx/allimagerin/refs/heads/main/353dc125-a39c-4d27-9ba5-9ec7dfa6624a.png',
    'Roboto-Bold': 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc4AMP6lQ.woff2',
    'Roboto-Regular': 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxKKTU1Kg.woff2',
    'emoji-apple': 'https://media.githubusercontent.com/media/Ditzzx-vibecoder/entahlah/main/emoji-apple.json'
},

        // ── SRT (Shuffle Reply Thumb): daftar URL gambar random, satu URL per baris ──
        // dulu: assets/images/shuffle/*.jpg (18 file)
        shuffle: []
    },

    mode: 'public',

    command: {
        prefix: '.'
    },

    
    vercel: {
        // ambil token vercel di: https://vercel.com/account/tokens
        token: 'YOUR_VERCEL_TOKEN'                        // Token Vercel~ wajib diisi biar .deploy nya いつき～なかの✨ bisa jalan ✨
    },
    
    github: {
        token: 'YOUR_GITHUB_TOKEN',   // ⚠️masukin token github
        owner: 'fiturmediafire-beep',
        repo: 'Itsuki-ai-Tourl',
        branch: 'main',
        folder: 'uploads'
    },

    store: {
        payment: [
    { name: 'Dana', number: '628xxxxxxxxxxxx', holder: 'YourName' },
    { name: 'OVO', number: '628xxxxxxxxxxxx', holder: 'YourName' },
    { name: 'GoPay', number: '62xxxxxxxxx', holder: 'YourName' },
    { name: 'ShopeePay', number: '62xxxxxxxxx', holder: 'YourName' }
        ],
        qris: '-'
    },

    donasi: {
        payment: [
    { name: 'Dana', number: '08xxxxxxxxxxxx', holder: 'YourName ♡ いつき～なかの✨ berterima kasih' },
    { name: 'GoPay', number: '08xxxxxxxxxx', holder: 'YourName ♡ いつき～なかの✨ berterima kasih' },
    { name: 'OVO', number: '08xxxxxxxxxxxx', holder: 'YourName ♡ いつき～なかの✨ berterima kasih' }
        ],
        links: [
            { name: 'Saweria', url: 'saweria.co/username' },
            { name: 'Trakteer', url: 'trakteer.id/username' }
        ],
        benefits: [
    'Bantu いつき～なかの✨ tetap bersinar di panggung ini~ ✨',
    'Bikin dunia いつき～なかの✨ jadi lebih stabil dan hangat~',
    'Fitur baru? いつき～なかの✨ kasih lebih cepat khusus buat kamu~ ♡',
    'Kamu jadi lebih dekat dengan いつき～なかの✨… spesial loh~'
        ],
        qris: '-'
    },

    energi: {
        enabled: true, // Kalau true, sistem energi/limit いつき～なかの✨ bekerja
        default: 99999,
        premium: 99999999,
        owner: -1
    },

    sticker: {
    packname: 'Itsuki ✨ Chan  Mode ♡',
    author: 'YourName\n\nTerima kasih sudah mendukung いつき～なかの✨ ya~ ♡'
    },

    saluran: {
    id: '120363412274875891@newsletter',
    name: '= いつき〜なかの✨ Nakano Channel ✨ ♡ =',
    link: 'https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w'
    },

    groupProtection: {
    antilink: 'Eh~ @%user% kirim link ya? いつき～なかの✨ gak suka itu loh… jadi pesannya aku hapus ya~ ♡',
    antilinkKick: 'Hmm~ @%user% kirim link… いつき～なかの✨ sedih, jadi kamu harus keluar dulu ya~ bye bye~ ✨',
    antilinkGc: 'Ara~ @%user% kirim link grup WA? Itu rahasia loh… jadi いつき～なかの✨ hapus ya~',
    antilinkGcKick: 'Yahh @%user%… kirim link grup itu gak boleh loh~ jadi いつき～なかの✨ keluarkan ya~ ♡',
    antilinkAll: 'Hmm~ @%user% kirim sesuatu yang mencurigakan ya? いつき～なかの✨ hapus aja deh~',
    antilinkAllKick: 'Maaf ya @%user%… いつき～なかの✨ gak punya pilihan lいつき～なかの✨n~ kamu harus keluar dulu ✨',
    antitagsw: 'Eh? @%user% mいつき～なかの✨n tag status? いつき～なかの✨ hapus ya, itu ganggu loh~',
    antiviewonce: 'Ufufu~ pesan sekali lihat dari @%user% berhasil いつき～なかの✨ intip~ rahasia terbongkar~ 👁️',
    antiremove: 'Eh~ @%user% hapus pesan? いつき～なかの✨ masih ingat kok… ini dia isinya~',
    antihidetag: 'Hidetag dari @%user%? Nggak bisa sembunyi dari いつき～なかの✨ loh~ aku hapus ya~',
    antitoxicWarn: 'Nee~ @%user% ngomongnya kasar banget… いつき～なかの✨ kasih peringatan ya (%warn%/%max%)… jangan bikin いつき～なかの✨ kecewa lagi ya~ ♡',
    antitoxicAction: 'Yahh… @%user% kelewatan… いつき～なかの✨ harus %method% kamu sekarang… (%warn%/%max%)',
    antidocument: 'Hmm~ dokumen dari @%user%? いつき～なかの✨ hapus dulu ya, biar aman~',
    antisticker: 'Sticker dari @%user%? Hehe~ lucu sih… tapi tetap いつき～なかの✨ hapus ya~',
    antimedia: 'Media dari @%user% terlalu berisik~ いつき～なかの✨ hapus aja ya~',
    antibot: 'Ara ara~ @%user% ternyata bot ya? いつき～なかの✨ gak suka sいつき～なかの✨ngan… jadi aku kick ya~ 🤖✨',
    notAdmin: 'Ehh… いつき～なかの✨ belum jadi admin… jadi belum bisa apa-apa nih… bantuin いつき～なかの✨ dong? ♡'
},

    features: {
        antiSpam: true,
        antiSpamInterval: 3000,
        antiCall: true, // Kalau true, いつき～なかの✨ bakal nolak panggilan masuk~
        blockIfCall: true, // Kalau true, いつき～なかの✨ blokir nomor yang berani nelpon いつき～なかの✨~
        autoTyping: false,
        autoRead: true,
        logMessage: true,
        dailyLimitReset: true,
        smartTriggers: false
    },

    registration: {
        enabled: false, // Kalau true, harus daftar dulu ya sebelum main sama いつき～なかの✨~
        rewards: {
            koin: 30000,
            energi: 300,
            exp: 300000
        }
    },

    welcome: { defaultEnabled: false },
    goodbye: { defaultEnabled: false },

    premiumUsers: [],
    partnerUsers: [],
    bannedUsers: [],

    ui: {
        menuVariant: 3,
        allMenuVariant: 2   // Variant default buat allmenu (v1-v5)
    },

    messages: {
    wait: 'Tunggu bentar ya~ いつき～なかの✨ lagi proses dengan penuh cinta… jangan kemana-mana~ ♡',
    success: 'Yatta~ berhasil loh! いつき～なかの✨ sudah menyelesいつき～なかの✨kan permintaan kamu dengan sempurna ✨',
    error: 'Eh… gagal ya? Maaf ya… mungkin いつき～なかの✨ lagi capek sedikit… coba lagi nanti ya~',

    ownerOnly: 'Hmm~ fitur ini cuma untuk orang spesialnya いつき～なかの✨ loh… kamu belum termasuk~ ♡',
    premiumOnly: 'Ara~ ini khusus Premium loh~ kalau mau lebih dekat sama いつき～なかの✨, upgrade dulu ya~ ✨',

    groupOnly: 'Hehe~ ini cuma bisa dipakいつき～なかの✨ di grup loh~ いつき～なかの✨ butuh banyak orang biar seru~',
    privateOnly: 'Ini rahasia kita berdua aja ya… cuma bisa di chat pribadi loh~ ♡',

    adminOnly: 'Ehh~ kamu belum admin… いつき～なかの✨ butuh yang punya kekuatan lebih nih~',
    botAdminOnly: 'いつき～なかの✨ belum jadi admin… gimana mau bantu kamu coba? Jadikan dulu ya~ ✨',
    
    cooldown: 'Sabar ya~ jangan buru-buru… tunggu %time% detik lagi, nanti いつき～なかの✨ layani lagi kok~ ♡',
    energiExceeded: 'Yahh… energi kamu habis… いつき～なかの✨ jadi gak bisa bantu… istirahat dulu atau jadi Premium ya~ ✨',

    banned: 'Hmm… いつき～なかの✨ sedih… kamu sudah melanggar aturan… jadi gak bisa main bareng lagi… 🚫',

    rejectCall: 'Ehh jangan ditelepon dong~ いつき～なかの✨ malu… chat aja ya~ ♡'
},

    database: { path: './database/main' },
    backup: { enabled: false, intervalHours: 24, retainDays: 7 },
    scheduler: { resetHour: 0, resetMinute: 0 },

    // Pengaturan dev mode~ auto aktif kalau NODE_ENV=development
    dev: {
        enabled: process.env.NODE_ENV === 'development',
        watchPlugins: true,    // Hot reload plugins~ ini aman kok
        watchSrc: false,       // DIMATIKAN - reload src bikin koneksi いつき～なかの✨ konflik 440
        debugLog: false        // Tampilkan stack trace kalau perlu
    },

    // boleh dikosongin dulu ya~
    pterodactyl: {
        server1: {
            domain: '',
            apikey: '',
            capikey: '',
            egg: '15',
            nestid: '5',
            location: '1'
        },
        server2: {
            domain: '',
            apikey: '',
            capikey: '',
            egg: '15',
            nestid: '5',
            location: '1'
        },
        server3: {
            domain: '',
            apikey: '',
            capikey: '',
            egg: '15',
            nestid: '5',
            location: '1'
        },
        server4: {
            domain: '',
            apikey: '',
            capikey: '',
            egg: '15',
            nestid: '5',
            location: '1'
        },
        server5: {
            domain: '',
            apikey: '',
            capikey: '',
            egg: '15',
            nestid: '5',
            location: '1'
        }
    },

    digitalocean: {
        token: '',
        region: 'sgp1',
        sellers: [],
        ownerPanels: []
    },

    // CATATAN: ini di versi free gak ada ya~ adanya cuma di sc pt いつき～なかの✨
    //  daftar di: https://pakasir.com/
    pakasir: {
        enabled: true,
        slug: '',
        apiKey: '',
        defaultMethod: 'qris',
        sandbox: false,
        pollingInterval: 5000
    },
    
    // CATATAN: ini di versi free gak ada ya~ adanya cuma di sc pt いつき～なかの✨
    // Ambil apikey di: https://ditznesia.id -> Daftar -> Masuk ke Profile -> Ambil Apikey
    jasaotp: {
        apiKey: '',
        markup: 2000,
        timeout: 300
    },

    // CATATAN: kalau mau command "autoai" nya jalan, ini gak wajib diisi kok~
    // ambil apikey di: https://aistudio.google.com/apikey
    geminiApiKey: [
    '',
    '',  // ← daftar di aistudio.google.com
    '',
],

    // ✨ APIkey rahasia いつき～なかの✨ ✨
    APIkey: {
        vamx: 'vamx_live_b49bed07a07ef736e2e3129ee294c392',   // ⬅️ isi key VamxAPI kamu di sini (contoh: 'vmx_xxxxxxxx')
        lolhuman: 'APIKey-Milik-Bot-OurinMD(AlwaysLennz ,HyuuSATANN,Keisya,Danzz)',
        neoxr: 'Milik-Bot-OurinMD',
        google: 'AIzaSyAS-KiW0SrwiYKwexeBcGPijBVHFg2R_vo',
        groq: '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',
        betabotz: 'Btz-67YfP',
        fishaudio: '',   // API key dari fish.audio/app/api-keys/, wajib diisi buat fitur .itsukinakanoai
        youtube: "AIzaSyCmOu5YWTkkiKsD5YT0zhTeBfkjcOzOhb4"

    }
}


// ╭┈┈⬡ HELPER FUNCTIONS ✨
// Jangan diubah-ubah ya, nanti いつき～なかの✨ ngambek loh~
// ╰┈┈⬡

function isOwner(number) {
    if (!number) return false
    const cleanNumber = number.split(':')[0].replace(/[^0-9]/g, '')
    if (!cleanNumber) return false

    if (config.bot?.number && cleanNumber === config.bot.number) return true

    try {
        const { getDatabase } = require('./src/lib/database')
        const db = getDatabase()

        if (config.owner && config.owner.number && config.owner.number.includes(cleanNumber)) {
            return true
        }

        if (db && db.data && Array.isArray(db.data.owner)) {
            if (db.data.owner.includes(cleanNumber)) return true
        }
        if (db) {
            const definedOwner = db.setting('ownerNumbers')
            if (Array.isArray(definedOwner) && definedOwner.includes(cleanNumber)) return true
        }

        return false
    } catch {
        return false
    }
}

function isPremium(number) {
    if (!number) return false
    if (isOwner(number)) return true
    
    const cleanNumber = number.replace(/[^0-9]/g, '')
    const premiumList = config.premiumUsers || []
    
    const inConfig = premiumList.some(premium => {
        if (!premium) return false
        const cleanPremium = premium.replace(/[^0-9]/g, '')
        return cleanNumber === cleanPremium || cleanNumber.endsWith(cleanPremium) || cleanPremium.endsWith(cleanNumber)
    })
    
    if (inConfig) return true
    
    try {
        const ownerPremiumDb = require('./src/lib/ownerPremiumDb')
        if (ownerPremiumDb.isPremium(cleanNumber)) return true
    } catch {}
    
    try {
        const { getDatabase } = require('./src/lib/database')
        const db = getDatabase()
        if (db && db.data && Array.isArray(db.data.premium)) {
             const now = Date.now()
             const found = db.data.premium.find(p => {
                if (typeof p === 'string') return p === cleanNumber
                if (p.id) return p.id === cleanNumber
                return false
            })
            
            if (found) {
                if (typeof found === 'string') return true
                if (found.expired && found.expired < now) return false
                return true
            }
        }
        if (db) {
            const savedPremium = db.setting('premiumUsers') || []
            const inDb = savedPremium.some(premium => {
                if (!premium) return false
                const cleanPremium = premium.replace(/[^0-9]/g, '')
                return cleanNumber === cleanPremium || cleanNumber.endsWith(cleanPremium) || cleanPremium.endsWith(cleanNumber)
            })
            if (inDb) return true
        }
    } catch {}
    
    return false
}

function isPartner(number) {
    if (!number) return false
    if (isOwner(number)) return true

    const cleanNumber = number.replace(/[^0-9]/g, '')
    const partnerList = config.partnerUsers || []

    const inConfig = partnerList.some(partner => {
        if (!partner) return false
        const cleanPartner = partner.replace(/[^0-9]/g, '')
        return cleanNumber === cleanPartner || cleanNumber.endsWith(cleanPartner) || cleanPartner.endsWith(cleanNumber)
    })

    if (inConfig) return true

    try {
        const ownerPremiumDb = require('./src/lib/ownerPremiumDb')
        if (ownerPremiumDb.isPartner(cleanNumber)) return true
    } catch {}

    return false
}

function isBanned(number) {
    if (!number) return false
    if (isOwner(number)) return false
    
    const cleanNumber = number.replace(/[^0-9]/g, '')
    return config.bannedUsers.some(banned => {
        const cleanBanned = banned.replace(/[^0-9]/g, '')
        return cleanNumber === cleanBanned || cleanNumber.endsWith(cleanBanned) || cleanBanned.endsWith(cleanNumber)
    })
}

function setBotNumber(number) {
    if (number) config.bot.number = number.replace(/[^0-9]/g, '')
}

function isSelf(number) {
    if (!number || !config.bot.number) return false
    const cleanNumber = number.replace(/[^0-9]/g, '')
    const botNumber = config.bot.number.replace(/[^0-9]/g, '')
    return cleanNumber.includes(botNumber) || botNumber.includes(cleanNumber)
}

function getConfig() { return config }

module.exports = {
    ...config,
    config,
    getConfig,
    isOwner,
    isPartner,
    isPremium,
    isBanned,
    setBotNumber,
    isSelf
}