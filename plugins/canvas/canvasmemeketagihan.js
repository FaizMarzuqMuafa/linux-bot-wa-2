const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasmemeketagihan",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Memeketagihan (/api/v1/canvas/memeketagihan).",
    usage: ".canvasmemeketagihan <title> [judul=... description=... desc=...]",
    example: ".canvasmemeketagihan contoh",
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
    path: "/api/v1/canvas/memeketagihan",
    defaultKey: "title",
    title: "Canvas - Memeketagihan",
    usage: ".canvasmemeketagihan <title> [judul=... description=... desc=...]",
    example: ".canvasmemeketagihan contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
