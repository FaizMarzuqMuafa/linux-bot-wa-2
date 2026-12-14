const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "beritakompas",
    alias: [],
    category: "info",
    description: "Mengambil berita terkini dari Kompas.com serta pencarian berita berdasarkan kata kunci. Seluruh thumbnail gamb",
    usage: ".beritakompas <kategori> [q=... page=... limit=...]",
    example: ".beritakompas contoh",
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
    path: "/api/v1/berita/kompas",
    defaultKey: "kategori",
    title: "Kompas.com News Scraper",
    usage: ".beritakompas <kategori> [q=... page=... limit=...]",
    example: ".beritakompas contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
