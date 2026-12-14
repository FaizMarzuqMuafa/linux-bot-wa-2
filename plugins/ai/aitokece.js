const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitokece",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi streetwear hypebeast menggunakan neural image engine secara otomatis.",
    usage: ".aitokece <url>",
    example: ".aitokece https://example.com",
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
    path: "/api/v1/ai/tokece",
    defaultKey: "url",
    title: "AI Streetwear Hypebeast (tokece)",
    usage: ".aitokece <url>",
    example: ".aitokece https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
