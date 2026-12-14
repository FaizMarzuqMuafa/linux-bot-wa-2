const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "randomuuid",
    alias: [],
    category: "random",
    description: "Generates cryptographic UUID v4 identifiers suitable for primary keys or session IDs.",
    usage: ".randomuuid <count>",
    example: ".randomuuid contoh",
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
    path: "/api/v1/random/uuid",
    defaultKey: "count",
    title: "UUID v4 Generator",
    usage: ".randomuuid <count>",
    example: ".randomuuid contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
