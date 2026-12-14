const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiislamic",
    alias: [],
    category: "ai",
    description: "Endpoint いつき～なかの✨ - Islamic (/api/v1/ai/islamic).",
    usage: ".aiislamic <prompt> [q=... message=... text=...]",
    example: ".aiislamic contoh",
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
    path: "/api/v1/ai/islamic",
    defaultKey: "prompt",
    title: "いつき～なかの✨ - Islamic",
    usage: ".aiislamic <prompt> [q=... message=... text=...]",
    example: ".aiislamic contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
