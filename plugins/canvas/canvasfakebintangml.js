const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakebintangml",
    alias: [],
    category: "canvas",
    description: "Generator gambar Fake Bintang Mobile Legends (Mythical Immortal HD 1376x768) dengan font dan posisi 1:1.",
    usage: ".canvasfakebintangml <bintang> [plus=... need=... raw=...]",
    example: ".canvasfakebintangml contoh",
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
    path: "/api/v1/canvas/fakebintangml",
    defaultKey: "bintang",
    title: "Fake Bintang ML (Mythical Immortal HD)",
    usage: ".canvasfakebintangml <bintang> [plus=... need=... raw=...]",
    example: ".canvasfakebintangml contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
