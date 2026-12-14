const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsceksuhu",
    alias: [],
    category: "tools",
    description: "Mengecek temperatur suhu realtime (°C dan °F), terasa seperti (apparent temperature), kondisi cuaca, kelembapa",
    usage: ".toolsceksuhu <lokasi>",
    example: ".toolsceksuhu contoh",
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
    path: "/api/v1/tools/ceksuhu",
    defaultKey: "lokasi",
    title: "Cek Suhu & Cuaca Realtime",
    usage: ".toolsceksuhu <lokasi>",
    example: ".toolsceksuhu contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
