const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aihumanize",
    alias: [],
    category: "ai",
    description: "Menulis ulang teks kaku hasil AI agar terdengar 100% alami seperti tulisan manusia asli. [VIP Silver]",
    usage: ".aihumanize <text> [tone=...]",
    example: ".aihumanize contoh",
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
    path: "/api/v1/ai/humanize",
    defaultKey: "text",
    title: "AI Text Humanizer (Anti-AI Detector)",
    usage: ".aihumanize <text> [tone=...]",
    example: ".aihumanize contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
