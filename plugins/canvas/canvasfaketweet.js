const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfaketweet",
    alias: [],
    category: "canvas",
    description: "Membuat gambar fake tweet/post Twitter (X) realistis resolusi HD dengan dukungan verifikasi (Blue / Gold), cus",
    usage: ".canvasfaketweet <username> [name=... content=... avatar=...]",
    example: ".canvasfaketweet contoh",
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
    path: "/api/v1/canvas/faketweet",
    defaultKey: "username",
    title: "Fake Tweet Generator (Twitter / X)",
    usage: ".canvasfaketweet <username> [name=... content=... avatar=...]",
    example: ".canvasfaketweet contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
