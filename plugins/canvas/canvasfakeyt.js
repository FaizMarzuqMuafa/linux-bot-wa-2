const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakeyt",
    alias: [],
    category: "canvas",
    description: "Membuat screenshot mock/fake channel YouTube mobile Android 100% realistis dan pixel-perfect berdasarkan templ",
    usage: ".canvasfakeyt <name> [verified=... username=... avatar=...]",
    example: ".canvasfakeyt contoh",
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
    path: "/api/v1/canvas/fakeyt",
    defaultKey: "name",
    title: "YouTube Channel / Profile Canvas",
    usage: ".canvasfakeyt <name> [verified=... username=... avatar=...]",
    example: ".canvasfakeyt contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
