const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitogondrong",
    alias: [],
    category: "ai",
    description: "Mengubah gaya rambut pada foto menjadi panjang terurai gondrong secara natural.",
    usage: ".aitogondrong <url>",
    example: ".aitogondrong https://example.com",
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
    path: "/api/v1/ai/togondrong",
    defaultKey: "url",
    title: "AI Rambut Panjang Gondrong (togondrong)",
    usage: ".aitogondrong <url>",
    example: ".aitogondrong https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
