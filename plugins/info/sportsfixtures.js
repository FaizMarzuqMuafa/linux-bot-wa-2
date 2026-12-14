const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "sportsfixtures",
    alias: [],
    category: "info",
    description: "Mendapatkan jadwal pertandingan sepak bola mendatang (FIXTURE) dari berbagai liga internasional lengkap dengan",
    usage: ".sportsfixtures <search> [league=... group=...]",
    example: ".sportsfixtures contoh",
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
    path: "/api/v1/sports/fixtures",
    defaultKey: "search",
    title: "Jadwal Pertandingan Sepak Bola (Fixtures)",
    usage: ".sportsfixtures <search> [league=... group=...]",
    example: ".sportsfixtures contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
