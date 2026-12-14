const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramaboxbrowse",
    alias: [],
    category: "tools",
    description: "Jelajahi puluhan kategori genre drama (CEO, Balas Dendam, Romansa, Urban) lengkap dengan paginasi.",
    usage: ".dramaboxbrowse <typeId> [page=... lang=...]",
    example: ".dramaboxbrowse contoh",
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
    path: "/api/v1/dramabox/browse",
    defaultKey: "typeId",
    title: "DramaBox Browse Katalog",
    usage: ".dramaboxbrowse <typeId> [page=... lang=...]",
    example: ".dramaboxbrowse contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
