const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamesceksial",
    alias: [],
    category: "game",
    description: "Endpoint Games - Cek Sial (/api/v1/games/cek-sial).",
    usage: ".gamesceksial <nama> [name=... q=...]",
    example: ".gamesceksial contoh",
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
    path: "/api/v1/games/cek-sial",
    defaultKey: "nama",
    title: "Games - Cek Sial",
    usage: ".gamesceksial <nama> [name=... q=...]",
    example: ".gamesceksial contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
