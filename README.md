# 🌸 Itsuki Bot — v5.0.0

> *"Aku adalah Assistent yang paling bersinar!"* ✨

WhatsApp Multi-Device Bot berbasis **nakano** (custom Baileys fork) dengan arsitektur plugin modular, karakter Assistent Itsuki, dan sistem RPG terintegrasi.

---

## ✨ Fitur Utama

- 🤖 **AI & Chat** — Integrasi AI untuk percakapan natural
- 🎮 **RPG System** — Guild, karakter, battle, clan, dan ekonomi virtual
- 🎨 **Canvas & Maker** — Generate gambar, stiker, dan konten visual
- 📥 **Downloader** — YouTube, media sosial, dan berbagai platform
- 🔍 **Search & Info** — Pencarian web, anime, info cuaca, dan lainnya
- 🎵 **TTS** — Text-to-speech multi bahasa
- 👥 **Group Management** — Tools admin grup lengkap
- 🏪 **Store System** — Sistem toko, premium, dan transaksi
- 🕌 **Islami** — Jadwal sholat, Al-Qur'an, dan doa harian
- 🎯 **Fun & Games** — Quiz, werewolf, ular tangga, dan mini games
- 🌐 **VPS Panel** — Integrasi manajemen server
- 📊 **Stalker Tools** — Cek informasi publik
- 🔄 **Auto Features** — YT notify, backup otomatis, dan lainnya

---

## 📂 Struktur Plugin

```
plugins/
├── ai/           # AI & chatbot
├── anime/        # Info & download anime
├── asupan/       # Konten feed
├── canvas/       # Generate gambar
├── cek/          # Tools cek berbagai info
├── clan/         # Sistem clan
├── convert/      # Konversi file & format
├── download/     # Downloader media
├── downloader/   # Downloader tambahan
├── ephoto/       # Edit foto online
├── fun/          # Hiburan & games
├── game/         # Mini games
├── group/        # Manajemen grup
├── info/         # Informasi umum
├── islamic/      # Konten islami
├── jpm/          # JPM tools
├── main/         # Core commands
├── maker/        # Pembuat konten
├── media/        # Media tools
├── nsfw/         # Konten dewasa (locked)
├── owner/        # Owner-only commands
├── panel/        # VPS panel
├── premium/      # Fitur premium
├── primbon/      # Primbon & ramalan
├── pushkontak/   # Push kontak
├── quotes/       # Quotes & kata-kata
├── random/       # Random generator
├── religi/       # Konten religi
├── rpg/          # Sistem RPG
├── search/       # Pencarian
├── stalker/      # Info publik
├── sticker/      # Stiker tools
├── store/        # Sistem toko
├── tools/        # Tools umum
├── tts/          # Text-to-speech
├── user/         # User management
├── utility/      # Utilitas
└── vps/          # VPS management
```

---

## 🚀 Instalasi

### Prasyarat
- Node.js v18+
- npm / yarn

### Langkah

```bash
# 1. Clone atau ekstrak source code
git clone <repo-url>
cd nakano-md

# 2. Install dependencies
npm install

# 3. Konfigurasi
cp config.js.example config.js
# Edit config.js sesuai kebutuhan

# 4. Jalankan bot
node index.js
```

---

## ⚙️ Konfigurasi

Edit `config.js` dan sesuaikan:

```js
module.exports = {
    ownerNumber: ['6281234567890'],  // Nomor owner
    botName: 'Itsuki',
    prefix: '.',
    // ... dan lainnya
}
```

---

## 📋 Requirements

```
Node.js    >= 22.0.0
```

Dependencies utama tersedia di `package.json`.

---

## 🛠️ Teknologi

| Komponen | Teknologi |
|---|---|
| WhatsApp Client | nakano (custom Baileys fork) |
| Runtime | Node.js |
| Database | JSON file-based |
| Image Processing | Canvas, Sharp |
| AI | Google Gemini |

---

## 📝 Changelog

### v5.0.0
- Arsitektur plugin yang lebih modular
- Sistem RPG & clan yang diperbaiki
- Peningkatan performa handler
- Auto YT notify
- Berbagai bug fix dan optimisasi

---

## ⚠️ Disclaimer

- Bot ini dibuat untuk keperluan edukasi dan personal
- Gunakan sesuai [Terms of Service WhatsApp](https://www.whatsapp.com/legal/terms-of-service)
- Developer tidak bertanggung jawab atas penyalahgunaan

---

## 📄 Lisensi

[MIT License](LICENSE) © 2024-2025 𝐈𝐭𝐬𝐮𝐤𝐢 𝐍𝐚𝐤𝐚𝐧𝐨 - 𝐌𝐃™

---

<div align="center">
  <i>Made with 💖 by 𝐈𝐭𝐬𝐮𝐤𝐢 𝐍𝐚𝐤𝐚𝐧𝐨 - 𝐌𝐃™</i>
</div>
