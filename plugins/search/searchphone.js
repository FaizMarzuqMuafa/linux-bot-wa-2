const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchphone",
    alias: [],
    category: "search",
    description: "Endpoint Search - Phone (/api/v1/search/phone).",
    usage: ".searchphone <q> [query=... name=... slug=...]",
    example: ".searchphone contoh",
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
    path: "/api/v1/search/phone",
    defaultKey: "q",
    title: "Search - Phone",
    usage: ".searchphone <q> [query=... name=... slug=...]",
    example: ".searchphone contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
