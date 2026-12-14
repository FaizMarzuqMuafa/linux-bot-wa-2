const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchmlbb",
    alias: [],
    category: "search",
    description: "Cari hero, skin, dan item/equipment Mobile Legends: Bang Bang lengkap beserta gambar 1:1 resmi (mendukung filt",
    usage: ".searchmlbb <q>",
    example: ".searchmlbb contoh",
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
    path: "/api/v1/search/mlbb",
    defaultKey: "q",
    title: "Mobile Legends Search (Hero, Skin, Item)",
    usage: ".searchmlbb <q>",
    example: ".searchmlbb contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
