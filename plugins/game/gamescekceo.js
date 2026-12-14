const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamescekceo",
    alias: [],
    category: "game",
    description: "Endpoint Games - Cek Ceo (/api/v1/games/cek-ceo).",
    usage: ".gamescekceo <nama> [name=... q=...]",
    example: ".gamescekceo contoh",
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
    path: "/api/v1/games/cek-ceo",
    defaultKey: "nama",
    title: "Games - Cek Ceo",
    usage: ".gamescekceo <nama> [name=... q=...]",
    example: ".gamescekceo contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
