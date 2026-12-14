const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasbratvidv2",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Bratvidv2 (/api/v1/canvas/bratvidv2).",
    usage: ".canvasbratvidv2 <text>",
    example: ".canvasbratvidv2 contoh",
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
    path: "/api/v1/canvas/bratvidv2",
    defaultKey: "text",
    title: "Canvas - Bratvidv2",
    usage: ".canvasbratvidv2 <text>",
    example: ".canvasbratvidv2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
