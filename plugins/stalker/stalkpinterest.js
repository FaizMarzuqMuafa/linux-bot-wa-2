const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkpinterest",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Pinterest (/api/v1/stalk/pinterest).",
    usage: ".stalkpinterest <username> [user=... id=... q=...]",
    example: ".stalkpinterest contoh",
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
    path: "/api/v1/stalk/pinterest",
    defaultKey: "username",
    title: "Stalk - Pinterest",
    usage: ".stalkpinterest <username> [user=... id=... q=...]",
    example: ".stalkpinterest contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
