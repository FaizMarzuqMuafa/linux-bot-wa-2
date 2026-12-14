const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchinstagram",
    alias: [],
    category: "search",
    description: "Endpoint Search - Instagram (/api/v1/search/instagram).",
    usage: ".searchinstagram <q> [query=... keywords=... keyword=...]",
    example: ".searchinstagram contoh",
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
    path: "/api/v1/search/instagram",
    defaultKey: "q",
    title: "Search - Instagram",
    usage: ".searchinstagram <q> [query=... keywords=... keyword=...]",
    example: ".searchinstagram contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
