const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvaswhatsappstatus",
    alias: [],
    category: "canvas",
    description: "Generator kanvas Status WhatsApp realistis dengan jam status, indikator baterai, nama kontak, dan foto latar.",
    usage: ".canvaswhatsappstatus <name>",
    example: ".canvaswhatsappstatus contoh",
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
    path: "/api/v1/canvas/whatsapp-status",
    defaultKey: "name",
    title: "WhatsApp Status Mockup",
    usage: ".canvaswhatsappstatus <name>",
    example: ".canvaswhatsappstatus contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
