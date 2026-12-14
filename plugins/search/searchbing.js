const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchbing",
    alias: [],
    category: "search",
    description: "Endpoint Search - Bing (/api/v1/search/bing).",
    usage: ".searchbing <query> [q=... search=... count=...]",
    example: ".searchbing contoh",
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
    path: "/api/v1/search/bing",
    defaultKey: "query",
    title: "Search - Bing",
    usage: ".searchbing <query> [q=... search=... count=...]",
    example: ".searchbing contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
