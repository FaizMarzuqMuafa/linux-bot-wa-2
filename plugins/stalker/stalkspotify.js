const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkspotify",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Spotify (/api/v1/stalk/spotify).",
    usage: ".stalkspotify <query> [q=... url=... artist=...]",
    example: ".stalkspotify contoh",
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
    path: "/api/v1/stalk/spotify",
    defaultKey: "query",
    title: "Stalk - Spotify",
    usage: ".stalkspotify <query> [q=... url=... artist=...]",
    example: ".stalkspotify contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
