const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gameskuisips",
    alias: [],
    category: "game",
    description: "Permainan kuis Ilmu Pengetahuan Sosial (Geografi, Sejarah, Ekonomi, Sosiologi) untuk jenjang SD, SMP, SMA hing",
    usage: ".gameskuisips <tingkat>",
    example: ".gameskuisips contoh",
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
    path: "/api/v1/games/kuis-ips",
    defaultKey: "tingkat",
    title: "Kuis IPS (Sosial)",
    usage: ".gameskuisips <tingkat>",
    example: ".gameskuisips contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
