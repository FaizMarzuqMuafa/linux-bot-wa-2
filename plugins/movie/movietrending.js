const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "movietrending",
    alias: [],
    category: "movie",
    description: "Daftar film dan TV series yang sedang trending global pekan ini atau hari ini.",
    usage: ".movietrending <type> [timeWindow=... page=...]",
    example: ".movietrending contoh",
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
    path: "/api/v1/movie/trending",
    defaultKey: "type",
    title: "Trending Movies & Series",
    usage: ".movietrending <type> [timeWindow=... page=...]",
    example: ".movietrending contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
