const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "tiktokfollowing",
    alias: [],
    category: "stalker",
    description: "Endpoint Tiktok - Following (/api/v1/tiktok/following).",
    usage: ".tiktokfollowing <username> [user=... id=... limit=...]",
    example: ".tiktokfollowing contoh",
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
    path: "/api/v1/tiktok/following",
    defaultKey: "username",
    title: "Tiktok - Following",
    usage: ".tiktokfollowing <username> [user=... id=... limit=...]",
    example: ".tiktokfollowing contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
