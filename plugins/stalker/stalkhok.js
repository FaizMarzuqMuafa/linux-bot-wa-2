const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkhok",
    alias: [],
    category: "stalker",
    description: "Stalk profil Honor of Kings lengkap (Camp identity, honor + badge, clan + icon, posts + media, likes, communit",
    usage: ".stalkhok <query>",
    example: ".stalkhok contoh",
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
    path: "/api/v1/stalk/hok",
    defaultKey: "query",
    title: "Honor of Kings Full Stalk + Card",
    usage: ".stalkhok <query>",
    example: ".stalkhok contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
