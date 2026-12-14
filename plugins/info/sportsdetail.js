const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "sportsdetail",
    alias: [],
    category: "info",
    description: "Mendapatkan detail mendalam jalannya pertandingan sepak bola Goal.com, termasuk formasi tim, starting XI, penc",
    usage: ".sportsdetail <id> [slug=... url=...]",
    example: ".sportsdetail contoh",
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
    path: "/api/v1/sports/detail",
    defaultKey: "id",
    title: "Detail Pertandingan Sepak Bola (Match Detail)",
    usage: ".sportsdetail <id> [slug=... url=...]",
    example: ".sportsdetail contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
