const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasquotegojo",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Quote Gojo (/api/v1/canvas/quote-gojo).",
    usage: ".canvasquotegojo <text>",
    example: ".canvasquotegojo contoh",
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
    path: "/api/v1/canvas/quote-gojo",
    defaultKey: "text",
    title: "Canvas - Quote Gojo",
    usage: ".canvasquotegojo <text>",
    example: ".canvasquotegojo contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
