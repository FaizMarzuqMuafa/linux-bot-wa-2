const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalktiktok",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Tiktok (/api/v1/stalk/tiktok).",
    usage: ".stalktiktok <username> [user=... id=... all=...]",
    example: ".stalktiktok contoh",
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
    path: "/api/v1/stalk/tiktok",
    defaultKey: "username",
    title: "Stalk - Tiktok",
    usage: ".stalktiktok <username> [user=... id=... all=...]",
    example: ".stalktiktok contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
