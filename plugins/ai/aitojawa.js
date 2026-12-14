const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitojawa",
    alias: [],
    category: "ai",
    description: "Mengubah pakaian pada foto menjadi busana adat Jawa tradisional (beskap/kebaya & blangkon/sanggul).",
    usage: ".aitojawa <url>",
    example: ".aitojawa https://example.com",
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
    path: "/api/v1/ai/tojawa",
    defaultKey: "url",
    title: "AI Pakaian Adat Jawa (tojawa)",
    usage: ".aitojawa <url>",
    example: ".aitojawa https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
