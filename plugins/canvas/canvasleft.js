const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasleft",
    alias: [],
    category: "canvas",
    description: "Membuat banner WhatsApp Group Left / Goodbye landscape (1280x720 px, 16:9) khusus saat ada member yang keluar ",
    usage: ".canvasleft <nama> [namagrup=... member=... background=...]",
    example: ".canvasleft contoh",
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
    path: "/api/v1/canvas/left",
    defaultKey: "nama",
    title: "WhatsApp Group Left / Goodbye Banner Generator",
    usage: ".canvasleft <nama> [namagrup=... member=... background=...]",
    example: ".canvasleft contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
