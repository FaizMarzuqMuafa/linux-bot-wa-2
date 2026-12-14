const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitoanime",
    alias: [],
    category: "ai",
    description: "Mengubah foto wajah/orang menjadi ilustrasi karakter anime Jepang modern berkualitas tinggi.",
    usage: ".aitoanime <url>",
    example: ".aitoanime https://example.com",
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
    path: "/api/v1/ai/toanime",
    defaultKey: "url",
    title: "AI Gaya Anime Jepang (toanime)",
    usage: ".aitoanime <url>",
    example: ".aitoanime https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
