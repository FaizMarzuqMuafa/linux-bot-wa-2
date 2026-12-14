const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramacutadstream",
    alias: [],
    category: "movie",
    description: "Dapatkan URL direct video stream MP4 / HLS untuk menonton episode drama tanpa iklan.",
    usage: ".dramacutadstream <episodeId>",
    example: ".dramacutadstream contoh",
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
    path: "/api/v1/drama/cutad/stream",
    defaultKey: "episodeId",
    title: "CutAd Drama Direct Stream URL",
    usage: ".dramacutadstream <episodeId>",
    example: ".dramacutadstream contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
