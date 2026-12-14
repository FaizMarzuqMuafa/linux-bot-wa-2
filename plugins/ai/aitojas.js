const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitojas",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi pakai jas formal menggunakan neural image engine secara otomatis.",
    usage: ".aitojas <url>",
    example: ".aitojas https://example.com",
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
    path: "/api/v1/ai/tojas",
    defaultKey: "url",
    title: "AI Pakai Jas Formal (tojas)",
    usage: ".aitojas <url>",
    example: ".aitojas https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
