const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalk8ballpool",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - 8ballpool (/api/v1/stalk/8ballpool).",
    usage: ".stalk8ballpool <action> [cookie=... id=... userId=...]",
    example: ".stalk8ballpool contoh",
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
    path: "/api/v1/stalk/8ballpool",
    defaultKey: "action",
    title: "Stalk - 8ballpool",
    usage: ".stalk8ballpool <action> [cookie=... id=... userId=...]",
    example: ".stalk8ballpool contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
