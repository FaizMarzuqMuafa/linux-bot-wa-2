const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchplaystore",
    alias: [],
    category: "search",
    description: "Endpoint Search - Playstore (/api/v1/search/playstore).",
    usage: ".searchplaystore <q> [query=... search=... id=...]",
    example: ".searchplaystore contoh",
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
    path: "/api/v1/search/playstore",
    defaultKey: "q",
    title: "Search - Playstore",
    usage: ".searchplaystore <q> [query=... search=... id=...]",
    example: ".searchplaystore contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
