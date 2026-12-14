const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komiklatest",
    alias: [],
    category: "anime",
    description: "Mendapatkan update rilis bab / chapter komik manga, manhwa, dan manhua terbaru hari ini dari Komiku dalam baha",
    usage: ".komiklatest",
    example: ".komiklatest",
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
    path: "/api/v1/komik/latest",
    defaultKey: null,
    title: "Komik Terbaru (Latest Manga & Manhwa)",
    usage: ".komiklatest",
    example: ".komiklatest"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
