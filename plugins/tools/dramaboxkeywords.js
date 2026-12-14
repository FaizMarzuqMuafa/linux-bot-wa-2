const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramaboxkeywords",
    alias: [],
    category: "tools",
    description: "Daftar kata kunci pencarian yang paling banyak dicari dan sedang trending di DramaBox.",
    usage: ".dramaboxkeywords <lang>",
    example: ".dramaboxkeywords contoh",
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
    path: "/api/v1/dramabox/keywords",
    defaultKey: "lang",
    title: "DramaBox Trending Keywords",
    usage: ".dramaboxkeywords <lang>",
    example: ".dramaboxkeywords contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
