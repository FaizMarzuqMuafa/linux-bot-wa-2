const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakestory",
    alias: [],
    category: "canvas",
    description: "Generator mockup Instagram Story 100% otentik dan pixel-perfect berbasis template screenshot reference. Menduk",
    usage: ".canvasfakestory <mode> [username=... storyAge=... verified=...]",
    example: ".canvasfakestory contoh",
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
    path: "/api/v1/canvas/fakestory",
    defaultKey: "mode",
    title: "Instagram Story Mockup Generator",
    usage: ".canvasfakestory <mode> [username=... storyAge=... verified=...]",
    example: ".canvasfakestory contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
