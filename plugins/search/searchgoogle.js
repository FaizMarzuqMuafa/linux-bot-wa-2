const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchgoogle",
    alias: [],
    category: "search",
    description: "Mesin pencari Google berkecepatan tinggi dengan dukungan mode Web Search & Image Search, bebas limit, dan didu",
    usage: ".searchgoogle <q>",
    example: ".searchgoogle contoh",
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
    path: "/api/v1/search/google",
    defaultKey: "q",
    title: "Google Search (Web & Image)",
    usage: ".searchgoogle <q>",
    example: ".searchgoogle contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
