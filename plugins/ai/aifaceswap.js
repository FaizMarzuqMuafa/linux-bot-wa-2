const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aifaceswap",
    alias: [],
    category: "ai",
    description: "Endpoint いつき～なかの✨ - Faceswap (/api/v1/ai/faceswap).",
    usage: ".aifaceswap <target> [targetUrl=... base=... image=...]",
    example: ".aifaceswap contoh",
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
    path: "/api/v1/ai/faceswap",
    defaultKey: "target",
    title: "いつき～なかの✨ - Faceswap",
    usage: ".aifaceswap <target> [targetUrl=... base=... image=...]",
    example: ".aifaceswap contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
