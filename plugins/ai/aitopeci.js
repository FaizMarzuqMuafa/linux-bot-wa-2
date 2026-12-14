const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitopeci",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi pakai peci nasional menggunakan neural image engine secara otomatis.",
    usage: ".aitopeci <url>",
    example: ".aitopeci https://example.com",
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
    path: "/api/v1/ai/topeci",
    defaultKey: "url",
    title: "AI Pakai Peci Nasional (topeci)",
    usage: ".aitopeci <url>",
    example: ".aitopeci https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
