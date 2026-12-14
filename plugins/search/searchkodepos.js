const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchkodepos",
    alias: [],
    category: "search",
    description: "Endpoint Search - Kodepos (/api/v1/search/kodepos).",
    usage: ".searchkodepos <q> [kodepos=... query=... kota=...]",
    example: ".searchkodepos contoh",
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
    path: "/api/v1/search/kodepos",
    defaultKey: "q",
    title: "Search - Kodepos",
    usage: ".searchkodepos <q> [kodepos=... query=... kota=...]",
    example: ".searchkodepos contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
