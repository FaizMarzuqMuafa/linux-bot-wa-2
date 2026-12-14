const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitotangga",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi pose di tangga estetik menggunakan neural image engine secara otomatis.",
    usage: ".aitotangga <url>",
    example: ".aitotangga https://example.com",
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
    path: "/api/v1/ai/totangga",
    defaultKey: "url",
    title: "AI Pose di Tangga Estetik (totangga)",
    usage: ".aitotangga <url>",
    example: ".aitotangga https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
