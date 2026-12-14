const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aieasemate",
    alias: [],
    category: "ai",
    description: "Endpoint いつき～なかの✨ - Easemate (/api/v1/ai/easemate).",
    usage: ".aieasemate <prompt> [q=... message=... text=...]",
    example: ".aieasemate contoh",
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
    path: "/api/v1/ai/easemate",
    defaultKey: "prompt",
    title: "いつき～なかの✨ - Easemate",
    usage: ".aieasemate <prompt> [q=... message=... text=...]",
    example: ".aieasemate contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
