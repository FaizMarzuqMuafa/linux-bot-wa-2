const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikkomikupopular",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Komiku - Popular (/api/v1/komik/komiku/popular).",
    usage: ".komikkomikupopular",
    example: ".komikkomikupopular",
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
    path: "/api/v1/komik/komiku/popular",
    defaultKey: null,
    title: "Komik - Komiku - Popular",
    usage: ".komikkomikupopular",
    example: ".komikkomikupopular"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
