const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakestatus",
    alias: [],
    category: "canvas",
    description: "Generator gambar meme Fake Chat Status WhatsApp lengkap dengan wallpaper foto, thumbnail status, dan bubble pe",
    usage: ".canvasfakestatus <name> [url=...]",
    example: ".canvasfakestatus contoh",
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
    path: "/api/v1/canvas/fakestatus",
    defaultKey: "name",
    title: "Fake Chat Status",
    usage: ".canvasfakestatus <name> [url=...]",
    example: ".canvasfakestatus contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
