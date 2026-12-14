const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasquoterimuru",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Quote Rimuru (/api/v1/canvas/quote-rimuru).",
    usage: ".canvasquoterimuru <text>",
    example: ".canvasquoterimuru contoh",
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
    path: "/api/v1/canvas/quote-rimuru",
    defaultKey: "text",
    title: "Canvas - Quote Rimuru",
    usage: ".canvasquoterimuru <text>",
    example: ".canvasquoterimuru contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
