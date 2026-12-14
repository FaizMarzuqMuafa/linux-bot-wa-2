const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "beritainews",
    alias: [],
    category: "info",
    description: "Mengambil berita terkini dari portal iNews (inews.id) meliputi kanal news/nasional, finance, sport, lifestyle,",
    usage: ".beritainews <kategori> [q=... limit=...]",
    example: ".beritainews contoh",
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
    path: "/api/v1/berita/inews",
    defaultKey: "kategori",
    title: "iNews.id News Scraper",
    usage: ".beritainews <kategori> [q=... limit=...]",
    example: ".beritainews contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
