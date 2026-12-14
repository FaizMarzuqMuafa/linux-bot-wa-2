const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitobotak",
    alias: [],
    category: "ai",
    description: "Mengubah rambut pada foto wajah/orang menjadi kepala botak plontos natural menggunakan neural image engine.",
    usage: ".aitobotak <url>",
    example: ".aitobotak https://example.com",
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
    path: "/api/v1/ai/tobotak",
    defaultKey: "url",
    title: "AI Jadi Botak Plontos (tobotak)",
    usage: ".aitobotak <url>",
    example: ".aitobotak https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
