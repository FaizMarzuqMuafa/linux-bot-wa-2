const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchstickerly",
    alias: [],
    category: "search",
    description: "Cari ribuan paket stiker WhatsApp dari database resmi Sticker.ly atau ambil detail pack via kode/URL pack.",
    usage: ".searchstickerly <q>",
    example: ".searchstickerly contoh",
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
    path: "/api/v1/search/stickerly",
    defaultKey: "q",
    title: "Sticker.ly Pack & Sticker Search",
    usage: ".searchstickerly <q>",
    example: ".searchstickerly contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
