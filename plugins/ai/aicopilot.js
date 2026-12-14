const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aicopilot",
    alias: [],
    category: "ai",
    description: "Endpoint いつき～なかの✨ - Copilot (/api/v1/ai/copilot).",
    usage: ".aicopilot <prompt> [text=... q=... lang=...]",
    example: ".aicopilot contoh",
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
    path: "/api/v1/ai/copilot",
    defaultKey: "prompt",
    title: "いつき～なかの✨ - Copilot",
    usage: ".aicopilot <prompt> [text=... q=... lang=...]",
    example: ".aicopilot contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
