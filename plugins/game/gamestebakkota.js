const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamestebakkota",
    alias: [],
    category: "game",
    description: "Endpoint Games - Tebakkota (/api/v1/games/tebakkota).",
    usage: ".gamestebakkota",
    example: ".gamestebakkota",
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
    path: "/api/v1/games/tebakkota",
    defaultKey: null,
    title: "Games - Tebakkota",
    usage: ".gamestebakkota",
    example: ".gamestebakkota"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
