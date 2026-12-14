const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gametebakkota",
    alias: [],
    category: "game",
    description: "Endpoint Game - Tebakkota (/api/v1/game/tebakkota).",
    usage: ".gametebakkota",
    example: ".gametebakkota",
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
    path: "/api/v1/game/tebakkota",
    defaultKey: null,
    title: "Game - Tebakkota",
    usage: ".gametebakkota",
    example: ".gametebakkota"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
