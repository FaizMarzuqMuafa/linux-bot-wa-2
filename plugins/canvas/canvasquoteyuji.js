const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasquoteyuji",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Quote Yuji (/api/v1/canvas/quote-yuji).",
    usage: ".canvasquoteyuji <text>",
    example: ".canvasquoteyuji contoh",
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
    path: "/api/v1/canvas/quote-yuji",
    defaultKey: "text",
    title: "Canvas - Quote Yuji",
    usage: ".canvasquoteyuji <text>",
    example: ".canvasquoteyuji contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
