const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aikimi",
    alias: [],
    category: "ai",
    description: "Chat dengan model Kimi K2.5 (Moonshot AI) dengan dukungan web search dan thinking mode. [VIP Silver]",
    usage: ".aikimi <prompt>",
    example: ".aikimi contoh",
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
    path: "/api/v1/ai/kimi",
    defaultKey: "prompt",
    title: "Kimi K2.5 AI Chat (Moonshot AI)",
    usage: ".aikimi <prompt>",
    example: ".aikimi contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
