const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchbingimage",
    alias: [],
    category: "search",
    description: "Endpoint Search - Bing Image (/api/v1/search/bing-image).",
    usage: ".searchbingimage <query> [q=... search=... count=...]",
    example: ".searchbingimage contoh",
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
    path: "/api/v1/search/bing-image",
    defaultKey: "query",
    title: "Search - Bing Image",
    usage: ".searchbingimage <query> [q=... search=... count=...]",
    example: ".searchbingimage contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
