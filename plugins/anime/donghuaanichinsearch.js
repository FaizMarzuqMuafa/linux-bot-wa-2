const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "donghuaanichinsearch",
    alias: [],
    category: "anime",
    description: "Endpoint Donghua - Anichin - Search (/api/v1/donghua/anichin/search).",
    usage: ".donghuaanichinsearch <query> [q=... search=... page=...]",
    example: ".donghuaanichinsearch contoh",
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
    path: "/api/v1/donghua/anichin/search",
    defaultKey: "query",
    title: "Donghua - Anichin - Search",
    usage: ".donghuaanichinsearch <query> [q=... search=... page=...]",
    example: ".donghuaanichinsearch contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
