const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramacutadsearch",
    alias: [],
    category: "movie",
    description: "Cari serial mini drama asia / short drama populer berdasarkan judul atau kata kunci.",
    usage: ".dramacutadsearch <q>",
    example: ".dramacutadsearch contoh",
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
    path: "/api/v1/drama/cutad/search",
    defaultKey: "q",
    title: "CutAd Drama Search",
    usage: ".dramacutadsearch <q>",
    example: ".dramacutadsearch contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
