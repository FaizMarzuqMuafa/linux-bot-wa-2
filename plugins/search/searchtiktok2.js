const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchtiktok2",
    alias: [],
    category: "search",
    description: "Pencarian TikTok Multi-Card Tab Top/Semua (rekayasa 1:1 arsitektur APK /aweme/v1/general/search/single/). Leng",
    usage: ".searchtiktok2 <q>",
    example: ".searchtiktok2 contoh",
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
    path: "/api/v1/search/tiktok",
    defaultKey: "q",
    title: "TikTok Video Search",
    usage: ".searchtiktok2 <q>",
    example: ".searchtiktok2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
