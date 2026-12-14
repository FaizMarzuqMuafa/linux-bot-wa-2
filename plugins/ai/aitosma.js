const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitosma",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi seragam sma putih abu-abu menggunakan neural image engine secara otomat",
    usage: ".aitosma <url>",
    example: ".aitosma https://example.com",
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
    path: "/api/v1/ai/tosma",
    defaultKey: "url",
    title: "AI Seragam SMA Putih Abu-Abu (tosma)",
    usage: ".aitosma <url>",
    example: ".aitosma https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
