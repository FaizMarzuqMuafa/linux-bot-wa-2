const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "islamictafsir",
    alias: [],
    category: "religi",
    description: "Endpoint Islamic - Tafsir (/api/v1/islamic/tafsir).",
    usage: ".islamictafsir <surah> [id=... nomor=... ayat=...]",
    example: ".islamictafsir contoh",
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
    path: "/api/v1/islamic/tafsir",
    defaultKey: "surah",
    title: "Islamic - Tafsir",
    usage: ".islamictafsir <surah> [id=... nomor=... ayat=...]",
    example: ".islamictafsir contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
