const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkx2",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - X (/api/v1/stalk/x).",
    usage: ".stalkx2 <username> [user=... id=...]",
    example: ".stalkx2 contoh",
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
    path: "/api/v1/stalk/x",
    defaultKey: "username",
    title: "Stalk - X",
    usage: ".stalkx2 <username> [user=... id=...]",
    example: ".stalkx2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
