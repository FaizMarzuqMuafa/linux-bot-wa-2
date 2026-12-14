const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "sportslive",
    alias: [],
    category: "info",
    description: "Mendapatkan skor dan pertandingan sepak bola yang sedang berlangsung secara langsung (LIVE) di seluruh dunia d",
    usage: ".sportslive <search> [league=... group=...]",
    example: ".sportslive contoh",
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
    path: "/api/v1/sports/live",
    defaultKey: "search",
    title: "Sepak Bola Live Match (Skor Langsung)",
    usage: ".sportslive <search> [league=... group=...]",
    example: ".sportslive contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
