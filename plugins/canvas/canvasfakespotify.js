const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakespotify",
    alias: [],
    category: "canvas",
    description: "Buat screenshot kanvas pemutar musik Spotify realistis dengan judul lagu, artis, cover album, dan timestamp pl",
    usage: ".canvasfakespotify <title> [artist=...]",
    example: ".canvasfakespotify contoh",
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
    path: "/api/v1/canvas/fakespotify",
    defaultKey: "title",
    title: "Fake Spotify Player Canvas",
    usage: ".canvasfakespotify <title> [artist=...]",
    example: ".canvasfakespotify contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
