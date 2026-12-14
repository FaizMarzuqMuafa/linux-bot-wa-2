const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "quranjuz",
    alias: [],
    category: "religi",
    description: "Menampilkan ayat-ayat Al-Qur'an dalam Juz tertentu (Juz 1 sampai 30) dengan sistem pagination, teks Arab, terj",
    usage: ".quranjuz <juz>",
    example: ".quranjuz contoh",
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
    path: "/api/v1/quran/juz",
    defaultKey: "juz",
    title: "Baca Al-Qur'an Per Juz",
    usage: ".quranjuz <juz>",
    example: ".quranjuz contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
