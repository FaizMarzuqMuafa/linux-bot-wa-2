const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aideepseekr1",
    alias: [],
    category: "ai",
    description: "Akses penalaran mendalam DeepSeek-R1 dengan chain-of-thought (CoT). Sangat unggul untuk coding, matematika, da [VIP Silver]",
    usage: ".aideepseekr1 <prompt> [system_prompt=...]",
    example: ".aideepseekr1 contoh",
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
    path: "/api/v1/ai/deepseek-r1",
    defaultKey: "prompt",
    title: "DeepSeek-R1 Reasoning AI",
    usage: ".aideepseekr1 <prompt> [system_prompt=...]",
    example: ".aideepseekr1 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
