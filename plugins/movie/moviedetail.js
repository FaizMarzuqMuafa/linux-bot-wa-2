const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "moviedetail",
    alias: [],
    category: "movie",
    description: "Informasi detail lengkap film atau TV series termasuk sinopsis, rating, trailer resmi YouTube, aktor (cast), s",
    usage: ".moviedetail <id>",
    example: ".moviedetail contoh",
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
    path: "/api/v1/movie/detail",
    defaultKey: "id",
    title: "Movie & TV Series Detail",
    usage: ".moviedetail <id>",
    example: ".moviedetail contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
