const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasbratv2",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Bratv2 (/api/v1/canvas/bratv2).",
    usage: ".canvasbratv2 <text>",
    example: ".canvasbratv2 contoh",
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
    path: "/api/v1/canvas/bratv2",
    defaultKey: "text",
    title: "Canvas - Bratv2",
    usage: ".canvasbratv2 <text>",
    example: ".canvasbratv2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
