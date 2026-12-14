const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiwebsearch",
    alias: [],
    category: "ai",
    description: "Pencarian internet real-time yang dirangkum langsung oleh kecerdasan buatan lengkap dengan sitasi sumber berit",
    usage: ".aiwebsearch <query>",
    example: ".aiwebsearch contoh",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "POST",
    path: "/api/v1/ai/websearch",
    defaultKey: "query",
    title: "AI Web Search (SearchGPT)",
    usage: ".aiwebsearch <query>",
    example: ".aiwebsearch contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
