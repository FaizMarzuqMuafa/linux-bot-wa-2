const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "quranayah",
    alias: [],
    category: "religi",
    description: "Mencari dan membaca ayat Al-Qur'an berdasarkan nomor surah & ayat (misal: Surah 2 Ayat 255 Ayat Kursi), pencar",
    usage: ".quranayah <surah> [ayah=... q=... random=...]",
    example: ".quranayah contoh",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "GET",
    path: "/api/v1/quran/ayah",
    defaultKey: "surah",
    title: "Cari Ayat & Tafsir Al-Qur'an",
    usage: ".quranayah <surah> [ayah=... q=... random=...]",
    example: ".quranayah contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
