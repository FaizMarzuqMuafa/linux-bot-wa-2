const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasbratgojo",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Brat Gojo (/api/v1/canvas/brat-gojo).",
    usage: ".canvasbratgojo <text>",
    example: ".canvasbratgojo contoh",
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
    path: "/api/v1/canvas/brat-gojo",
    defaultKey: "text",
    title: "Canvas - Brat Gojo",
    usage: ".canvasbratgojo <text>",
    example: ".canvasbratgojo contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
