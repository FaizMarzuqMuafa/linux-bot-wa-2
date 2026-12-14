const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiduckai",
    alias: [],
    category: "ai",
    description: "AI assistant berbasis DuckDuckGo AI Privacy Engine tanpa pelacakan data. Mendukung GPT-4o mini, Claude 3 Haiku",
    usage: ".aiduckai <prompt>",
    example: ".aiduckai contoh",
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
    path: "/api/v1/ai/duckai",
    defaultKey: "prompt",
    title: "DuckAI Multi-Model Assistant",
    usage: ".aiduckai <prompt>",
    example: ".aiduckai contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
