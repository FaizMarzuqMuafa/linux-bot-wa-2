const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchcountry",
    alias: [],
    category: "search",
    description: "Endpoint Search - Country (/api/v1/search/country).",
    usage: ".searchcountry <name> [nama=... country=... negara=...]",
    example: ".searchcountry contoh",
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
    path: "/api/v1/search/country",
    defaultKey: "name",
    title: "Search - Country",
    usage: ".searchcountry <name> [nama=... country=... negara=...]",
    example: ".searchcountry contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
