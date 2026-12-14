const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramaboxdetail",
    alias: [],
    category: "tools",
    description: "Ambil informasi lengkap drama, sinopsis, tag, genre, serta daftar seluruh episode.",
    usage: ".dramaboxdetail <bookId>",
    example: ".dramaboxdetail contoh",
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
    path: "/api/v1/dramabox/detail",
    defaultKey: "bookId",
    title: "DramaBox Detail",
    usage: ".dramaboxdetail <bookId>",
    example: ".dramaboxdetail contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
