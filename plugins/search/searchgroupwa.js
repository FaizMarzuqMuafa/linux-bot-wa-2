const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchgroupwa",
    alias: [],
    category: "search",
    description: "Pencarian link tautan undangan grup WhatsApp publik berdasarkan topik minat atau kata kunci tertentu.",
    usage: ".searchgroupwa <query>",
    example: ".searchgroupwa contoh",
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
    path: "/api/v1/search/group-wa",
    defaultKey: "query",
    title: "WhatsApp Group Link Search",
    usage: ".searchgroupwa <query>",
    example: ".searchgroupwa contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
