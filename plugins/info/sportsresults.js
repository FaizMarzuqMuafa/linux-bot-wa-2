const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "sportsresults",
    alias: [],
    category: "info",
    description: "Mendapatkan hasil akhir skor pertandingan sepak bola yang telah selesai (RESULT) dari berbagai liga top dunia.",
    usage: ".sportsresults <search> [league=... group=...]",
    example: ".sportsresults contoh",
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
    path: "/api/v1/sports/results",
    defaultKey: "search",
    title: "Hasil Pertandingan Sepak Bola (Results)",
    usage: ".sportsresults <search> [league=... group=...]",
    example: ".sportsresults contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
