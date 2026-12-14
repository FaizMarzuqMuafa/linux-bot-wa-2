const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gameskuisindo",
    alias: [],
    category: "game",
    description: "Permainan kuis Bahasa Indonesia (KBBI, Majas, Sinonim/Antonim, Teks & Sastra) untuk jenjang SD, SMP, SMA hingg",
    usage: ".gameskuisindo <tingkat>",
    example: ".gameskuisindo contoh",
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
    path: "/api/v1/games/kuis-indo",
    defaultKey: "tingkat",
    title: "Kuis Bahasa Indonesia",
    usage: ".gameskuisindo <tingkat>",
    example: ".gameskuisindo contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
