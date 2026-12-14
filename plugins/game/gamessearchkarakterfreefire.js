const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamessearchkarakterfreefire",
    alias: [],
    category: "game",
    description: "Pencarian nama dan database karakter Free Fire (FF) lengkap via Vamx CDN. Masukkan nama karakter atau kosongka",
    usage: ".gamessearchkarakterfreefire <q>",
    example: ".gamessearchkarakterfreefire contoh",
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
    path: "/api/v1/games/search-karakter-freefire",
    defaultKey: "q",
    title: "Search Karakter Free Fire",
    usage: ".gamessearchkarakterfreefire <q>",
    example: ".gamessearchkarakterfreefire contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
