const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvassayangfokus",
    alias: [],
    category: "canvas",
    description: "Generator meme 'Sayang aku fokus [teks] dulu ya' dengan dukungan 30 pilihan warna preset/hex dan foto kustom d",
    usage: ".canvassayangfokus <text> [url=...]",
    example: ".canvassayangfokus contoh",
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
    path: "/api/v1/canvas/sayangfokus",
    defaultKey: "text",
    title: "Meme Sayang Aku Fokus Dulu",
    usage: ".canvassayangfokus <text> [url=...]",
    example: ".canvassayangfokus contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
