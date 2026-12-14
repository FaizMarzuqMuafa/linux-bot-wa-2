const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvaswelcome",
    alias: [],
    category: "canvas",
    description: "Membuat banner WhatsApp Group Welcome landscape (1280x720 px, 16:9) yang kreatif, hangat, dan estetik untuk bo",
    usage: ".canvaswelcome <nama> [namagrup=... member=... background=...]",
    example: ".canvaswelcome contoh",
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
    path: "/api/v1/canvas/welcome",
    defaultKey: "nama",
    title: "WhatsApp Group Welcome Banner Generator",
    usage: ".canvaswelcome <nama> [namagrup=... member=... background=...]",
    example: ".canvaswelcome contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
