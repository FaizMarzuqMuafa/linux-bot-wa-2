const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gameskuisipa",
    alias: [],
    category: "game",
    description: "Permainan kuis Ilmu Pengetahuan Alam (Biologi, Fisika, Kimia) untuk jenjang SD, SMP, SMA hingga Kuliah.",
    usage: ".gameskuisipa <tingkat>",
    example: ".gameskuisipa contoh",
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
    path: "/api/v1/games/kuis-ipa",
    defaultKey: "tingkat",
    title: "Kuis IPA (Sains)",
    usage: ".gameskuisipa <tingkat>",
    example: ".gameskuisipa contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
