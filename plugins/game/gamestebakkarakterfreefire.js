const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamestebakkarakterfreefire",
    alias: [],
    category: "game",
    description: "Permainan tebak karakter Free Fire (FF) kuis berbasis 58 database karakter lengkap via Vamx CDN. Menghasilkan ",
    usage: ".gamestebakkarakterfreefire",
    example: ".gamestebakkarakterfreefire",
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
    path: "/api/v1/games/tebak-karakter-freefire",
    defaultKey: null,
    title: "Tebak Karakter Free Fire",
    usage: ".gamestebakkarakterfreefire",
    example: ".gamestebakkarakterfreefire"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
