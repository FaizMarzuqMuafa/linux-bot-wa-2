const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiclaude",
    alias: [],
    category: "ai",
    description: "Model Claude 3.5 Sonnet terdepan dari Anthropic untuk penulisan alami, analisis konteks panjang, dan instruksi [VIP Silver]",
    usage: ".aiclaude <prompt>",
    example: ".aiclaude contoh",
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
    path: "/api/v1/ai/claude",
    defaultKey: "prompt",
    title: "Claude 3.5 Sonnet",
    usage: ".aiclaude <prompt>",
    example: ".aiclaude contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
