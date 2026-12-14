const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolscekkualitasudara",
    alias: [],
    category: "tools",
    description: "Mengecek indeks kualitas udara realtime (US AQI & European AQI), status tingkat polusi udara (Baik, Sedang, Ti",
    usage: ".toolscekkualitasudara <lokasi>",
    example: ".toolscekkualitasudara contoh",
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
    path: "/api/v1/tools/cekkualitasudara",
    defaultKey: "lokasi",
    title: "Cek Kualitas Udara (AQI & Polusi)",
    usage: ".toolscekkualitasudara <lokasi>",
    example: ".toolscekkualitasudara contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
