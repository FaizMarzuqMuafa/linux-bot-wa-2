const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "moviesearch",
    alias: [],
    category: "movie",
    description: "Pencarian judul film bioskop, serial TV, dan anime lengkap dengan rating, poster HD, dan TMDB ID.",
    usage: ".moviesearch <query>",
    example: ".moviesearch contoh",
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
    path: "/api/v1/movie/search",
    defaultKey: "query",
    title: "Search Movie & TV Series",
    usage: ".moviesearch <query>",
    example: ".moviesearch contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
