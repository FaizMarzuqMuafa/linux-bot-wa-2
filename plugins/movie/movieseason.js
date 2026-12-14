const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "movieseason",
    alias: [],
    category: "movie",
    description: "Daftar episode per season untuk serial TV lengkap dengan nama episode, sinopsis, still frame thumbnail, dan 21",
    usage: ".movieseason <id>",
    example: ".movieseason contoh",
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
    path: "/api/v1/movie/season",
    defaultKey: "id",
    title: "TV Series Season & Episodes",
    usage: ".movieseason <id>",
    example: ".movieseason contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
