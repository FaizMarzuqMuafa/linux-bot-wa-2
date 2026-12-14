const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchnpm",
    alias: [],
    category: "search",
    description: "Endpoint Search - Npm (/api/v1/search/npm).",
    usage: ".searchnpm <q> [query=... search=... limit=...]",
    example: ".searchnpm contoh",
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
    path: "/api/v1/search/npm",
    defaultKey: "q",
    title: "Search - Npm",
    usage: ".searchnpm <q> [query=... search=... limit=...]",
    example: ".searchnpm contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
