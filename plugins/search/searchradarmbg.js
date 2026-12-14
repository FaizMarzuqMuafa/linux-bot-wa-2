const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchradarmbg",
    alias: [],
    category: "search",
    description: "Endpoint Search - Radar Mbg (/api/v1/search/radar-mbg). [VIP Silver]",
    usage: ".searchradarmbg <action> [query=... q=... sekolah=...]",
    example: ".searchradarmbg contoh",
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
    path: "/api/v1/search/radar-mbg",
    defaultKey: "action",
    title: "Search - Radar Mbg",
    usage: ".searchradarmbg <action> [query=... q=... sekolah=...]",
    example: ".searchradarmbg contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
