const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gameskuispelajaran",
    alias: [],
    category: "game",
    description: "Permainan kuis edukasi berjenjang lengkap dengan mata pelajaran Matematika (MTK), IPA, IPS, dan Bahasa Indones",
    usage: ".gameskuispelajaran <mapel> [tingkat=...]",
    example: ".gameskuispelajaran contoh",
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
    path: "/api/v1/games/kuis-pelajaran",
    defaultKey: "mapel",
    title: "Kuis Pelajaran (MTK, IPA, IPS, B. Indo)",
    usage: ".gameskuispelajaran <mapel> [tingkat=...]",
    example: ".gameskuispelajaran contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
