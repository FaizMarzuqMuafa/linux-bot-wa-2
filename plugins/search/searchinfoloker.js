const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchinfoloker",
    alias: [],
    category: "search",
    description: "Cari dan ambil daftar lowongan kerja Indonesia terbaru (BUMN, CPNS, Swasta) beserta detail kualifikasi, lokasi",
    usage: ".searchinfoloker <q> [slug=... page=... limit=...]",
    example: ".searchinfoloker contoh",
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
    path: "/api/v1/search/infoloker",
    defaultKey: "q",
    title: "Info Loker Indonesia",
    usage: ".searchinfoloker <q> [slug=... page=... limit=...]",
    example: ".searchinfoloker contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
