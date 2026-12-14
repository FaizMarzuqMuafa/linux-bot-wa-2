const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aideepseekv4",
    alias: [],
    category: "ai",
    description: "Model DeepSeek-V4 untuk penalaran, coding, dan analisis mendalam. [VIP Silver]",
    usage: ".aideepseekv4 <prompt>",
    example: ".aideepseekv4 contoh",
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
    path: "/api/v1/ai/deepseek-v4",
    defaultKey: "prompt",
    title: "DeepSeek-V4 AI Chat",
    usage: ".aideepseekv4 <prompt>",
    example: ".aideepseekv4 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
