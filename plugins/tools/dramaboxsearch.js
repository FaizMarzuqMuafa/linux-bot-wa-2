const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramaboxsearch",
    alias: [],
    category: "tools",
    description: "Cari judul drama pendek DramaBox berdasarkan kata kunci dengan dukungan multi-bahasa dan paginasi.",
    usage: ".dramaboxsearch <q>",
    example: ".dramaboxsearch contoh",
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
    path: "/api/v1/dramabox/search",
    defaultKey: "q",
    title: "DramaBox Search",
    usage: ".dramaboxsearch <q>",
    example: ".dramaboxsearch contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
