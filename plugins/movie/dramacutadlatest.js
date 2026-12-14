const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramacutadlatest",
    alias: [],
    category: "movie",
    description: "Daftar serial mini drama yang baru saja dirilis dan sedang trending.",
    usage: ".dramacutadlatest <provider>",
    example: ".dramacutadlatest contoh",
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
    path: "/api/v1/drama/cutad/latest",
    defaultKey: "provider",
    title: "CutAd Drama Latest Releases",
    usage: ".dramacutadlatest <provider>",
    example: ".dramacutadlatest contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
