const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasquotelight",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Quote Light (/api/v1/canvas/quote-light).",
    usage: ".canvasquotelight <text>",
    example: ".canvasquotelight contoh",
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
    path: "/api/v1/canvas/quote-light",
    defaultKey: "text",
    title: "Canvas - Quote Light",
    usage: ".canvasquotelight <text>",
    example: ".canvasquotelight contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
