const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchbingvisual",
    alias: [],
    category: "search",
    description: "Endpoint Search - Bing Visual (/api/v1/search/bing-visual).",
    usage: ".searchbingvisual <url> [imageUrl=... image=... count=...]",
    example: ".searchbingvisual https://example.com",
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
    path: "/api/v1/search/bing-visual",
    defaultKey: "url",
    title: "Search - Bing Visual",
    usage: ".searchbingvisual <url> [imageUrl=... image=... count=...]",
    example: ".searchbingvisual https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
