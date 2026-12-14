const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiunblur",
    alias: [],
    category: "ai",
    description: "Memperjelas foto buram, out-of-focus, dan low-resolution menggunakan AI Neural Sharpening & Super-Resolution. ",
    usage: ".aiunblur <url>",
    example: ".aiunblur https://example.com",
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
    path: "/api/v1/ai/unblur",
    defaultKey: "url",
    title: "AI Image Unblur & Clarifier",
    usage: ".aiunblur <url>",
    example: ".aiunblur https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
