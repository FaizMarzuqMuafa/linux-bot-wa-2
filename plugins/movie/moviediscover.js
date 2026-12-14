const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "moviediscover",
    alias: [],
    category: "movie",
    description: "Eksplorasi katalog film atau serial TV berdasarkan genre ID (Action=28, Comedy=35, Animation=16, Horror=27, dl",
    usage: ".moviediscover <type> [genreId=... year=... sortBy=...]",
    example: ".moviediscover contoh",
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
    path: "/api/v1/movie/discover",
    defaultKey: "type",
    title: "Discover Movie & Series by Genre / Year",
    usage: ".moviediscover <type> [genreId=... year=... sortBy=...]",
    example: ".moviediscover contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
