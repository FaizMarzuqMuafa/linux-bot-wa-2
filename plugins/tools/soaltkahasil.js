const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "soaltkahasil",
    alias: [],
    category: "tools",
    description: "Endpoint Soal Tka - Hasil (/api/v1/soal-tka/hasil).",
    usage: ".soaltkahasil <name> [school=...]",
    example: ".soaltkahasil contoh",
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
    path: "/api/v1/soal-tka/hasil",
    defaultKey: "name",
    title: "Soal Tka - Hasil",
    usage: ".soaltkahasil <name> [school=...]",
    example: ".soaltkahasil contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
