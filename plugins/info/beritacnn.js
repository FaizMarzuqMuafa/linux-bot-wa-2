const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "beritacnn",
    alias: [],
    category: "info",
    description: "Mengambil berita terkini dari CNN Indonesia (cnnindonesia.com) melalui saluran RSS resmi (nasional, internasio",
    usage: ".beritacnn <kategori> [q=... limit=...]",
    example: ".beritacnn contoh",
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
    path: "/api/v1/berita/cnn",
    defaultKey: "kategori",
    title: "CNN Indonesia News Scraper",
    usage: ".beritacnn <kategori> [q=... limit=...]",
    example: ".beritacnn contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
