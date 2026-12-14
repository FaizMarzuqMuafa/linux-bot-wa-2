const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiflux",
    alias: [],
    category: "ai",
    description: "Generator gambar AI tercanggih dengan arsitektur Flux.1 Schnell. Menghasilkan visual estetik fotorealistik dal [VIP Silver]",
    usage: ".aiflux <prompt>",
    example: ".aiflux contoh",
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
    path: "/api/v1/ai/flux",
    defaultKey: "prompt",
    title: "Flux.1 Schnell AI Image Generator",
    usage: ".aiflux <prompt>",
    example: ".aiflux contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
