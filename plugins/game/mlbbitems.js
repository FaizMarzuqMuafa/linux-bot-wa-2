const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "mlbbitems",
    alias: [],
    category: "game",
    description: "Daftar dan detail lengkap seluruh item equipment Mobile Legends: Bang Bang yang selalu auto-update mengikuti p",
    usage: ".mlbbitems <item>",
    example: ".mlbbitems contoh",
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
    path: "/api/v1/mlbb/items",
    defaultKey: "item",
    title: "Mobile Legends Items (Auto-Update)",
    usage: ".mlbbitems <item>",
    example: ".mlbbitems contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
