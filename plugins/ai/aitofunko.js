const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitofunko",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi funko pop chibi menggunakan neural image engine secara otomatis.",
    usage: ".aitofunko <url>",
    example: ".aitofunko https://example.com",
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
    path: "/api/v1/ai/tofunko",
    defaultKey: "url",
    title: "AI Funko Pop Chibi (tofunko)",
    usage: ".aitofunko <url>",
    example: ".aitofunko https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
