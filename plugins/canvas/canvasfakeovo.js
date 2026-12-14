const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakeovo",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Fakeovo (/api/v1/canvas/fakeovo).",
    usage: ".canvasfakeovo <nominal> [amount=... saldo=... text=...]",
    example: ".canvasfakeovo contoh",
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
    path: "/api/v1/canvas/fakeovo",
    defaultKey: "nominal",
    title: "Canvas - Fakeovo",
    usage: ".canvasfakeovo <nominal> [amount=... saldo=... text=...]",
    example: ".canvasfakeovo contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
