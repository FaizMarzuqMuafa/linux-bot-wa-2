const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikkomikusearch",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Komiku - Search (/api/v1/komik/komiku/search).",
    usage: ".komikkomikusearch <search> [q=... query=...]",
    example: ".komikkomikusearch contoh",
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
    path: "/api/v1/komik/komiku/search",
    defaultKey: "search",
    title: "Komik - Komiku - Search",
    usage: ".komikkomikusearch <search> [q=... query=...]",
    example: ".komikkomikusearch contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
