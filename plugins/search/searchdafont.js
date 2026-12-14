const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchdafont",
    alias: [],
    category: "search",
    description: "Cari ribuan koleksi font di Dafont lengkap dengan lisensi, author, link preview gambar, serta direct download ",
    usage: ".searchdafont <q>",
    example: ".searchdafont contoh",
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
    path: "/api/v1/search/dafont",
    defaultKey: "q",
    title: "Dafont Font Search & Downloader",
    usage: ".searchdafont <q>",
    example: ".searchdafont contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
