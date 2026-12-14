const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchamfinder",
    alias: [],
    category: "search",
    description: "Mencari dan memindai link preset Alight Motion (5MB atau file XML) dari semua platform sosial media (TikTok, Y",
    usage: ".searchamfinder <url>",
    example: ".searchamfinder https://example.com",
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
    path: "/api/v1/search/amfinder",
    defaultKey: "url",
    title: "Alight Motion Preset Finder (AMFinder)",
    usage: ".searchamfinder <url>",
    example: ".searchamfinder https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
