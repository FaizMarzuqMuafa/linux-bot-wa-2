const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasquotedenji",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Quote Denji (/api/v1/canvas/quote-denji).",
    usage: ".canvasquotedenji <text>",
    example: ".canvasquotedenji contoh",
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
    path: "/api/v1/canvas/quote-denji",
    defaultKey: "text",
    title: "Canvas - Quote Denji",
    usage: ".canvasquotedenji <text>",
    example: ".canvasquotedenji contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
