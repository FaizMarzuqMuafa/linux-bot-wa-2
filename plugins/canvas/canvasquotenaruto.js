const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasquotenaruto",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Quote Naruto (/api/v1/canvas/quote-naruto).",
    usage: ".canvasquotenaruto <text>",
    example: ".canvasquotenaruto contoh",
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
    path: "/api/v1/canvas/quote-naruto",
    defaultKey: "text",
    title: "Canvas - Quote Naruto",
    usage: ".canvasquotenaruto <text>",
    example: ".canvasquotenaruto contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
