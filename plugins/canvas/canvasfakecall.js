const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakecall",
    alias: [],
    category: "canvas",
    description: "Membuat gambar mock/fake WhatsApp Voice Call screen realistis berbasis screenshot ground asli (1080x2344) tanp",
    usage: ".canvasfakecall <name> [verified=... callDuration=... time=...]",
    example: ".canvasfakecall contoh",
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
    path: "/api/v1/canvas/fakecall",
    defaultKey: "name",
    title: "Fake Call WhatsApp Generator",
    usage: ".canvasfakecall <name> [verified=... callDuration=... time=...]",
    example: ".canvasfakecall contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
