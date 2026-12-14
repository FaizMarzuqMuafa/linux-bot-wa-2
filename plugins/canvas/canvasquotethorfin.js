const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasquotethorfin",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Quote Thorfin (/api/v1/canvas/quote-thorfin).",
    usage: ".canvasquotethorfin <text>",
    example: ".canvasquotethorfin contoh",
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
    path: "/api/v1/canvas/quote-thorfin",
    defaultKey: "text",
    title: "Canvas - Quote Thorfin",
    usage: ".canvasquotethorfin <text>",
    example: ".canvasquotethorfin contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
