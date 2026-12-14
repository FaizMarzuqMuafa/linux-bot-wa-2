const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "islamicdoa",
    alias: [],
    category: "religi",
    description: "Endpoint Islamic - Doa (/api/v1/islamic/doa).",
    usage: ".islamicdoa <id> [query=... q=...]",
    example: ".islamicdoa contoh",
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
    path: "/api/v1/islamic/doa",
    defaultKey: "id",
    title: "Islamic - Doa",
    usage: ".islamicdoa <id> [query=... q=...]",
    example: ".islamicdoa contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
