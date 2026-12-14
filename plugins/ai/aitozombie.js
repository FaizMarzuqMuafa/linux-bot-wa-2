const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitozombie",
    alias: [],
    category: "ai",
    description: "Mengubah foto wajah/orang menjadi karakter zombie horor sinematik.",
    usage: ".aitozombie <url>",
    example: ".aitozombie https://example.com",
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
    path: "/api/v1/ai/tozombie",
    defaultKey: "url",
    title: "AI Jadi Zombie Seram (tozombie)",
    usage: ".aitozombie <url>",
    example: ".aitozombie https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
