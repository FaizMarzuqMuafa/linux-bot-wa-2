const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitotato",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi tambah seni tato keren menggunakan neural image engine secara otomatis.",
    usage: ".aitotato <url>",
    example: ".aitotato https://example.com",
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
    path: "/api/v1/ai/totato",
    defaultKey: "url",
    title: "AI Tambah Seni Tato Keren (totato)",
    usage: ".aitotato <url>",
    example: ".aitotato https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
