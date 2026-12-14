const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasquotehiguruma",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Quote Higuruma (/api/v1/canvas/quote-higuruma).",
    usage: ".canvasquotehiguruma <text>",
    example: ".canvasquotehiguruma contoh",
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
    path: "/api/v1/canvas/quote-higuruma",
    defaultKey: "text",
    title: "Canvas - Quote Higuruma",
    usage: ".canvasquotehiguruma <text>",
    example: ".canvasquotehiguruma contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
