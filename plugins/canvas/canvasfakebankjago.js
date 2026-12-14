const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakebankjago",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Fakebankjago (/api/v1/canvas/fakebankjago).",
    usage: ".canvasfakebankjago <nama> [name=... saldo=... nominal=...]",
    example: ".canvasfakebankjago contoh",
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
    path: "/api/v1/canvas/fakebankjago",
    defaultKey: "nama",
    title: "Canvas - Fakebankjago",
    usage: ".canvasfakebankjago <nama> [name=... saldo=... nominal=...]",
    example: ".canvasfakebankjago contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
