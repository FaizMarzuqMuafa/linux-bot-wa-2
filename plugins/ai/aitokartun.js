const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitokartun",
    alias: [],
    category: "ai",
    description: "Mengubah foto menjadi ilustrasi kartun 2D warna cerah dengan garis tegas bersih.",
    usage: ".aitokartun <url>",
    example: ".aitokartun https://example.com",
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
    path: "/api/v1/ai/tokartun",
    defaultKey: "url",
    title: "AI Gaya Kartun 2D (tokartun)",
    usage: ".aitokartun <url>",
    example: ".aitokartun https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
