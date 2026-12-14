const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchytsearch",
    alias: [],
    category: "search",
    description: "Endpoint Search - Ytsearch (/api/v1/search/ytsearch).",
    usage: ".searchytsearch <q> [query=... limit=... maxResults=...]",
    example: ".searchytsearch contoh",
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
    path: "/api/v1/search/ytsearch",
    defaultKey: "q",
    title: "Search - Ytsearch",
    usage: ".searchytsearch <q> [query=... limit=... maxResults=...]",
    example: ".searchytsearch contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
