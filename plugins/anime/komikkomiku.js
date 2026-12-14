const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikkomiku",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Komiku (/api/v1/komik/komiku).",
    usage: ".komikkomiku <action> [search=... q=... slug=...]",
    example: ".komikkomiku contoh",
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
    path: "/api/v1/komik/komiku",
    defaultKey: "action",
    title: "Komik - Komiku",
    usage: ".komikkomiku <action> [search=... q=... slug=...]",
    example: ".komikkomiku contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
