const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkig2",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Ig (/api/v1/stalk/ig).",
    usage: ".stalkig2 <username> [user=... id=...]",
    example: ".stalkig2 contoh",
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
    path: "/api/v1/stalk/ig",
    defaultKey: "username",
    title: "Stalk - Ig",
    usage: ".stalkig2 <username> [user=... id=...]",
    example: ".stalkig2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
