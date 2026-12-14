const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitooutfit",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi ganti outfit trendi menggunakan neural image engine secara otomatis.",
    usage: ".aitooutfit <url>",
    example: ".aitooutfit https://example.com",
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
    path: "/api/v1/ai/tooutfit",
    defaultKey: "url",
    title: "AI Ganti Outfit Trendi (tooutfit)",
    usage: ".aitooutfit <url>",
    example: ".aitooutfit https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
