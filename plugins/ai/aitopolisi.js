const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitopolisi",
    alias: [],
    category: "ai",
    description: "Mengubah pakaian pada foto menjadi mengenakan seragam resmi Polisi Indonesia (Polri).",
    usage: ".aitopolisi <url>",
    example: ".aitopolisi https://example.com",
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
    path: "/api/v1/ai/topolisi",
    defaultKey: "url",
    title: "AI Seragam Polisi Polri (topolisi)",
    usage: ".aitopolisi <url>",
    example: ".aitopolisi https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
