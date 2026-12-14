const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiseaart",
    alias: [],
    category: "ai",
    description: "Endpoint いつき～なかの✨ - Seaart (/api/v1/ai/seaart). [VIP Silver]",
    usage: ".aiseaart <action> [limit=... prompt=... q=...]",
    example: ".aiseaart contoh",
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
    path: "/api/v1/ai/seaart",
    defaultKey: "action",
    title: "いつき～なかの✨ - Seaart",
    usage: ".aiseaart <action> [limit=... prompt=... q=...]",
    example: ".aiseaart contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
