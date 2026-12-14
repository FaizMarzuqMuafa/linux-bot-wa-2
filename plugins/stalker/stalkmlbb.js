const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkmlbb",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Mlbb (/api/v1/stalk/mlbb).",
    usage: ".stalkmlbb <id> [zoneId=...]",
    example: ".stalkmlbb contoh",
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
    path: "/api/v1/stalk/mlbb",
    defaultKey: "id",
    title: "Stalk - Mlbb",
    usage: ".stalkmlbb <id> [zoneId=...]",
    example: ".stalkmlbb contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
