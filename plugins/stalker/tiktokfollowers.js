const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "tiktokfollowers",
    alias: [],
    category: "stalker",
    description: "Endpoint Tiktok - Followers (/api/v1/tiktok/followers).",
    usage: ".tiktokfollowers <username> [user=... id=... limit=...]",
    example: ".tiktokfollowers contoh",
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
    path: "/api/v1/tiktok/followers",
    defaultKey: "username",
    title: "Tiktok - Followers",
    usage: ".tiktokfollowers <username> [user=... id=... limit=...]",
    example: ".tiktokfollowers contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
