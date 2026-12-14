const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gameskuismtk",
    alias: [],
    category: "game",
    description: "Permainan kuis Matematika berjenjang dari tingkat SD, SMP, SMA hingga Kuliah lengkap dengan generator soal hit",
    usage: ".gameskuismtk <tingkat>",
    example: ".gameskuismtk contoh",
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
    path: "/api/v1/games/kuis-mtk",
    defaultKey: "tingkat",
    title: "Kuis Matematika (MTK)",
    usage: ".gameskuismtk <tingkat>",
    example: ".gameskuismtk contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
