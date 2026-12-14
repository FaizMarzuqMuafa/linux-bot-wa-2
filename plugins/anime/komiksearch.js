const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komiksearch",
    alias: [],
    category: "anime",
    description: "Mencari judul komik manga, manhwa, atau manhua berdasarkan kata kunci lengkap dengan thumbnail, genre, dan cha",
    usage: ".komiksearch <search>",
    example: ".komiksearch contoh",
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
    path: "/api/v1/komik/search",
    defaultKey: "search",
    title: "Cari Komik (Search Manga/Manhwa)",
    usage: ".komiksearch <search>",
    example: ".komiksearch contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
