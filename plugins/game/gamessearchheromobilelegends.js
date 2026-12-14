const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamessearchheromobilelegends",
    alias: [],
    category: "game",
    description: "Endpoint Games - Search Hero Mobilelegends (/api/v1/games/search-hero-mobilelegends).",
    usage: ".gamessearchheromobilelegends <q> [nama=... search=...]",
    example: ".gamessearchheromobilelegends contoh",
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
    path: "/api/v1/games/search-hero-mobilelegends",
    defaultKey: "q",
    title: "Games - Search Hero Mobilelegends",
    usage: ".gamessearchheromobilelegends <q> [nama=... search=...]",
    example: ".gamessearchheromobilelegends contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
