const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitomodel",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi model editorial vogue menggunakan neural image engine secara otomatis.",
    usage: ".aitomodel <url>",
    example: ".aitomodel https://example.com",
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
    path: "/api/v1/ai/tomodel",
    defaultKey: "url",
    title: "AI Model Editorial Vogue (tomodel)",
    usage: ".aitomodel <url>",
    example: ".aitomodel https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
