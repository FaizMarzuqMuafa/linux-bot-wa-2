const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasigpreview",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Igpreview (/api/v1/canvas/igpreview).",
    usage: ".canvasigpreview <image> [url=... avatar=... name=...]",
    example: ".canvasigpreview contoh",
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
    path: "/api/v1/canvas/igpreview",
    defaultKey: "image",
    title: "Canvas - Igpreview",
    usage: ".canvasigpreview <image> [url=... avatar=... name=...]",
    example: ".canvasigpreview contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
