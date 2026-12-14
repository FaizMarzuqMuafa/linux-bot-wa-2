const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitokacamata",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi tambah kacamata keren menggunakan neural image engine secara otomatis.",
    usage: ".aitokacamata <url>",
    example: ".aitokacamata https://example.com",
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
    path: "/api/v1/ai/tokacamata",
    defaultKey: "url",
    title: "AI Tambah Kacamata Keren (tokacamata)",
    usage: ".aitokacamata <url>",
    example: ".aitokacamata https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
