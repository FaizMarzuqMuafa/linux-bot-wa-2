const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasquotel",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Quote L (/api/v1/canvas/quote-l).",
    usage: ".canvasquotel <text>",
    example: ".canvasquotel contoh",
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
    path: "/api/v1/canvas/quote-l",
    defaultKey: "text",
    title: "Canvas - Quote L",
    usage: ".canvasquotel <text>",
    example: ".canvasquotel contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
