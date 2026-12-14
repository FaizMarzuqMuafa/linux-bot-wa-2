const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitopantai",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi latar pantai sunset menggunakan neural image engine secara otomatis.",
    usage: ".aitopantai <url>",
    example: ".aitopantai https://example.com",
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
    path: "/api/v1/ai/topantai",
    defaultKey: "url",
    title: "AI Latar Pantai Sunset (topantai)",
    usage: ".aitopantai <url>",
    example: ".aitopantai https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
