const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aizeezoo",
    alias: [],
    category: "ai",
    description: "Endpoint いつき～なかの✨ - Zeezoo (/api/v1/ai/zeezoo).",
    usage: ".aizeezoo <url> [image=... mode=... type=...]",
    example: ".aizeezoo https://example.com",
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
    path: "/api/v1/ai/zeezoo",
    defaultKey: "url",
    title: "いつき～なかの✨ - Zeezoo",
    usage: ".aizeezoo <url> [image=... mode=... type=...]",
    example: ".aizeezoo https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
