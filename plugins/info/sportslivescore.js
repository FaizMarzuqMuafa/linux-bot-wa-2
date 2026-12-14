const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "sportslivescore",
    alias: [],
    category: "info",
    description: "Endpoint Sports - Livescore (/api/v1/sports/livescore).",
    usage: ".sportslivescore <matchId> [id=... slug=... url=...]",
    example: ".sportslivescore contoh",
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
    path: "/api/v1/sports/livescore",
    defaultKey: "matchId",
    title: "Sports - Livescore",
    usage: ".sportslivescore <matchId> [id=... slug=... url=...]",
    example: ".sportslivescore contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
