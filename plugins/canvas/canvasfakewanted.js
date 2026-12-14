const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakewanted",
    alias: [],
    category: "canvas",
    description: "Membuat poster Western vintage Wanted Poster pixel-accurate beresolusi tinggi (784x1020 atau lebih). Menggunak",
    usage: ".canvasfakewanted <image> [name=... reward=...]",
    example: ".canvasfakewanted contoh",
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
    path: "/api/v1/canvas/fakewanted",
    defaultKey: "image",
    title: "Wanted Poster Generator",
    usage: ".canvasfakewanted <image> [name=... reward=...]",
    example: ".canvasfakewanted contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
