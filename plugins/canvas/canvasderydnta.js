const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasderydnta",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Derydnta (/api/v1/canvas/derydnta).",
    usage: ".canvasderydnta <text> [caption=... quote=... q=...]",
    example: ".canvasderydnta contoh",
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
    path: "/api/v1/canvas/derydnta",
    defaultKey: "text",
    title: "Canvas - Derydnta",
    usage: ".canvasderydnta <text> [caption=... quote=... q=...]",
    example: ".canvasderydnta contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
