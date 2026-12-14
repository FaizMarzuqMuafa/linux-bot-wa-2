const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchfreefire",
    alias: [],
    category: "search",
    description: "Endpoint Search - Freefire (/api/v1/search/freefire).",
    usage: ".searchfreefire <q>",
    example: ".searchfreefire contoh",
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
    path: "/api/v1/search/freefire",
    defaultKey: "q",
    title: "Search - Freefire",
    usage: ".searchfreefire <q>",
    example: ".searchfreefire contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
