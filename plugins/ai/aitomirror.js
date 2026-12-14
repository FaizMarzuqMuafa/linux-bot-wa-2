const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitomirror",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi mirror selfie smartphone menggunakan neural image engine secara otomati",
    usage: ".aitomirror <url>",
    example: ".aitomirror https://example.com",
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
    path: "/api/v1/ai/tomirror",
    defaultKey: "url",
    title: "AI Mirror Selfie Smartphone (tomirror)",
    usage: ".aitomirror <url>",
    example: ".aitomirror https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
