const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkfb2",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Fb (/api/v1/stalk/fb).",
    usage: ".stalkfb2 <username> [user=... id=...]",
    example: ".stalkfb2 contoh",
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
    path: "/api/v1/stalk/fb",
    defaultKey: "username",
    title: "Stalk - Fb",
    usage: ".stalkfb2 <username> [user=... id=...]",
    example: ".stalkfb2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
