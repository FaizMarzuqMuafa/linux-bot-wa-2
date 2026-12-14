const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aimerlin",
    alias: [],
    category: "ai",
    description: "Endpoint いつき～なかの✨ - Merlin (/api/v1/ai/merlin).",
    usage: ".aimerlin <prompt> [text=... q=... message=...]",
    example: ".aimerlin contoh",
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
    path: "/api/v1/ai/merlin",
    defaultKey: "prompt",
    title: "いつき～なかの✨ - Merlin",
    usage: ".aimerlin <prompt> [text=... q=... message=...]",
    example: ".aimerlin contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
