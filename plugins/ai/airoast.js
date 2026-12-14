const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "airoast",
    alias: [],
    category: "ai",
    description: "Roasting profil GitHub atau TikTok secara otomatis menggunakan data profil live dan AI komedian gaya tongkrong",
    usage: ".airoast <username>",
    example: ".airoast contoh",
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
    path: "/api/v1/ai/roast",
    defaultKey: "username",
    title: "AI Roasting Profil (GitHub / TikTok)",
    usage: ".airoast <username>",
    example: ".airoast contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
