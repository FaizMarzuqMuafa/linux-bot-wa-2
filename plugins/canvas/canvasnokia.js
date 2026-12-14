const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasnokia",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Nokia (/api/v1/canvas/nokia).",
    usage: ".canvasnokia <text>",
    example: ".canvasnokia contoh",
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
    path: "/api/v1/canvas/nokia",
    defaultKey: "text",
    title: "Canvas - Nokia",
    usage: ".canvasnokia <text>",
    example: ".canvasnokia contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
