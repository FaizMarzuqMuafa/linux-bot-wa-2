const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aivideoenhancer",
    alias: [],
    category: "ai",
    description: "Meningkatkan resolusi, kejernihan, dan kualitas video (hingga 2K / 4K) menggunakan AI Video Super-Resolution E [VIP Silver]",
    usage: ".aivideoenhancer <url>",
    example: ".aivideoenhancer https://example.com",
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
    path: "/api/v1/ai/video-enhancer",
    defaultKey: "url",
    title: "AI Video Enhancer & Upscaler",
    usage: ".aivideoenhancer <url>",
    example: ".aivideoenhancer https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
