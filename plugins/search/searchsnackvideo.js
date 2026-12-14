const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchsnackvideo",
    alias: [],
    category: "search",
    description: "Cari video SnackVideo berdasarkan kata kunci sekaligus ambil direct URL MP4 (tanpa watermark), atau download l",
    usage: ".searchsnackvideo <q> [url=... limit=...]",
    example: ".searchsnackvideo contoh",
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
    path: "/api/v1/search/snackvideo",
    defaultKey: "q",
    title: "SnackVideo Search & Downloader",
    usage: ".searchsnackvideo <q> [url=... limit=...]",
    example: ".searchsnackvideo contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
