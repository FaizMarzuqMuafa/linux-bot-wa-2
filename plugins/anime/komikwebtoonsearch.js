const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikwebtoonsearch",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Webtoon - Search (/api/v1/komik/webtoon/search).",
    usage: ".komikwebtoonsearch <query> [search=... q=... lang=...]",
    example: ".komikwebtoonsearch contoh",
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
    path: "/api/v1/komik/webtoon/search",
    defaultKey: "query",
    title: "Komik - Webtoon - Search",
    usage: ".komikwebtoonsearch <query> [search=... q=... lang=...]",
    example: ".komikwebtoonsearch contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
