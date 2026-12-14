const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "adzanjadwal",
    alias: [],
    category: "religi",
    description: "Menampilkan jadwal waktu sholat 5 waktu serta Imsak, Terbit, dan Dhuha untuk seluruh wilayah kota/kabupaten di",
    usage: ".adzanjadwal <kota>",
    example: ".adzanjadwal contoh",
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
    path: "/api/v1/adzan/jadwal",
    defaultKey: "kota",
    title: "Jadwal Sholat & Waktu Adzan Kota",
    usage: ".adzanjadwal <kota>",
    example: ".adzanjadwal contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
