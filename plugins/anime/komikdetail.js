const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikdetail",
    alias: [],
    category: "anime",
    description: "Mengambil data detail lengkap komik (judul, sinopsis, genre, tipe, reading mode, rating) beserta daftar seluru",
    usage: ".komikdetail <slug>",
    example: ".komikdetail contoh",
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
    path: "/api/v1/komik/detail",
    defaultKey: "slug",
    title: "Detail Komik & Daftar Chapter",
    usage: ".komikdetail <slug>",
    example: ".komikdetail contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
