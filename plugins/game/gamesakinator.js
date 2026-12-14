const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamesakinator",
    alias: [],
    category: "game",
    description: "Endpoint Games - Akinator (/api/v1/games/akinator).",
    usage: ".gamesakinator <action> [session=... step=... progression=...]",
    example: ".gamesakinator contoh",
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
    path: "/api/v1/games/akinator",
    defaultKey: "action",
    title: "Games - Akinator",
    usage: ".gamesakinator <action> [session=... step=... progression=...]",
    example: ".gamesakinator contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
