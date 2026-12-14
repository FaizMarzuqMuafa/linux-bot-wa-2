const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamestebakprovinsi",
    alias: [],
    category: "game",
    description: "Permainan kuis tebak provinsi Indonesia berbasis database 38 provinsi lengkap dari Sabang sampai Merauke (term",
    usage: ".gamestebakprovinsi",
    example: ".gamestebakprovinsi",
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
    path: "/api/v1/games/tebakprovinsi",
    defaultKey: null,
    title: "Tebak Provinsi",
    usage: ".gamestebakprovinsi",
    example: ".gamestebakprovinsi"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
