const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasdonation",
    alias: [],
    category: "canvas",
    description: "Generate struk bukti donasi dan ucapan terima kasih dengan nominal, nama donatur, serta ID invoice unik.",
    usage: ".canvasdonation <name> [amount=...]",
    example: ".canvasdonation contoh",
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
    path: "/api/v1/canvas/donation",
    defaultKey: "name",
    title: "Donation Receipt Canvas",
    usage: ".canvasdonation <name> [amount=...]",
    example: ".canvasdonation contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
