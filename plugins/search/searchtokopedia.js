const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchtokopedia",
    alias: [],
    category: "search",
    description: "Endpoint Search - Tokopedia (/api/v1/search/tokopedia).",
    usage: ".searchtokopedia <q> [query=... keyword=... limit=...]",
    example: ".searchtokopedia contoh",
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
    path: "/api/v1/search/tokopedia",
    defaultKey: "q",
    title: "Search - Tokopedia",
    usage: ".searchtokopedia <q> [query=... keyword=... limit=...]",
    example: ".searchtokopedia contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
