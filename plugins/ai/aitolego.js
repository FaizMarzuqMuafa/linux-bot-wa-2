const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitolego",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi minifigure lego menggunakan neural image engine secara otomatis.",
    usage: ".aitolego <url>",
    example: ".aitolego https://example.com",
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
    path: "/api/v1/ai/tolego",
    defaultKey: "url",
    title: "AI Minifigure Lego (tolego)",
    usage: ".aitolego <url>",
    example: ".aitolego https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
