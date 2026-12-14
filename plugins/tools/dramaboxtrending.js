const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramaboxtrending",
    alias: [],
    category: "tools",
    description: "Ambil tayangan terpopuler, drama wajib tonton, banner featured, dan rekomendasi editor DramaBox.",
    usage: ".dramaboxtrending <lang>",
    example: ".dramaboxtrending contoh",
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
    path: "/api/v1/dramabox/trending",
    defaultKey: "lang",
    title: "DramaBox Trending & Rekomendasi",
    usage: ".dramaboxtrending <lang>",
    example: ".dramaboxtrending contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
