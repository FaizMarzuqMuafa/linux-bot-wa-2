const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolswinkhd",
    alias: [],
    category: "tools",
    description: "Meningkatkan kualitas foto dan video hingga 2K/4K ultra HD tanpa watermark dan unlimited (tanpa biaya kuota to [VIP Gold]",
    usage: ".toolswinkhd <url>",
    example: ".toolswinkhd https://example.com",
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
    path: "/api/v1/tools/wink-hd",
    defaultKey: "url",
    title: "Wink HD AI Enhancer (Image & Video)",
    usage: ".toolswinkhd <url>",
    example: ".toolswinkhd https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
