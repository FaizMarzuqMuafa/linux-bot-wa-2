const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramacutaddetail",
    alias: [],
    category: "movie",
    description: "Lihat informasi sinopsis lengkap, daftar episode, dan cover poster serial drama.",
    usage: ".dramacutaddetail <bookId>",
    example: ".dramacutaddetail contoh",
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
    path: "/api/v1/drama/cutad/detail",
    defaultKey: "bookId",
    title: "CutAd Drama Detail & Episodes",
    usage: ".dramacutaddetail <bookId>",
    example: ".dramacutaddetail contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
