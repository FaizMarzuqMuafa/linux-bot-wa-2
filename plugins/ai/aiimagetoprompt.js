const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiimagetoprompt",
    alias: [],
    category: "ai",
    description: "Vision AI Reverse Engineering untuk menganalisis gambar dan menghasilkan prompt Midjourney, Stable Diffusion,  [VIP Silver]",
    usage: ".aiimagetoprompt <image_url>",
    example: ".aiimagetoprompt https://example.com",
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
    path: "/api/v1/ai/image-to-prompt",
    defaultKey: "image_url",
    title: "Vision AI Image to Prompt",
    usage: ".aiimagetoprompt <image_url>",
    example: ".aiimagetoprompt https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
