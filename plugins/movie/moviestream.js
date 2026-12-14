const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "moviestream",
    alias: [],
    category: "movie",
    description: "Mendapatkan 21 server player streaming embed video HD aktif siap tonton untuk film maupun episode serial TV.",
    usage: ".moviestream <id>",
    example: ".moviestream contoh",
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
    path: "/api/v1/movie/stream",
    defaultKey: "id",
    title: "Movie & TV Stream Resolvers",
    usage: ".moviestream <id>",
    example: ".moviestream contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
