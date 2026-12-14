const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchplat",
    alias: [],
    category: "search",
    description: "Endpoint Search - Plat (/api/v1/search/plat).",
    usage: ".searchplat <plat> [q=... nopol=... nomor=...]",
    example: ".searchplat contoh",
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
    path: "/api/v1/search/plat",
    defaultKey: "plat",
    title: "Search - Plat",
    usage: ".searchplat <plat> [q=... nopol=... nomor=...]",
    example: ".searchplat contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
