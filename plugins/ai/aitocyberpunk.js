const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitocyberpunk",
    alias: [],
    category: "ai",
    description: "Mengubah foto menjadi gaya futuristik cyberpunk dengan pencahayaan neon kota malam.",
    usage: ".aitocyberpunk <url>",
    example: ".aitocyberpunk https://example.com",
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
    path: "/api/v1/ai/tocyberpunk",
    defaultKey: "url",
    title: "AI Gaya Cyberpunk Neon (tocyberpunk)",
    usage: ".aitocyberpunk <url>",
    example: ".aitocyberpunk https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
