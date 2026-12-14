const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamestebakheromobilelegends",
    alias: [],
    category: "game",
    description: "Endpoint Games - Tebak Hero Mobilelegends (/api/v1/games/tebak-hero-mobilelegends).",
    usage: ".gamestebakheromobilelegends",
    example: ".gamestebakheromobilelegends",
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
    path: "/api/v1/games/tebak-hero-mobilelegends",
    defaultKey: null,
    title: "Games - Tebak Hero Mobilelegends",
    usage: ".gamestebakheromobilelegends",
    example: ".gamestebakheromobilelegends"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
