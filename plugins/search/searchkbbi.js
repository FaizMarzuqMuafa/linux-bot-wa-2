const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchkbbi",
    alias: [],
    category: "search",
    description: "Cari arti kata resmi, pelafalan suku kata, kelas kata (nomina, verba, ajektiva), peribahasa/frasa, kata turuna",
    usage: ".searchkbbi <kata>",
    example: ".searchkbbi contoh",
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
    path: "/api/v1/search/kbbi",
    defaultKey: "kata",
    title: "Kamus Besar Bahasa Indonesia (KBBI)",
    usage: ".searchkbbi <kata>",
    example: ".searchkbbi contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
