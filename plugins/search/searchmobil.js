const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchmobil",
    alias: [],
    category: "search",
    description: "Endpoint Search - Mobil (/api/v1/search/mobil).",
    usage: ".searchmobil <q> [query=... brand=... nama=...]",
    example: ".searchmobil contoh",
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
    path: "/api/v1/search/mobil",
    defaultKey: "q",
    title: "Search - Mobil",
    usage: ".searchmobil <q> [query=... brand=... nama=...]",
    example: ".searchmobil contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
