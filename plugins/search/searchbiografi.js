const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchbiografi",
    alias: [],
    category: "search",
    description: "Pencarian biografi lengkap tokoh terkenal Indonesia dan dunia (Pahlawan nasional, Presiden, Ilmuwan, Filsuf, T",
    usage: ".searchbiografi <q>",
    example: ".searchbiografi contoh",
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
    path: "/api/v1/search/biografi",
    defaultKey: "q",
    title: "Search - Biografi Tokoh Terkenal",
    usage: ".searchbiografi <q>",
    example: ".searchbiografi contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
