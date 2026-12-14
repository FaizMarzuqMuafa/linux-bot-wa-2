const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfflobby",
    alias: [],
    category: "canvas",
    description: "Menghasilkan screenshot lobby Free Fire dengan nama/nickname kustom font resmi GFF Latin Regular. Foto lobby o",
    usage: ".canvasfflobby <text> [gender=... mode=...]",
    example: ".canvasfflobby contoh",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "POST",
    path: "/api/v1/canvas/fflobby",
    defaultKey: "text",
    title: "Free Fire Lobby Banner Nickname Canvas",
    usage: ".canvasfflobby <text> [gender=... mode=...]",
    example: ".canvasfflobby contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
