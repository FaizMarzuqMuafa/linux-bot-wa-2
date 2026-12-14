const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramaboxstream",
    alias: [],
    category: "tools",
    description: "Ambil direct stream video episode DramaBox (1080p, 720p, 540p MP4) yang sudah terbuka penuh/unlocked bebas blo",
    usage: ".dramaboxstream <bookId>",
    example: ".dramaboxstream contoh",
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
    path: "/api/v1/dramabox/stream",
    defaultKey: "bookId",
    title: "DramaBox Stream Unlocked (1080p)",
    usage: ".dramaboxstream <bookId>",
    example: ".dramaboxstream contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
