const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasmusik3dposter",
    alias: [],
    category: "canvas",
    description: "Membuat poster lagu 3D gaya Auralys dalam resolusi 1080x1920 (9:16 portrait) dengan 4 kartu pemutar musik 3D d",
    usage: ".canvasmusik3dposter <bg> [song=... song1=... song2=...]",
    example: ".canvasmusik3dposter contoh",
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
    path: "/api/v1/canvas/musik3dposter",
    defaultKey: "bg",
    title: "Musik 3D Poster (Auralys Style)",
    usage: ".canvasmusik3dposter <bg> [song=... song1=... song2=...]",
    example: ".canvasmusik3dposter contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
