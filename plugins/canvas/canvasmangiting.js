const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasmangiting",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Mangiting (Saweria Alert Generator) (/api/v1/canvas/mangiting).",
    usage: ".canvasmangiting <text>",
    example: ".canvasmangiting contoh",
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
    path: "/api/v1/canvas/mangiting",
    defaultKey: "text",
    title: "Canvas - Mangiting",
    usage: ".canvasmangiting <text>",
    example: ".canvasmangiting contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
