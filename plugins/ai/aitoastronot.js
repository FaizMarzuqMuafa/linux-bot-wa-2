const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitoastronot",
    alias: [],
    category: "ai",
    description: "Mengubah foto menjadi mengenakan pakaian luar angkasa astronot dengan latar antariksa.",
    usage: ".aitoastronot <url>",
    example: ".aitoastronot https://example.com",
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
    path: "/api/v1/ai/toastronot",
    defaultKey: "url",
    title: "AI Jadi Astronot Antariksa (toastronot)",
    usage: ".aitoastronot <url>",
    example: ".aitoastronot https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
