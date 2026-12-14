const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvaschios",
    alias: [],
    category: "canvas",
    description: "Buat mockup kanvas header Saluran WhatsApp (Channel) bertema iOS realistis dengan jumlah pengikut dan avatar.",
    usage: ".canvaschios <name>",
    example: ".canvaschios contoh",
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
    path: "/api/v1/canvas/ch-ios",
    defaultKey: "name",
    title: "WhatsApp Channel iOS Mockup",
    usage: ".canvaschios <name>",
    example: ".canvaschios contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
