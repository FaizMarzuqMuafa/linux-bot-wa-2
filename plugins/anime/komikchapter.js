const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikchapter",
    alias: [],
    category: "anime",
    description: "Mengambil daftar seluruh link gambar halaman chapter komik yang siap dibaca serta navigasi ke chapter sebelumn",
    usage: ".komikchapter <chapter>",
    example: ".komikchapter contoh",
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
    path: "/api/v1/komik/chapter",
    defaultKey: "chapter",
    title: "Baca Gambar Chapter Komik (Reader)",
    usage: ".komikchapter <chapter>",
    example: ".komikchapter contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
