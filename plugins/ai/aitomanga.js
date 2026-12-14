const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitomanga",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi gaya manga anime b&w menggunakan neural image engine secara otomatis.",
    usage: ".aitomanga <url>",
    example: ".aitomanga https://example.com",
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
    path: "/api/v1/ai/tomanga",
    defaultKey: "url",
    title: "AI Gaya Manga Anime B&W (tomanga)",
    usage: ".aitomanga <url>",
    example: ".aitomanga https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
