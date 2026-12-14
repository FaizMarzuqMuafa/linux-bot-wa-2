const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitotni",
    alias: [],
    category: "ai",
    description: "Mengubah pakaian pada foto menjadi mengenakan seragam loreng tentara TNI gagah.",
    usage: ".aitotni <url>",
    example: ".aitotni https://example.com",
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
    path: "/api/v1/ai/totni",
    defaultKey: "url",
    title: "AI Seragam Tentara TNI (totni)",
    usage: ".aitotni <url>",
    example: ".aitotni https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
