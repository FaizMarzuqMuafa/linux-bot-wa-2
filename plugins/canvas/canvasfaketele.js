const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfaketele",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Faketele (/api/v1/canvas/faketele).",
    usage: ".canvasfaketele <name> [nama=... phone=... ponsel=...]",
    example: ".canvasfaketele contoh",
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
    path: "/api/v1/canvas/faketele",
    defaultKey: "name",
    title: "Canvas - Faketele",
    usage: ".canvasfaketele <name> [nama=... phone=... ponsel=...]",
    example: ".canvasfaketele contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
