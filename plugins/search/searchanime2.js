const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchanime2",
    alias: [],
    category: "search",
    description: "Queries anime entries with episodes count, rating scores, genres, and poster thumbnail URLs.",
    usage: ".searchanime2 <q>",
    example: ".searchanime2 contoh",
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
    path: "/api/v1/search/anime",
    defaultKey: "q",
    title: "Search Anime Database",
    usage: ".searchanime2 <q>",
    example: ".searchanime2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
