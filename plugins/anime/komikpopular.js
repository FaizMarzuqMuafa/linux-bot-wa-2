const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikpopular",
    alias: [],
    category: "anime",
    description: "Mendapatkan daftar komik manga, manhwa, dan manhua terpopuler dengan peringkat pembaca teratas (ranking) di Ko",
    usage: ".komikpopular",
    example: ".komikpopular",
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
    path: "/api/v1/komik/popular",
    defaultKey: null,
    title: "Komik Terpopuler & Peringkat (Ranking)",
    usage: ".komikpopular",
    example: ".komikpopular"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
