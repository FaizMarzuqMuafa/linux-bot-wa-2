const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitohitam",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi versi hitam aesthetic menggunakan neural image engine secara otomatis.",
    usage: ".aitohitam <url>",
    example: ".aitohitam https://example.com",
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
    path: "/api/v1/ai/tohitam",
    defaultKey: "url",
    title: "AI Versi Hitam Aesthetic (tohitam)",
    usage: ".aitohitam <url>",
    example: ".aitohitam https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
