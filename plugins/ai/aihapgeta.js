const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aihapgeta",
    alias: [],
    category: "ai",
    description: "Endpoint いつき～なかの✨ - Hapgeta (/api/v1/ai/hapgeta).",
    usage: ".aihapgeta <action> [type=... text=... prompt=...]",
    example: ".aihapgeta contoh",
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
    path: "/api/v1/ai/hapgeta",
    defaultKey: "action",
    title: "いつき～なかの✨ - Hapgeta",
    usage: ".aihapgeta <action> [type=... text=... prompt=...]",
    example: ".aihapgeta contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
